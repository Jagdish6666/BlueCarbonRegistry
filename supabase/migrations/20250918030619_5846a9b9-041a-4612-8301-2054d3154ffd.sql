-- First, let's create the admin user with the correct email format
-- We'll insert directly since we're setting up the admin
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_user_meta_data,
  role,
  aud
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'd_cipher@gmail.com',
  crypt('admin', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"name": "NCCR Admin", "role": "admin"}',
  'authenticated',
  'authenticated'
) ON CONFLICT (email) DO NOTHING;

-- The trigger will automatically create the profile entry
