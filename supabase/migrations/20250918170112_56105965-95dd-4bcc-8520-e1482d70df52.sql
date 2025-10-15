-- Create entity registration system with real-time updates

-- Update profiles table to handle different entity types
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS entity_type TEXT DEFAULT 'individual',
ADD COLUMN IF NOT EXISTS registration_status TEXT DEFAULT 'pending',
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

-- Create enum for entity types if not exists
DO $$ BEGIN
    CREATE TYPE entity_type AS ENUM ('individual', 'company', 'ngo', 'community', 'panchayat');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create enum for registration status if not exists
DO $$ BEGIN
    CREATE TYPE registration_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Update column types to use enums
ALTER TABLE public.profiles 
ALTER COLUMN entity_type TYPE entity_type USING entity_type::entity_type,
ALTER COLUMN registration_status TYPE registration_status USING registration_status::registration_status;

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

-- RLS policies for carbon_purchase_requests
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
CREATE POLICY "Anyone can register" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = id);

-- Enable real-time for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.real_time_notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.carbon_purchase_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;

-- Create function to auto-calculate total amount
CREATE OR REPLACE FUNCTION calculate_total_amount()
RETURNS TRIGGER AS $$
BEGIN
  NEW.total_amount = NEW.credits_requested * NEW.unit_price;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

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

CREATE TRIGGER profile_status_change_trigger
  AFTER UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION notify_status_change();

-- Insert sample registered entities for testing
INSERT INTO public.profiles (
  id, email, name, role, entity_type, registration_status, 
  company_name, industry_type, annual_carbon_emissions,
  location_lat, location_lng, location_name,
  contact_person_name, contact_person_phone
) VALUES (
  gen_random_uuid(),
  'greentech@example.com',
  'Green Technology Solutions',
  'community',
  'company',
  'pending',
  'Green Technology Solutions Pvt Ltd',
  'Renewable Energy',
  15000,
  28.7041,
  77.1025,
  'New Delhi, India',
  'Amit Sharma',
  '+91-9876543210'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO public.profiles (
  id, email, name, role, entity_type, registration_status,
  organization, location_name, contact_person_name, contact_person_phone
) VALUES (
  gen_random_uuid(),
  'ecocare@ngo.org',
  'EcoCare Foundation',
  'ngo',
  'ngo',
  'pending',
  'EcoCare Environmental Foundation',
  'Mumbai, Maharashtra',
  'Priya Patel',
  '+91-9123456789'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO public.profiles (
  id, email, name, role, entity_type, registration_status,
  organization, location_name, contact_person_name, contact_person_phone
) VALUES (
  gen_random_uuid(),
  'village.panchayat@gov.in',
  'Coastal Village Panchayat',
  'panchayat',
  'panchayat',
  'approved',
  'Coastal Village Development Committee',
  'Mandarmani, West Bengal',
  'Ramesh Kumar',
  '+91-8765432109'
) ON CONFLICT (email) DO NOTHING;
