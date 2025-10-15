-- Create comprehensive database structure for NCCR Admin Portal

-- Create enum types
CREATE TYPE public.company_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');
CREATE TYPE public.credit_request_status AS ENUM ('pending', 'approved', 'rejected', 'paid');
CREATE TYPE public.payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'refunded');

-- Create companies table
CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  address TEXT,
  website TEXT,
  registration_number TEXT UNIQUE,
  contact_person_name TEXT NOT NULL,
  contact_person_email TEXT NOT NULL,
  contact_person_phone TEXT,
  industry_type TEXT,
  company_size TEXT,
  annual_carbon_emissions NUMERIC,
  location_lat NUMERIC,
  location_lng NUMERIC,
  location_name TEXT,
  status company_status DEFAULT 'pending',
  documents TEXT[], -- Array of document URLs
  verification_documents TEXT[],
  carbon_credits_owned NUMERIC DEFAULT 0,
  total_credits_purchased NUMERIC DEFAULT 0,
  registration_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create carbon credit requests table
CREATE TABLE public.carbon_credit_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  credits_requested NUMERIC NOT NULL,
  credits_approved NUMERIC DEFAULT 0,
  unit_price NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  purpose TEXT,
  justification TEXT,
  status credit_request_status DEFAULT 'pending',
  admin_notes TEXT,
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE,
  processed_by UUID REFERENCES public.profiles(id),
  payment_status payment_status DEFAULT 'pending',
  payment_deadline TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create payments table
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  credit_request_id UUID NOT NULL REFERENCES public.carbon_credit_requests(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'INR',
  payment_method TEXT,
  transaction_id TEXT UNIQUE,
  gateway_response JSONB,
  status payment_status DEFAULT 'pending',
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID NOT NULL, -- Can be profile or company ID
  recipient_type TEXT NOT NULL, -- 'profile' or 'company'
  sender_id UUID REFERENCES public.profiles(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL, -- 'project_submitted', 'project_approved', 'project_rejected', 'credit_request', etc.
  entity_id UUID, -- Related project, credit request, etc.
  entity_type TEXT, -- 'submission', 'credit_request', etc.
  is_read BOOLEAN DEFAULT FALSE,
  is_email_sent BOOLEAN DEFAULT FALSE,
  email_sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create real-time pricing table for carbon credits
CREATE TABLE public.carbon_pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  base_price NUMERIC NOT NULL DEFAULT 50, -- Base price per credit in INR
  market_multiplier NUMERIC DEFAULT 1.0,
  demand_factor NUMERIC DEFAULT 1.0,
  supply_factor NUMERIC DEFAULT 1.0,
  seasonal_factor NUMERIC DEFAULT 1.0,
  current_price NUMERIC NOT NULL,
  effective_from TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  calculated_by TEXT DEFAULT 'system',
  factors_data JSONB, -- Store AI calculation factors
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert initial pricing data
INSERT INTO public.carbon_pricing (current_price, factors_data) 
VALUES (75.50, '{"base": 50, "market_demand": 1.2, "supply_availability": 0.9, "seasonal": 1.1}'::jsonb);

-- Update submissions table to include rejection reasons and additional fields
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS contact_person_name TEXT;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS contact_person_phone TEXT;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS contact_person_email TEXT;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS project_timeline TEXT;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS expected_completion_date DATE;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS monitoring_frequency TEXT DEFAULT 'monthly';

-- Create project monitoring table
CREATE TABLE public.project_monitoring (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  monitoring_date DATE NOT NULL,
  carbon_stock_current NUMERIC,
  vegetation_health_score NUMERIC CHECK (vegetation_health_score >= 0 AND vegetation_health_score <= 100),
  survival_rate_percentage NUMERIC CHECK (survival_rate_percentage >= 0 AND survival_rate_percentage <= 100),
  new_growth_areas NUMERIC, -- in hectares
  maintenance_activities TEXT[],
  challenges_faced TEXT,
  corrective_actions TEXT,
  photos TEXT[],
  gps_coordinates JSONB,
  weather_conditions TEXT,
  soil_quality_notes TEXT,
  biodiversity_observations TEXT,
  community_engagement_notes TEXT,
  monitoring_officer TEXT,
  verification_status TEXT DEFAULT 'pending',
  verified_by UUID REFERENCES public.profiles(id),
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_companies_status ON public.companies(status);
CREATE INDEX idx_companies_location ON public.companies(location_lat, location_lng);
CREATE INDEX idx_companies_email ON public.companies(email);
CREATE INDEX idx_credit_requests_company ON public.carbon_credit_requests(company_id);
CREATE INDEX idx_credit_requests_status ON public.carbon_credit_requests(status);
CREATE INDEX idx_payments_company ON public.payments(company_id);
CREATE INDEX idx_payments_status ON public.payments(status);
CREATE INDEX idx_notifications_recipient ON public.notifications(recipient_id, recipient_type);
CREATE INDEX idx_notifications_unread ON public.notifications(recipient_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_submissions_status ON public.submissions(status);
CREATE INDEX idx_submissions_location ON public.submissions(location_lat, location_lng);
CREATE INDEX idx_project_monitoring_submission ON public.project_monitoring(submission_id);
CREATE INDEX idx_project_monitoring_date ON public.project_monitoring(monitoring_date);

-- Enable RLS on all new tables
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carbon_credit_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carbon_pricing ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_monitoring ENABLE ROW LEVEL SECURITY;

-- RLS Policies for companies
CREATE POLICY "Admins can manage all companies" ON public.companies
  FOR ALL USING (get_current_user_role() = 'admin');

CREATE POLICY "Companies can view and update their own data" ON public.companies
  FOR ALL USING (auth.uid()::text = id::text);

-- RLS Policies for carbon credit requests
CREATE POLICY "Admins can manage all credit requests" ON public.carbon_credit_requests
  FOR ALL USING (get_current_user_role() = 'admin');

CREATE POLICY "Companies can manage their own credit requests" ON public.carbon_credit_requests
  FOR ALL USING (company_id::text = auth.uid()::text);

-- RLS Policies for payments
CREATE POLICY "Admins can view all payments" ON public.payments
  FOR SELECT USING (get_current_user_role() = 'admin');

CREATE POLICY "Companies can view their own payments" ON public.payments
  FOR SELECT USING (company_id::text = auth.uid()::text);

-- RLS Policies for notifications
CREATE POLICY "Users can view their own notifications" ON public.notifications
  FOR SELECT USING (
    (recipient_type = 'profile' AND recipient_id = auth.uid()) OR
    (recipient_type = 'company' AND recipient_id::text = auth.uid()::text)
  );

CREATE POLICY "Admins can create notifications" ON public.notifications
  FOR INSERT WITH CHECK (get_current_user_role() = 'admin');

CREATE POLICY "Users can update their own notifications" ON public.notifications
  FOR UPDATE USING (
    (recipient_type = 'profile' AND recipient_id = auth.uid()) OR
    (recipient_type = 'company' AND recipient_id::text = auth.uid()::text)
  );

-- RLS Policies for carbon pricing
CREATE POLICY "Everyone can view current pricing" ON public.carbon_pricing
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage pricing" ON public.carbon_pricing
  FOR ALL USING (get_current_user_role() = 'admin');

-- RLS Policies for project monitoring
CREATE POLICY "Admins can manage all monitoring data" ON public.project_monitoring
  FOR ALL USING (get_current_user_role() = 'admin');

CREATE POLICY "Users can view monitoring for their own submissions" ON public.project_monitoring
  FOR SELECT USING (
    submission_id IN (
      SELECT id FROM public.submissions WHERE user_id = auth.uid()
    )
  );

-- Create triggers for updated_at
CREATE TRIGGER update_companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_credit_requests_updated_at
  BEFORE UPDATE ON public.carbon_credit_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_project_monitoring_updated_at
  BEFORE UPDATE ON public.project_monitoring
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_submissions_updated_at
  BEFORE UPDATE ON public.submissions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
