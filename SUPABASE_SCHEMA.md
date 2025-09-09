# University ERP System - Supabase Database Schema

This document outlines the complete database schema required for the University ERP system. All monetary values are stored in FCFA (XAF) currency.

## Core Tables

### 1. Users Table (auth.users - Supabase built-in)
This is the built-in Supabase authentication table. Additional profile information is stored in the `profiles` table.

### 2. Profiles Table
```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  address TEXT,
  date_of_birth DATE,
  role TEXT NOT NULL CHECK (role IN ('student', 'instructor', 'admin', 'finance', 'hr')),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Academic Structure Tables

### 3. Departments Table
```sql
CREATE TABLE departments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  head_of_department UUID REFERENCES profiles(id),
  budget_fcfa BIGINT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 4. Programs Table
```sql
CREATE TABLE programs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  department_id UUID REFERENCES departments(id),
  duration_years INTEGER NOT NULL,
  degree_type TEXT CHECK (degree_type IN ('bachelor', 'master', 'phd', 'diploma', 'certificate')),
  tuition_fee_fcfa BIGINT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 5. Courses Table
```sql
CREATE TABLE courses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  department_id UUID REFERENCES departments(id),
  credits INTEGER NOT NULL,
  description TEXT,
  prerequisites TEXT[], -- Array of course codes
  semester INTEGER CHECK (semester IN (1, 2)),
  year_level INTEGER CHECK (year_level BETWEEN 1 AND 6),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Student Management Tables

### 6. Students Table
```sql
CREATE TABLE students (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) UNIQUE,
  student_id TEXT UNIQUE NOT NULL,
  program_id UUID REFERENCES programs(id),
  year_of_study INTEGER CHECK (year_of_study BETWEEN 1 AND 6),
  enrollment_date DATE NOT NULL,
  graduation_date DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'graduated', 'withdrawn')),
  gpa DECIMAL(3,2) DEFAULT 0.00,
  total_credits INTEGER DEFAULT 0,
  guardian_name TEXT,
  guardian_phone TEXT,
  guardian_email TEXT,
  emergency_contact TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 7. Enrollments Table
```sql
CREATE TABLE enrollments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES students(id),
  course_id UUID REFERENCES courses(id),
  instructor_id UUID REFERENCES instructors(id),
  semester TEXT NOT NULL,
  academic_year TEXT NOT NULL,
  enrollment_date DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'completed', 'dropped', 'failed')),
  grade TEXT CHECK (grade IN ('A', 'B', 'C', 'D', 'F', 'I', 'W')),
  grade_points DECIMAL(3,2),
  attendance_percentage DECIMAL(5,2) DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, course_id, semester, academic_year)
);
```

## Instructor Management Tables

### 8. Instructors Table
```sql
CREATE TABLE instructors (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) UNIQUE,
  employee_id TEXT UNIQUE NOT NULL,
  department_id UUID REFERENCES departments(id),
  title TEXT CHECK (title IN ('professor', 'associate_professor', 'assistant_professor', 'lecturer', 'teaching_assistant')),
  specialization TEXT,
  hire_date DATE NOT NULL,
  salary_fcfa BIGINT,
  office_location TEXT,
  office_hours TEXT,
  research_interests TEXT[],
  qualifications TEXT[],
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'on_leave', 'retired', 'terminated')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 9. Course Assignments Table
```sql
CREATE TABLE course_assignments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  instructor_id UUID REFERENCES instructors(id),
  course_id UUID REFERENCES courses(id),
  semester TEXT NOT NULL,
  academic_year TEXT NOT NULL,
  class_schedule JSONB, -- {"monday": ["09:00-11:00"], "wednesday": ["14:00-16:00"]}
  classroom TEXT,
  max_students INTEGER DEFAULT 50,
  enrolled_students INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(instructor_id, course_id, semester, academic_year)
);
```

## Academic Records Tables

