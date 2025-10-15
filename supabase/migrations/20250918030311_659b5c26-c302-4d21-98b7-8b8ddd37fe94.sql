-- Create a function to create the NCCR admin user
-- This will be called manually after the user is created in auth.users
CREATE OR REPLACE FUNCTION create_admin_user()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_user_id uuid;
BEGIN
  -- Insert the admin user profile directly
  -- Note: The auth user must be created first via the auth system
  INSERT INTO public.profiles (id, email, name, role, organization)
  VALUES (
    gen_random_uuid(), -- This will be replaced with actual user ID
    'dcipher.gmail.com',
    'NCCR Admin',
    'admin',
    'National Centre for Coastal Research'
  )
  ON CONFLICT (email) DO UPDATE SET
    name = EXCLUDED.name,
    role = EXCLUDED.role,
    organization = EXCLUDED.organization;
END;
$$;
