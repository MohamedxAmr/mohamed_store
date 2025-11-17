-- Fix password column issues
-- Run this SQL in your Supabase SQL Editor

-- Step 1: Check current password column definition
SELECT 
    column_name,
    data_type,
    character_maximum_length,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'user_profiles'
AND column_name = 'password';

-- Step 2: Increase password column length (if it exists and is too short)
-- The hash can be up to 100+ characters (salt + hash), so VARCHAR(500) is safe
ALTER TABLE public.user_profiles 
ALTER COLUMN password TYPE CHARACTER VARYING(500);

-- Step 3: Ensure password column allows NULL (for now, we'll check this in code)
-- It should already allow NULL from the original definition

-- Step 4: Check for any triggers that might interfere
SELECT 
    trigger_name,
    event_manipulation,
    action_statement,
    action_timing
FROM information_schema.triggers
WHERE event_object_schema = 'public'
AND event_object_table = 'user_profiles';

-- Step 5: Verify RLS policies allow password in INSERT/UPDATE
-- Check current policies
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
AND tablename = 'user_profiles';

-- Step 6: Test direct insert with password
-- Uncomment to test:
/*
INSERT INTO public.user_profiles (
    user_id,
    first_name,
    last_name,
    email,
    password,
    country
) VALUES (
    gen_random_uuid(),
    'Direct',
    'Test',
    'directtest@example.com',
    'test_password_hash_123456789012345678901234567890',
    'Turkey'
) RETURNING id, email, password, LENGTH(password) as password_length;
*/

