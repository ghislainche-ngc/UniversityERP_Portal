# Supabase Database Setup Guide

Your University ERP system is now configured to connect to your Supabase database. Follow these steps to complete the setup:

## 1. Database Schema Setup

You need to run the SQL scripts in your Supabase database in the following order:

### Step 1: Create User Profiles and Authentication Tables
```sql
-- Run the contents of scripts/001_create_users_and_profiles.sql
```

### Step 2: Create Academic Tables
```sql
-- Run the contents of scripts/002_create_academic_tables.sql
```

### Step 3: Create Financial Tables
```sql
-- Run the contents of scripts/003_create_financial_tables.sql
```

### Step 4: Create Functions and Triggers
```sql
-- Run the contents of scripts/004_create_functions_and_triggers.sql
```

### Step 5: Seed Sample Data (Optional)
```sql
-- Run the contents of scripts/005_seed_sample_data.sql
```

## 2. How to Run SQL Scripts in Supabase

1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Select your project: `zuounfzepgwggvzvdfxg`
3. Navigate to **SQL Editor** in the left sidebar
4. Create a new query
5. Copy and paste the contents of each SQL file in order
6. Click **Run** to execute each script

## 3. Verify Setup

After running all scripts, you should see these tables in your database:

### User Management
- `user_profiles` - Extended user information
- `students` - Student-specific data
- `instructors` - Instructor-specific data
- `staff` - Staff member data (finance, admin, HR)

### Academic Management
- `departments` - Academic departments
- `courses` - Course catalog
- `course_assignments` - Instructor-course relationships
- `enrollments` - Student course enrollments
- `assignments` - Course assignments
- `grades` - Student grades
- `attendance` - Attendance records

### Financial Management
- `fee_types` - Types of fees
- `student_fees` - Individual student fees
- `payments` - Payment records
- `scholarships` - Available scholarships
- `scholarship_applications` - Scholarship applications
- `marketing_campaigns` - Marketing campaigns
- `campaign_metrics` - Campaign performance metrics

## 4. Start the Application

Once the database is set up:

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be available at `http://localhost:3000`

## 5. Default Admin Access

After setting up the database, you'll need to create your first admin user through the Supabase Auth interface or by using the sign-up page and then manually updating the user's role in the database.

## 6. Features Available

Your ERP system includes:

### For Students
- Course enrollment and viewing
- Grade tracking
- Fee payment and history
- Attendance monitoring
- Profile management

### For Instructors
- Course management
- Grade entry
- Attendance tracking
- Student performance monitoring

### For Finance Staff
- Fee management
- Payment processing
- Financial reporting
- Scholarship management
- Marketing campaign tracking

### For Administrators
- User management
- System-wide reporting
- Academic oversight
- Complete system access

### For HR Staff
- Employee management
- Staff records
- Hiring processes

## 7. Security Features

- Row Level Security (RLS) enabled on all tables
- Role-based access control
- Secure authentication with Supabase Auth
- Protected API routes
- Middleware-based route protection

## Troubleshooting

If you encounter any issues:

1. **Database Connection Issues**: Verify your Supabase URL and anon key in `.env.local`
2. **Permission Errors**: Ensure RLS policies are properly set up
3. **Function Errors**: Make sure all SQL scripts ran successfully in order
4. **Authentication Issues**: Check that Supabase Auth is properly configured

Your University ERP system is now ready to use with full Supabase integration!