### 10. Assignments Table
```sql
CREATE TABLE assignments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID REFERENCES courses(id),
  instructor_id UUID REFERENCES instructors(id),
  title TEXT NOT NULL,
  description TEXT,
  type TEXT CHECK (type IN ('homework', 'project', 'quiz', 'exam', 'presentation')),
  total_points INTEGER NOT NULL,
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  submission_format TEXT CHECK (submission_format IN ('online', 'paper', 'presentation')),
  instructions TEXT,
  attachments TEXT[], -- URLs to files
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 11. Submissions Table
```sql
CREATE TABLE submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID REFERENCES assignments(id),
  student_id UUID REFERENCES students(id),
  submission_text TEXT,
  attachments TEXT[], -- URLs to submitted files
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  grade INTEGER,
  feedback TEXT,
  graded_at TIMESTAMP WITH TIME ZONE,
  graded_by UUID REFERENCES instructors(id),
  status TEXT DEFAULT 'submitted' CHECK (status IN ('draft', 'submitted', 'graded', 'returned')),
  late_submission BOOLEAN DEFAULT false,
  UNIQUE(assignment_id, student_id)
);
```

### 12. Attendance Table
```sql
CREATE TABLE attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES students(id),
  course_id UUID REFERENCES courses(id),
  instructor_id UUID REFERENCES instructors(id),
  date DATE NOT NULL,
  status TEXT CHECK (status IN ('present', 'absent', 'late', 'excused')),
  notes TEXT,
  recorded_by UUID REFERENCES instructors(id),
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, course_id, date)
);
```

## Financial Management Tables

### 13. Fee Types Table
```sql
CREATE TABLE fee_types (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  amount_fcfa BIGINT NOT NULL,
  frequency TEXT CHECK (frequency IN ('one_time', 'semester', 'annual')),
  category TEXT CHECK (category IN ('tuition', 'registration', 'library', 'laboratory', 'accommodation', 'meal', 'transport', 'other')),
  is_mandatory BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 14. Student Fees Table
```sql
CREATE TABLE student_fees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES students(id),
  fee_type_id UUID REFERENCES fee_types(id),
  academic_year TEXT NOT NULL,
  semester TEXT,
  amount_fcfa BIGINT NOT NULL,
  due_date DATE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'waived', 'partial')),
  discount_fcfa BIGINT DEFAULT 0,
  penalty_fcfa BIGINT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 15. Payments Table
```sql
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES students(id),
  student_fee_id UUID REFERENCES student_fees(id),
  amount_fcfa BIGINT NOT NULL,
  payment_method TEXT CHECK (payment_method IN ('cash', 'bank_transfer', 'mobile_money', 'card', 'cheque')),
  payment_reference TEXT,
  payment_date DATE NOT NULL,
  processed_by UUID REFERENCES profiles(id),
  receipt_number TEXT UNIQUE,
  notes TEXT,
  status TEXT DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 16. Scholarships Table
```sql
CREATE TABLE scholarships (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT CHECK (type IN ('merit', 'need_based', 'sports', 'academic', 'government', 'private')),
  amount_fcfa BIGINT NOT NULL,
  percentage_coverage DECIMAL(5,2), -- If percentage-based
  eligibility_criteria TEXT,
  application_deadline DATE,
  academic_year TEXT NOT NULL,
  total_slots INTEGER,
  available_slots INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 17. Scholarship Applications Table
```sql
CREATE TABLE scholarship_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  scholarship_id UUID REFERENCES scholarships(id),
  student_id UUID REFERENCES students(id),
  application_date DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'waitlisted')),
  documents TEXT[], -- URLs to uploaded documents
  essay TEXT,
  reviewed_by UUID REFERENCES profiles(id),
  review_date DATE,
  review_notes TEXT,
  award_amount_fcfa BIGINT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(scholarship_id, student_id)
);
```

## HR Management Tables

### 18. Employees Table
```sql
CREATE TABLE employees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) UNIQUE,
  employee_id TEXT UNIQUE NOT NULL,
  department_id UUID REFERENCES departments(id),
  position TEXT NOT NULL,
  employment_type TEXT CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'temporary')),
  hire_date DATE NOT NULL,
  termination_date DATE,
  salary_fcfa BIGINT NOT NULL,
  benefits JSONB, -- {"health_insurance": true, "transport_allowance": 50000}
  supervisor_id UUID REFERENCES employees(id),
  work_location TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'on_leave', 'suspended', 'terminated')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 19. Leave Requests Table
```sql
CREATE TABLE leave_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID REFERENCES employees(id),
  leave_type TEXT CHECK (leave_type IN ('annual', 'sick', 'maternity', 'paternity', 'emergency', 'unpaid')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days_requested INTEGER NOT NULL,
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  approved_by UUID REFERENCES employees(id),
  approval_date DATE,
  approval_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 20. Payroll Table
```sql
CREATE TABLE payroll (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID REFERENCES employees(id),
  pay_period_start DATE NOT NULL,
  pay_period_end DATE NOT NULL,
  basic_salary_fcfa BIGINT NOT NULL,
  allowances_fcfa BIGINT DEFAULT 0,
  overtime_fcfa BIGINT DEFAULT 0,
  bonuses_fcfa BIGINT DEFAULT 0,
  gross_pay_fcfa BIGINT NOT NULL,
  tax_deduction_fcfa BIGINT DEFAULT 0,
  social_security_fcfa BIGINT DEFAULT 0,
  other_deductions_fcfa BIGINT DEFAULT 0,
  net_pay_fcfa BIGINT NOT NULL,
  payment_date DATE,
  payment_method TEXT CHECK (payment_method IN ('bank_transfer', 'cash', 'cheque')),
  payment_reference TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Inventory Management Tables

### 21. Inventory Categories Table
```sql
CREATE TABLE inventory_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  parent_category_id UUID REFERENCES inventory_categories(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 22. Inventory Items Table
```sql
CREATE TABLE inventory_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category_id UUID REFERENCES inventory_categories(id),
  sku TEXT UNIQUE NOT NULL,
  unit_price_fcfa BIGINT NOT NULL,
  quantity_in_stock INTEGER NOT NULL DEFAULT 0,
  minimum_stock_level INTEGER DEFAULT 10,
  maximum_stock_level INTEGER DEFAULT 1000,
  unit_of_measure TEXT DEFAULT 'pieces',
  supplier_info JSONB,
  location TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'discontinued', 'out_of_stock')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 23. Inventory Movements Table
