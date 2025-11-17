-- Test script to check if password field can be inserted
-- Run this in Supabase SQL Editor to test direct insert

-- Test 1: Direct insert with password
INSERT INTO public.user_profiles (
    user_id,
    first_name,
    last_name,
    email,
    password,
    country
) VALUES (
    gen_random_uuid(),
    'Test',
    'User',
    'test@example.com',
    'test_hashed_password_123456',
    'Turkey'
);

-- Check if it was inserted
SELECT id, email, password, password IS NULL as password_is_null
FROM public.user_profiles
WHERE email = 'test@example.com';

-- Test 2: Check if there are any triggers or constraints
SELECT 
    trigger_name,
    event_manipulation,
    action_statement
FROM information_schema.triggers
WHERE event_object_table = 'user_profiles';

-- Test 3: Check column permissions
SELECT 
    column_name,
    data_type,
    character_maximum_length,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'user_profiles'
AND column_name = 'password';

-- Clean up test data
-- DELETE FROM public.user_profiles WHERE email = 'test@example.com';

