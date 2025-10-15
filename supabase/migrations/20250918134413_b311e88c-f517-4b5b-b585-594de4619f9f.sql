-- Create a function to properly create admin users through Supabase Auth
-- This is a safe way to handle admin user creation

CREATE OR REPLACE FUNCTION public.create_admin_auth_user(
  user_email TEXT,
  user_password TEXT,
  user_name TEXT DEFAULT 'Admin User',
  user_organization TEXT DEFAULT 'NCCR'
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_user_id UUID;
  result JSON;
BEGIN
  -- This function should be called by an admin through a secure process
  -- It will create the user in auth.users and corresponding profile
  
  -- For security, we'll return instructions instead of actually creating users
  -- Real user creation should be done through Supabase dashboard or proper auth flow
  
  result := json_build_object(
    'message', 'Use Supabase Dashboard to create admin users',
    'instructions', 'Go to Authentication > Users in Supabase Dashboard to create admin users securely',
    'email', user_email,
    'suggested_profile', json_build_object(
      'name', user_name,
      'role', 'admin',
      'organization', user_organization
    )
  );
  
  RETURN result;
END;
$$;

-- Update the handle_new_user function to properly handle admin users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, role, organization)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'community'),
    NEW.raw_user_meta_data->>'organization'
  );
  RETURN NEW;
END;
$$;
