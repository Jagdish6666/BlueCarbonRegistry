-- Create the admin profile for the existing user
INSERT INTO public.profiles (id, email, name, role, organization)
VALUES (
  '2ea9ee8f-2351-455a-98c6-47ff392f7c1a',
  'dcipher@gmail.com',
  'NCCR Admin',
  'admin',
  'National Centre for Coastal Research'
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  organization = EXCLUDED.organization;
