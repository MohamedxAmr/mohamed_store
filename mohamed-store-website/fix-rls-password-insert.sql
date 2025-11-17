-- Fix RLS policies to allow password field in inserts
-- Since direct SQL insert works, the issue is likely RLS policies filtering password
-- Run this SQL in your Supabase SQL Editor

-- Step 1: Check current RLS policies on user_profiles
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE schemaname = 'public'
AND tablename = 'user_profiles'
ORDER BY policyname;

-- Step 2: Drop existing INSERT policy if it exists
DROP POLICY IF EXISTS "Allow public profile creation" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;

-- Step 3: Create a new INSERT policy that explicitly allows password field
-- This policy allows anyone to insert into user_profiles, including the password field
CREATE POLICY "Allow public profile creation with password" ON user_profiles
    FOR INSERT 
    WITH CHECK (true);

-- Step 4: Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename = 'user_profiles';

-- Step 5: If RLS needs to stay enabled but we want to allow inserts, 
-- we can also try using a service role or check if anon role has permissions
-- First, let's verify the current policy allows inserts

-- Step 6: Test the policy by checking if it allows all columns
-- The policy WITH CHECK (true) should allow all fields including password

-- Note: If the password field still doesn't work, you may need to:
-- 1. Check if the anon role has INSERT permission on all columns
-- 2. Check if there are any column-level permissions
-- 3. Verify the Supabase client is using the correct role

-- Step 7: Grant explicit permissions on the password column (if needed)
-- ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
-- This should already be enabled, but we're just confirming

-- Step 8: Verify column-level permissions don't block password
SELECT 
    grantee,
    privilege_type,
    column_name
FROM information_schema.column_privileges
WHERE table_schema = 'public'
AND table_name = 'user_profiles'
AND column_name = 'password';

-- If no permissions are shown, you may need to grant INSERT permission explicitly
-- GRANT INSERT (password) ON public.user_profiles TO anon;

