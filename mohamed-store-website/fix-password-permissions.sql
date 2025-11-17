-- Fix password field permissions for inserts
-- Since direct SQL works but JavaScript inserts don't store password,
-- this is likely a column-level permission issue
-- Run this SQL in your Supabase SQL Editor

-- Step 1: Grant INSERT permission on password column to anon role
-- The anon role is what Supabase uses for client-side inserts
GRANT INSERT (password) ON public.user_profiles TO anon;

-- Step 2: Also grant to authenticated role (if needed)
GRANT INSERT (password) ON public.user_profiles TO authenticated;

-- Step 3: Grant UPDATE permission as well (for the fallback update)
GRANT UPDATE (password) ON public.user_profiles TO anon;
GRANT UPDATE (password) ON public.user_profiles TO authenticated;

-- Step 4: Verify permissions were granted
SELECT 
    grantee,
    privilege_type,
    column_name
FROM information_schema.column_privileges
WHERE table_schema = 'public'
AND table_name = 'user_profiles'
AND column_name = 'password'
ORDER BY grantee, privilege_type;

-- Step 5: If needed, also grant on all columns (more permissive)
-- This ensures all columns are accessible
GRANT INSERT ON public.user_profiles TO anon;
GRANT UPDATE ON public.user_profiles TO anon;
GRANT SELECT ON public.user_profiles TO anon;

-- Note: The RLS policy WITH CHECK (true) should allow all fields,
-- but column-level permissions might still block the password field.
-- The above GRANT statements should fix this.

