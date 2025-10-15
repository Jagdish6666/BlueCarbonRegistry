-- Add foreign key constraints to establish proper relationships
ALTER TABLE public.submissions
ADD CONSTRAINT submissions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.submissions
ADD CONSTRAINT submissions_approved_by_fkey 
FOREIGN KEY (approved_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.carbon_credits
ADD CONSTRAINT carbon_credits_submission_id_fkey 
FOREIGN KEY (submission_id) REFERENCES public.submissions(id) ON DELETE CASCADE;

ALTER TABLE public.carbon_credits
ADD CONSTRAINT carbon_credits_recipient_id_fkey 
FOREIGN KEY (recipient_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.carbon_credits
ADD CONSTRAINT carbon_credits_issued_by_fkey 
FOREIGN KEY (issued_by) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.drone_survey_data
ADD CONSTRAINT drone_survey_data_submission_id_fkey 
FOREIGN KEY (submission_id) REFERENCES public.submissions(id) ON DELETE CASCADE;

ALTER TABLE public.drone_survey_data
ADD CONSTRAINT drone_survey_data_verified_by_fkey 
FOREIGN KEY (verified_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.project_monitoring
ADD CONSTRAINT project_monitoring_submission_id_fkey 
FOREIGN KEY (submission_id) REFERENCES public.submissions(id) ON DELETE CASCADE;

ALTER TABLE public.project_monitoring
ADD CONSTRAINT project_monitoring_verified_by_fkey 
FOREIGN KEY (verified_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.carbon_credit_requests
ADD CONSTRAINT carbon_credit_requests_company_id_fkey 
FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE CASCADE;

ALTER TABLE public.carbon_credit_requests
ADD CONSTRAINT carbon_credit_requests_processed_by_fkey 
FOREIGN KEY (processed_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

-- Insert some sample data for testing
INSERT INTO public.submissions (
  id, user_id, title, description, restoration_type, area_hectares, 
  estimated_carbon_sequestration, location_name, location_lat, location_lng,
  status, created_at
) VALUES
(
  gen_random_uuid(),
  '58046adc-6139-4bc5-9734-244dfbaf9403',
  'Coastal Mangrove Restoration - Phase 1',
  'Large-scale mangrove restoration project along the eastern coast to enhance carbon sequestration and protect biodiversity.',
  'mangrove',
  150.5,
  75250,
  'Sundarbans Delta, West Bengal',
  22.4734,
  88.4309,
  'approved',
  NOW() - INTERVAL '30 days'
),
(
  gen_random_uuid(),
  '58046adc-6139-4bc5-9734-244dfbaf9403',
  'Seagrass Meadow Conservation Project',
  'Restoration and conservation of seagrass beds in shallow coastal waters for enhanced carbon storage.',
  'seagrass',
  89.2,
  44600,
  'Gulf of Mannar, Tamil Nadu',
  9.2647,
  79.1308,
  'pending',
  NOW() - INTERVAL '15 days'
),
(
  gen_random_uuid(),
  '58046adc-6139-4bc5-9734-244dfbaf9403',
  'Salt Marsh Rehabilitation Initiative',
  'Comprehensive salt marsh restoration to improve coastal resilience and carbon capture capabilities.',
  'salt_marsh',
  112.8,
  56400,
  'Chilika Lake, Odisha',
  19.7171,
  85.3240,
  'under_review',
  NOW() - INTERVAL '7 days'
);

-- Insert sample companies
INSERT INTO public.companies (
  id, name, email, contact_person_name, contact_person_email,
  industry_type, annual_carbon_emissions, location_lat, location_lng,
  location_name, status, registration_date
) VALUES
(
  gen_random_uuid(),
  'Green Energy Solutions Pvt Ltd',
  'contact@greenenergy.in',
  'Rajesh Kumar',
  'rajesh@greenenergy.in',
  'Renewable Energy',
  25000,
  28.7041,
  77.1025,
  'New Delhi, India',
  'approved',
  NOW() - INTERVAL '60 days'
),
(
  gen_random_uuid(),
  'EcoTech Manufacturing',
  'admin@ecotech.com',
  'Priya Sharma',
  'priya@ecotech.com',
  'Manufacturing',
  45000,
  19.0760,
  72.8777,
  'Mumbai, Maharashtra',
  'pending',
  NOW() - INTERVAL '20 days'
);

-- Insert sample carbon credits
INSERT INTO public.carbon_credits (
  submission_id, recipient_id, issued_by, credits_issued
)
SELECT 
  s.id,
  s.user_id,
  '58046adc-6139-4bc5-9734-244dfbaf9403',
  s.estimated_carbon_sequestration / 1000
FROM public.submissions s
WHERE s.status = 'approved'
LIMIT 1;

-- Insert sample carbon credit requests
INSERT INTO public.carbon_credit_requests (
  company_id, credits_requested, unit_price, total_amount, 
  purpose, justification, status
)
SELECT 
  c.id,
  1000,
  50,
  50000,
  'Carbon offset for manufacturing operations',
  'Required to meet sustainability targets and government compliance requirements',
  'pending'
FROM public.companies c
WHERE c.status = 'approved'
LIMIT 1;
