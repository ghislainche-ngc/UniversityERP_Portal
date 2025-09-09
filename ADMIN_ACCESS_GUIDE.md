# Superadmin Portal Access Guide

This guide explains how to access the superadmin portal and create the first admin user for your University ERP system.

## Overview

The University ERP system has role-based access control with the following roles:
- **Student** - Access to courses, grades, fees, and personal information
- **Instructor** - Course management, grading, attendance tracking
- **Finance** - Fee management, payments, financial reporting
- **HR** - Employee management, staff records, hiring processes
- **Admin** - Full system access, user management, system oversight

## Creating the First Admin User

Since the system requires an existing admin to create new admin users, you need to create the first admin user manually. Here are three methods:

### Method 1: Using Supabase Dashboard (Recommended)

1. **Go to your Supabase project dashboard**
   - Visit [https://supabase.com/dashboard](https://supabase.com/dashboard)
   - Select your project

2. **Create the auth user**
   - Go to "Authentication" → "Users"
   - Click "Add user"
   - Enter email and password for your admin account
   - Click "Create user"
   - Copy the User ID (UUID)

3. **Create the user profile**
   - Go to "Table Editor" → "user_profiles"
   - Click "Insert" → "Insert row"
   - Fill in the following fields:
     ```
     id: [paste the User ID from step 2]
     email: [same email as auth user]
     first_name: [your first name]
     last_name: [your last name]
     role: admin
     status: active
     ```
   - Click "Save"

4. **Create the staff record**
   - Go to "Table Editor" → "staff"
   - Click "Insert" → "Insert row"
   - Fill in the following fields:
     ```
     id: [same User ID]
     employee_id: ADMIN001 (or any unique ID)
     department: Administration
     position: System Administrator
     hire_date: [current date]
     status: active
     ```
   - Click "Save"

### Method 2: Using SQL Commands

1. **Go to Supabase SQL Editor**
   - In your Supabase dashboard, go to "SQL Editor"

2. **Run the following SQL commands** (replace the values with your information):

```sql
-- First, create the auth user (this will generate a UUID)
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@university.edu',  -- Replace with your email
  crypt('your_password_here', gen_salt('bf')),  -- Replace with your password
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);

-- Get the user ID (run this to get the UUID)
SELECT id FROM auth.users WHERE email = 'admin@university.edu';

-- Create user profile (replace the UUID with the one from above)
INSERT INTO public.user_profiles (
  id,
  email,
  first_name,
  last_name,
  role,
  status
) VALUES (
  'your-uuid-here',  -- Replace with actual UUID
  'admin@university.edu',
  'System',
  'Administrator',
  'admin',
  'active'
);

-- Create staff record
INSERT INTO public.staff (
  id,
  employee_id,
  department,
  position,
  hire_date,
  status
) VALUES (
  'your-uuid-here',  -- Same UUID
  'ADMIN001',
  'Administration',
  'System Administrator',
  CURRENT_DATE,
  'active'
);
```

### Method 3: Using Sign-up + Manual Role Update

1. **Sign up through the application**
   - Go to `http://localhost:3000/auth/sign-up`
   - Create an account with your admin email
   - Complete the email verification if required

2. **Update the role in Supabase**
   - Go to Supabase Dashboard → "Table Editor" → "user_profiles"
   - Find your user record
   - Change the `role` field from whatever it is to `admin`
   - Click "Save"

3. **Create staff record**
   - Go to "Table Editor" → "staff"
   - Create a staff record as described in Method 1, step 4

## Accessing the Admin Portal

Once you have created your admin user:

1. **Login to the system**
   - Go to `http://localhost:3000/auth/login`
   - Enter your admin credentials

2. **You will be automatically redirected to the admin dashboard**
   - URL: `http://localhost:3000/admin`

## Admin Portal Features

The admin portal provides access to:

### User Management (`/admin/users`)
- View all users in the system
- Create new users (students, instructors, finance staff, HR staff, admins)
- Edit user profiles and roles
- Manage user permissions
- View user activity

### System Overview (`/admin`)
- System metrics and statistics
- Recent activities
- Pending approvals
- Department overview
- Quick actions

### Academic Management
- Course management
- Department oversight
- Academic reporting

### Financial Oversight
- Financial reports
- Fee management oversight
- Payment monitoring

### HR Administration
- Staff management
- Employee records
- System user administration

## Creating Additional Admin Users

Once you have access to the admin portal:

1. **Go to User Management**
   - Navigate to `http://localhost:3000/admin/users`

2. **Click "Add New User"**

3. **Fill in the user details**
   - Full Name
   - Email Address
   - Temporary Password
   - Role: Select "admin"
   - Department: Administration
   - Position: Administrator

4. **Click "Create User"**

The new admin user will be created with full system access.

## Security Notes

- **Change default passwords immediately** after creating admin accounts
- **Use strong passwords** for all admin accounts
- **Enable two-factor authentication** if available
- **Regularly review admin access** and remove unnecessary admin privileges
- **Monitor admin activities** through system logs

## Troubleshooting

### "Access Denied" Error
- Verify the user has `role = 'admin'` in the `user_profiles` table
- Check that the user has a corresponding record in the `staff` table
- Ensure the user's status is `active`

### "Profile Not Found" Error
- Verify the user profile exists in the `user_profiles` table
- Check that the `id` matches the auth user's UUID
- Ensure all required fields are filled

### Login Issues
- Verify email and password are correct
- Check if email verification is required
- Ensure the auth user exists in Supabase Auth

## Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify database connections and RLS policies
3. Review the Supabase logs for authentication errors
4. Ensure all SQL scripts have been run successfully

Your admin portal is now ready for use with full system administration capabilities!