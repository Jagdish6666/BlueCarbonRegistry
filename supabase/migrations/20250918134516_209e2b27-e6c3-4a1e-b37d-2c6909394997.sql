-- Enable leaked password protection for better security
-- This helps prevent users from using compromised passwords

-- Note: This setting is typically configured in Supabase Dashboard
-- Go to Authentication > Settings > Password Policy
-- Enable "Check for leaked passwords" option

-- For now, we'll document this requirement
INSERT INTO public.audit_logs (action, entity_type, entity_id, user_id, new_data)
VALUES (
  'security_requirement_documented',
  'auth_settings',
  gen_random_uuid(),
  (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1),
  jsonb_build_object(
    'requirement', 'Enable leaked password protection',
    'location', 'Supabase Dashboard > Authentication > Settings',
    'action_needed', 'Enable "Check for leaked passwords" option'
  )
);
