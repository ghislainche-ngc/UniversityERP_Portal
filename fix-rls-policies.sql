-- Fix for infinite recursion in RLS policies
-- The issue: Admin policies were checking user_profiles.role which creates recursion
-- Solution: Use a function that checks auth metadata or create non-recursive policies
-- Run this in your Supabase SQL Editor

-- First, create a helper function to check if user is admin without recursion
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = user_id 
    AND raw_user_meta_data->>'role' = 'admin'
  );
$$;

-- Drop the problematic recursive policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can insert profiles" ON public.user_profiles;

-- Keep the existing user policies (they don't cause recursion)
-- Users can view their own profile: USING (auth.uid() = user_id)
-- Users can update their own profile: USING (auth.uid() = user_id)

-- Create new admin policies using the helper function
CREATE POLICY "Admins can view all profiles via function" ON public.user_profiles
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can insert profiles via function" ON public.user_profiles
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update all profiles via function" ON public.user_profiles
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete profiles via function" ON public.user_profiles
  FOR DELETE USING (public.is_admin());

-- Fix staff table policies if they exist
DROP POLICY IF EXISTS "Admins can view all staff" ON public.staff;
DROP POLICY IF EXISTS "Admins can manage staff" ON public.staff;

-- Create staff policies using the helper function
CREATE POLICY "Staff can view their own data" ON public.staff
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all staff via function" ON public.staff
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can manage staff via function" ON public.staff
  FOR ALL USING (public.is_admin());

-- Verify the changes
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('user_profiles', 'staff') 
ORDER BY tablename, policyname;

-- Test the helper function (run this after creating an admin user)
-- SELECT public.is_admin(); -- Should return true for admin users

-- Instructions:
-- 1. Run this script in Supabase SQL Editor
-- 2. Make sure your admin user has role='admin' in raw_user_meta_data
-- 3. Test login functionality