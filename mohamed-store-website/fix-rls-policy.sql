-- Fix RLS policies for user_profiles to allow public signups
-- Run this SQL in your Supabase SQL Editor

-- Drop existing insert policy
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;

-- Create new policy that allows public inserts (for signups)
-- This allows anyone to insert a new profile, but they must provide a unique email
CREATE POLICY "Allow public profile creation" ON user_profiles
    FOR INSERT 
    WITH CHECK (true);

-- Also update the select policy to allow users to view their own profile by email
-- Since we're not using auth.uid(), we need a different approach
-- For now, we'll allow users to view profiles where they know the user_id
-- (This will be handled via the application logic)

-- Note: You may want to restrict SELECT policies further based on your security needs
-- For now, keeping the existing SELECT policy but it won't work without auth.uid()
-- You might need to adjust this based on your application's needs

-- Optional: If you want to allow users to view profiles when authenticated via your custom auth
-- You would need to create a function or adjust the policy

-- For UPDATE, we might want to allow users to update their own profile by email or user_id
-- But since we don't have auth.uid(), we'll need application-level checks
-- Drop existing update policy
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;

-- Create a more permissive update policy (you should add application-level checks)
-- This allows updates, but your app should verify the user owns the profile
CREATE POLICY "Allow profile updates" ON user_profiles
    FOR UPDATE 
    USING (true)
    WITH CHECK (true);

-- Note: The above policies are permissive for development
-- For production, you should add more restrictive policies based on your security requirements

