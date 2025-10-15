-- Create entity registration system with proper syntax

-- Create enums first
DO $$ BEGIN
    CREATE TYPE entity_type AS ENUM ('individual', 'company', 'ngo', 'community', 'panchayat');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE registration_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Update profiles table to handle different entity types
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS entity_type entity_type DEFAULT 'individual',
ADD COLUMN IF NOT EXISTS registration_status registration_status DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS company_name TEXT,
ADD COLUMN IF NOT EXISTS industry_type TEXT,
ADD COLUMN IF NOT EXISTS annual_carbon_emissions NUMERIC,
ADD COLUMN IF NOT EXISTS location_lat NUMERIC,
ADD COLUMN IF NOT EXISTS location_lng NUMERIC,
ADD COLUMN IF NOT EXISTS location_name TEXT,
ADD COLUMN IF NOT EXISTS registration_number TEXT,
ADD COLUMN IF NOT EXISTS website TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES profiles(id),
ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS verification_documents TEXT[],
ADD COLUMN IF NOT EXISTS contact_person_name TEXT,
ADD COLUMN IF NOT EXISTS contact_person_phone TEXT;

-- Create carbon credit purchase requests table
CREATE TABLE IF NOT EXISTS public.carbon_purchase_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES profiles(id),
  credits_requested NUMERIC NOT NULL,
  unit_price NUMERIC NOT NULL DEFAULT 50,
  total_amount NUMERIC NOT NULL,
  purpose TEXT,
  justification TEXT,
  status TEXT DEFAULT 'pending',
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE,
  processed_by UUID REFERENCES profiles(id),
  admin_notes TEXT,
  blockchain_tx_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notifications table for real-time updates
CREATE TABLE IF NOT EXISTS public.real_time_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID NOT NULL REFERENCES profiles(id),
  sender_id UUID REFERENCES profiles(id),
  notification_type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  entity_id UUID,
  entity_type TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on new tables
ALTER TABLE public.carbon_purchase_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.real_time_notifications ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and create new ones
DROP POLICY IF EXISTS "Users can create their own purchase requests" ON public.carbon_purchase_requests;
DROP POLICY IF EXISTS "Users can view their own purchase requests" ON public.carbon_purchase_requests;
DROP POLICY IF EXISTS "Admins can manage all purchase requests" ON public.carbon_purchase_requests;

CREATE POLICY "Users can create their own purchase requests" 
ON public.carbon_purchase_requests 
FOR INSERT 
WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can view their own purchase requests" 
ON public.carbon_purchase_requests 
FOR SELECT 
USING (auth.uid() = requester_id);

CREATE POLICY "Admins can manage all purchase requests" 
ON public.carbon_purchase_requests 
FOR ALL 
USING (get_current_user_role() = 'admin');

-- RLS policies for real_time_notifications
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.real_time_notifications;
DROP POLICY IF EXISTS "Users can update their own notifications" ON public.real_time_notifications;
DROP POLICY IF EXISTS "Admins can create notifications" ON public.real_time_notifications;

CREATE POLICY "Users can view their own notifications" 
ON public.real_time_notifications 
FOR SELECT 
USING (auth.uid() = recipient_id);

CREATE POLICY "Users can update their own notifications" 
ON public.real_time_notifications 
FOR UPDATE 
USING (auth.uid() = recipient_id);

CREATE POLICY "Admins can create notifications" 
ON public.real_time_notifications 
FOR INSERT 
WITH CHECK (get_current_user_role() = 'admin');

-- Update profiles RLS to allow registration
DROP POLICY IF EXISTS "Anyone can register" ON public.profiles;
CREATE POLICY "Anyone can register" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = id);

-- Enable real-time for notifications
DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.real_time_notifications;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.carbon_purchase_requests;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create function to auto-calculate total amount
CREATE OR REPLACE FUNCTION calculate_total_amount()
RETURNS TRIGGER AS $$
BEGIN
  NEW.total_amount = NEW.credits_requested * NEW.unit_price;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS calculate_total_trigger ON public.carbon_purchase_requests;
CREATE TRIGGER calculate_total_trigger
  BEFORE INSERT OR UPDATE ON public.carbon_purchase_requests
  FOR EACH ROW EXECUTE FUNCTION calculate_total_amount();

-- Create function to send notification when status changes
CREATE OR REPLACE FUNCTION notify_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.registration_status != NEW.registration_status THEN
    INSERT INTO public.real_time_notifications (
      recipient_id,
      notification_type,
      title,
      message,
      entity_id,
      entity_type
    ) VALUES (
      NEW.id,
      'registration_status_change',
      'Registration Status Updated',
      CASE 
        WHEN NEW.registration_status = 'approved' THEN 'Your registration has been approved!'
        WHEN NEW.registration_status = 'rejected' THEN 'Your registration has been rejected.'
        ELSE 'Your registration status has been updated.'
      END,
      NEW.id,
      'profile'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profile_status_change_trigger ON public.profiles;
CREATE TRIGGER profile_status_change_trigger
  AFTER UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION notify_status_change();