```sql
CREATE TABLE inventory_movements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  item_id UUID REFERENCES inventory_items(id),
  movement_type TEXT CHECK (movement_type IN ('in', 'out', 'adjustment', 'transfer')),
  quantity INTEGER NOT NULL,
  unit_cost_fcfa BIGINT,
  total_cost_fcfa BIGINT,
  reference_number TEXT,
  reason TEXT,
  performed_by UUID REFERENCES profiles(id),
  approved_by UUID REFERENCES profiles(id),
  movement_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Communication Tables

### 24. Announcements Table
```sql
CREATE TABLE announcements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  author_id UUID REFERENCES profiles(id),
  target_audience TEXT[] CHECK (array_length(target_audience, 1) > 0), -- ['students', 'instructors', 'staff', 'all']
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  publish_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expiry_date TIMESTAMP WITH TIME ZONE,
  is_published BOOLEAN DEFAULT false,
  attachments TEXT[],
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 25. Messages Table
```sql
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES profiles(id),
  recipient_id UUID REFERENCES profiles(id),
  subject TEXT,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  parent_message_id UUID REFERENCES messages(id), -- For replies
  attachments TEXT[],
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## System Tables

### 26. Audit Logs Table
```sql
CREATE TABLE audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 27. System Settings Table
```sql
CREATE TABLE system_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'general',
  is_public BOOLEAN DEFAULT false,
  updated_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Row Level Security (RLS) Policies

Enable RLS on all tables and create appropriate policies:

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE instructors ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
-- ... (enable for all tables)

-- Example policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Students can view own records" ON students
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Instructors can view assigned students" ON students
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM instructors i
      JOIN course_assignments ca ON i.id = ca.instructor_id
      JOIN enrollments e ON ca.course_id = e.course_id
      WHERE i.user_id = auth.uid() AND e.student_id = students.id
    )
  );
```

## Initial Data Setup

### Default System Settings
```sql
INSERT INTO system_settings (key, value, description, category, is_public) VALUES
('currency', 'FCFA', 'Default currency for the system', 'financial', true),
('currency_symbol', 'FCFA', 'Currency symbol to display', 'financial', true),
('academic_year', '2024-2025', 'Current academic year', 'academic', true),
('semester', '1', 'Current semester', 'academic', true),
('institution_name', 'University of Cameroon', 'Institution name', 'general', true),
('timezone', 'Africa/Douala', 'System timezone', 'general', true);
```

### Default Fee Types
```sql
INSERT INTO fee_types (name, description, amount_fcfa, frequency, category, is_mandatory) VALUES
('Tuition Fee', 'Semester tuition fee', 500000, 'semester', 'tuition', true),
('Registration Fee', 'Annual registration fee', 50000, 'annual', 'registration', true),
('Library Fee', 'Library access fee', 25000, 'semester', 'library', true),
('Laboratory Fee', 'Laboratory usage fee', 75000, 'semester', 'laboratory', false),
('Examination Fee', 'Examination processing fee', 30000, 'semester', 'other', true);
```

### Default Inventory Categories
```sql
INSERT INTO inventory_categories (name, description) VALUES
('Office Supplies', 'General office supplies and stationery'),
('IT Equipment', 'Computers, printers, and IT accessories'),
('Laboratory Equipment', 'Scientific and research equipment'),
('Furniture', 'Office and classroom furniture'),
('Maintenance Supplies', 'Cleaning and maintenance materials');
```

## Functions and Triggers

### Update Timestamp Function
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at column
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ... (apply to all relevant tables)
```

### Calculate GPA Function
```sql
CREATE OR REPLACE FUNCTION calculate_student_gpa(student_uuid UUID)
RETURNS DECIMAL(3,2) AS $$
DECLARE
    total_points DECIMAL := 0;
    total_credits INTEGER := 0;
    grade_point DECIMAL;
    credit INTEGER;
BEGIN
    FOR grade_point, credit IN
        SELECT 
            CASE e.grade
                WHEN 'A' THEN 4.0
                WHEN 'B' THEN 3.0
                WHEN 'C' THEN 2.0
                WHEN 'D' THEN 1.0
                WHEN 'F' THEN 0.0
                ELSE NULL
            END,
            c.credits
        FROM enrollments e
        JOIN courses c ON e.course_id = c.id
        WHERE e.student_id = student_uuid
        AND e.status = 'completed'
        AND e.grade IS NOT NULL
        AND e.grade != 'I' AND e.grade != 'W'
    LOOP
        IF grade_point IS NOT NULL THEN
            total_points := total_points + (grade_point * credit);
            total_credits := total_credits + credit;
        END IF;
    END LOOP;
    
    IF total_credits > 0 THEN
        RETURN ROUND(total_points / total_credits, 2);
    ELSE
        RETURN 0.00;
    END IF;
END;
$$ LANGUAGE plpgsql;
```

This schema provides a comprehensive foundation for the University ERP system with all monetary values in FCFA currency as requested for Cameroon.