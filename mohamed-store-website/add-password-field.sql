-- Add email and password fields to user_profiles table
-- Run this SQL in your Supabase SQL Editor

-- Add email column
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS email CHARACTER VARYING(255) NULL;

-- Add password column (increased length for hash + salt)
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS password CHARACTER VARYING(500) NULL;

-- Create an index on email for faster lookups during login
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles(email);

-- Add unique constraint on email (optional, but recommended)
-- Uncomment the line below if you want to enforce unique emails
-- ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_email_key UNIQUE (email);

-- Add comments for documentation
COMMENT ON COLUMN public.user_profiles.email IS 'User email address used for login';
COMMENT ON COLUMN public.user_profiles.password IS 'Hashed password stored for authentication';

