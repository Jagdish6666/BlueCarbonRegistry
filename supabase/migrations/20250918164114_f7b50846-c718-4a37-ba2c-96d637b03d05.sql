-- Insert sample data for testing (only if it doesn't exist)
INSERT INTO public.submissions (
  id, user_id, title, description, restoration_type, area_hectares, 
  estimated_carbon_sequestration, location_name, location_lat, location_lng,
  status, created_at, approved_by, approved_at
) 
SELECT 
  gen_random_uuid(),
  '58046adc-6139-4bc5-9734-244dfbaf9403',
  'Coastal Mangrove Restoration - Phase 1',
  'Large-scale mangrove restoration project along the eastern coast to enhance carbon sequestration and protect biodiversity.',
  'mangrove_plantation',
  150.5,
  75250,
  'Sundarbans Delta, West Bengal',
  22.4734,
  88.4309,
  'approved',
  NOW() - INTERVAL '30 days',
  '58046adc-6139-4bc5-9734-244dfbaf9403',
  NOW() - INTERVAL '25 days'
WHERE NOT EXISTS (
  SELECT 1 FROM public.submissions 
  WHERE user_id = '58046adc-6139-4bc5-9734-244dfbaf9403' 
  AND title = 'Coastal Mangrove Restoration - Phase 1'
);

INSERT INTO public.submissions (
  id, user_id, title, description, restoration_type, area_hectares, 
  estimated_carbon_sequestration, location_name, location_lat, location_lng,
  status, created_at
) 
SELECT 
  gen_random_uuid(),
  '58046adc-6139-4bc5-9734-244dfbaf9403',
  'Seagrass Meadow Conservation Project',
  'Restoration and conservation of seagrass beds in shallow coastal waters for enhanced carbon storage.',
  'seagrass_restoration',
  89.2,
  44600,
  'Gulf of Mannar, Tamil Nadu',
  9.2647,
  79.1308,
  'pending',
  NOW() - INTERVAL '15 days'
WHERE NOT EXISTS (
  SELECT 1 FROM public.submissions 
  WHERE user_id = '58046adc-6139-4bc5-9734-244dfbaf9403' 
  AND title = 'Seagrass Meadow Conservation Project'
);

INSERT INTO public.submissions (
  id, user_id, title, description, restoration_type, area_hectares, 
  estimated_carbon_sequestration, location_name, location_lat, location_lng,
  status, created_at
) 
SELECT 
  gen_random_uuid(),
  '58046adc-6139-4bc5-9734-244dfbaf9403',
  'Salt Marsh Rehabilitation Initiative',
  'Comprehensive salt marsh restoration to improve coastal resilience and carbon capture capabilities.',
  'salt_marsh_restoration',
  112.8,
  56400,
  'Chilika Lake, Odisha',
  19.7171,
  85.3240,
  'under_review',
  NOW() - INTERVAL '7 days'
WHERE NOT EXISTS (
  SELECT 1 FROM public.submissions 
  WHERE user_id = '58046adc-6139-4bc5-9734-244dfbaf9403' 
  AND title = 'Salt Marsh Rehabilitation Initiative'
);

-- Insert sample companies
INSERT INTO public.companies (
  id, name, email, contact_person_name, contact_person_email,
  industry_type, annual_carbon_emissions, location_lat, location_lng,
  location_name, status, registration_date
) 
SELECT 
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
WHERE NOT EXISTS (
  SELECT 1 FROM public.companies WHERE name = 'Green Energy Solutions Pvt Ltd'
);

INSERT INTO public.companies (
  id, name, email, contact_person_name, contact_person_email,
  industry_type, annual_carbon_emissions, location_lat, location_lng,
  location_name, status, registration_date
) 
SELECT 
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
WHERE NOT EXISTS (
  SELECT 1 FROM public.companies WHERE name = 'EcoTech Manufacturing'
);

-- Insert sample carbon credits for approved submissions
INSERT INTO public.carbon_credits (
  id, submission_id, recipient_id, issued_by, credits_issued, issued_at, created_at
)
SELECT 
  gen_random_uuid(),
  s.id,
  s.user_id,
  '58046adc-6139-4bc5-9734-244dfbaf9403',
  s.estimated_carbon_sequestration / 1000.0,
  NOW() - INTERVAL '20 days',
  NOW() - INTERVAL '20 days'
FROM public.submissions s
WHERE s.status = 'approved'
AND NOT EXISTS (
  SELECT 1 FROM public.carbon_credits WHERE submission_id = s.id
)
LIMIT 1;

-- Insert sample carbon credit requests
INSERT INTO public.carbon_credit_requests (
  id, company_id, credits_requested, unit_price, total_amount, 
  purpose, justification, status, created_at, requested_at
)
SELECT 
  gen_random_uuid(),
  c.id,
  1000,
  50,
  50000,
  'Carbon offset for manufacturing operations',
  'Required to meet sustainability targets and government compliance requirements',
  'pending',
  NOW() - INTERVAL '10 days',
  NOW() - INTERVAL '10 days'
FROM public.companies c
WHERE c.status = 'approved'
AND NOT EXISTS (
  SELECT 1 FROM public.carbon_credit_requests WHERE company_id = c.id
)
LIMIT 1;
