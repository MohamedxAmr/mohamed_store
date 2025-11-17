-- Remove foreign key constraint on user_profiles.user_id
-- Since we're using custom authentication, user_id doesn't need to reference auth.users
-- Run this SQL in your Supabase SQL Editor

-- Step 1: Drop the existing foreign key constraint
ALTER TABLE public.user_profiles
DROP CONSTRAINT IF EXISTS user_profiles_user_id_fkey;

-- Step 2: Verify the constraint is removed
SELECT
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    tc.constraint_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_name = 'user_profiles'
    AND tc.table_schema = 'public';

-- If the query above returns no rows, the foreign key constraint has been successfully removed

-- Step 3: Optional - Add a check constraint to ensure user_id is a valid UUID format
-- This ensures data integrity without requiring it to exist in auth.users
-- Note: UUID type already validates format, so this constraint is optional
-- If you want to add it, cast to text first:
-- ALTER TABLE public.user_profiles
-- ADD CONSTRAINT user_profiles_user_id_format CHECK (user_id IS NULL OR user_id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');

-- Note: The unique constraint on user_id will remain, ensuring no duplicate user_ids

