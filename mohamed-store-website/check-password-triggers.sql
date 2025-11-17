-- Check for triggers or constraints that might affect password field
-- Run this SQL in your Supabase SQL Editor

-- Step 1: Check for triggers on user_profiles table
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_timing,
    action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'public'
AND event_object_table = 'user_profiles';

-- Step 2: Check column definition and constraints
SELECT 
    column_name,
    data_type,
    character_maximum_length,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'user_profiles'
AND column_name = 'password';

-- Step 3: Check for check constraints that might affect password
SELECT
    con.conname AS constraint_name,
    pg_get_constraintdef(con.oid) AS constraint_definition
FROM pg_constraint con
JOIN pg_class rel ON rel.oid = con.conrelid
JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
WHERE nsp.nspname = 'public'
AND rel.relname = 'user_profiles'
AND con.contype = 'c'; -- Check constraints

-- Step 4: Test direct insert with password
-- This will help determine if the issue is with the insert or with triggers/RLS
-- Uncomment to test:
/*
DO $$
DECLARE
    test_user_id UUID := gen_random_uuid();
    test_password TEXT := 'test_hashed_password_' || extract(epoch from now())::text;
    inserted_id UUID;
BEGIN
    -- Insert test record
    INSERT INTO public.user_profiles (
        user_id,
        first_name,
        last_name,
        email,
        password,
        country
    ) VALUES (
        test_user_id,
        'Test',
        'User',
        'test_' || extract(epoch from now())::text || '@example.com',
        test_password,
        'Turkey'
    ) RETURNING id INTO inserted_id;
    
    -- Check if password was stored
    RAISE NOTICE 'Inserted ID: %', inserted_id;
    
    -- Verify password
    IF EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE id = inserted_id AND password = test_password
    ) THEN
        RAISE NOTICE 'SUCCESS: Password was stored correctly';
    ELSE
        RAISE NOTICE 'FAILED: Password was NOT stored or is different';
        
        -- Check what's actually in the database
        SELECT password INTO test_password FROM public.user_profiles WHERE id = inserted_id;
        RAISE NOTICE 'Stored password value: %', COALESCE(test_password, 'NULL');
    END IF;
    
    -- Clean up
    DELETE FROM public.user_profiles WHERE id = inserted_id;
END $$;
*/

