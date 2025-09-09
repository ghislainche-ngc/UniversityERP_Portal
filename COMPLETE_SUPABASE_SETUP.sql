-- =====================================================
-- UNIVERSITY ERP SYSTEM - COMPLETE SUPABASE SETUP
-- =====================================================
-- This script creates all necessary tables, functions, triggers, and sample data
-- Copy and paste this entire script into your Supabase SQL Editor

-- =====================================================
-- 1. CREATE USER PROFILES AND AUTHENTICATION TABLES
-- =====================================================

-- Create users profiles table that extends Supabase auth.users
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  date_of_birth DATE,
  address TEXT,
  role TEXT NOT NULL CHECK (role IN ('student', 'instructor', 'finance', 'admin', 'hr')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create students table with student-specific information
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL UNIQUE,
  program TEXT NOT NULL,
  year_of_study INTEGER NOT NULL CHECK (year_of_study >= 1 AND year_of_study <= 6),
  semester INTEGER NOT NULL CHECK (semester >= 1 AND semester <= 8),
  enrollment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  graduation_date DATE,
  gpa DECIMAL(3,2) DEFAULT 0.00 CHECK (gpa >= 0.00 AND gpa <= 4.00),
  total_credits INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'graduated', 'dropped', 'suspended')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create instructors table with instructor-specific information
CREATE TABLE IF NOT EXISTS public.instructors (
  id UUID PRIMARY KEY REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  employee_id TEXT NOT NULL UNIQUE,
  department TEXT NOT NULL,
  position TEXT NOT NULL,
  hire_date DATE NOT NULL DEFAULT CURRENT_DATE,
  salary DECIMAL(10,2),
  office_location TEXT,
  specialization TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create staff table for finance, admin, and HR users
CREATE TABLE IF NOT EXISTS public.staff (
  id UUID PRIMARY KEY REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  employee_id TEXT NOT NULL UNIQUE,
  department TEXT NOT NULL,
  position TEXT NOT NULL,
  hire_date DATE NOT NULL DEFAULT CURRENT_DATE,
  salary DECIMAL(10,2),
  office_location TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. CREATE ACADEMIC STRUCTURE TABLES
-- =====================================================

-- Create departments table
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  head_of_department UUID REFERENCES public.instructors(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create courses table
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_code TEXT NOT NULL UNIQUE,
  course_name TEXT NOT NULL,
  description TEXT,
  credits INTEGER NOT NULL CHECK (credits > 0),
  department_id UUID REFERENCES public.departments(id),
  prerequisites TEXT[], -- Array of prerequisite course codes
  semester TEXT NOT NULL CHECK (semester IN ('fall', 'spring', 'summer')),
  year INTEGER NOT NULL,
  max_enrollment INTEGER DEFAULT 50,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create course assignments (instructor-course relationships)
CREATE TABLE IF NOT EXISTS public.course_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  instructor_id UUID NOT NULL REFERENCES public.instructors(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'primary' CHECK (role IN ('primary', 'assistant', 'guest')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(course_id, instructor_id)
);

-- Create enrollments table
CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  enrollment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'dropped', 'completed', 'failed')),
  final_grade TEXT CHECK (final_grade IN ('A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F', 'I', 'W')),
  grade_points DECIMAL(3,2) CHECK (grade_points >= 0.00 AND grade_points <= 4.00),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, course_id)
);

-- Create assignments table
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('homework', 'quiz', 'exam', 'project', 'presentation')),
  total_points INTEGER NOT NULL CHECK (total_points > 0),
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'graded')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create grades table
CREATE TABLE IF NOT EXISTS public.grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  points_earned DECIMAL(5,2) NOT NULL CHECK (points_earned >= 0),
  feedback TEXT,
  graded_by UUID REFERENCES public.instructors(id),
  graded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, assignment_id)
);

-- Create attendance table
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
  notes TEXT,
  recorded_by UUID REFERENCES public.instructors(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, course_id, date)
);

-- =====================================================
-- 3. CREATE FINANCIAL MANAGEMENT TABLES
-- =====================================================

-- Create fee types table
CREATE TABLE IF NOT EXISTS public.fee_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
  type TEXT NOT NULL CHECK (type IN ('tuition', 'lab', 'library', 'registration', 'late', 'other')),
  is_recurring BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create student fees table
CREATE TABLE IF NOT EXISTS public.student_fees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  fee_type_id UUID NOT NULL REFERENCES public.fee_types(id),
  amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'waived')),
  semester TEXT NOT NULL,
  year INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_fee_id UUID NOT NULL REFERENCES public.student_fees(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'card', 'bank_transfer', 'check', 'online')),
  transaction_id TEXT,
  payment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  processed_by UUID REFERENCES public.staff(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create scholarships table
CREATE TABLE IF NOT EXISTS public.scholarships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  type TEXT NOT NULL CHECK (type IN ('merit', 'need', 'athletic', 'academic', 'other')),
  criteria TEXT,
  max_recipients INTEGER,
  application_deadline DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create scholarship applications table
CREATE TABLE IF NOT EXISTS public.scholarship_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  scholarship_id UUID NOT NULL REFERENCES public.scholarships(id) ON DELETE CASCADE,
  application_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'withdrawn')),
  amount_awarded DECIMAL(10,2) CHECK (amount_awarded >= 0),
  notes TEXT,
  reviewed_by UUID REFERENCES public.staff(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, scholarship_id)
);

-- Create marketing campaigns table
CREATE TABLE IF NOT EXISTS public.marketing_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('email', 'social', 'print', 'digital', 'event', 'other')),
  budget DECIMAL(10,2) CHECK (budget >= 0),
  start_date DATE NOT NULL,
  end_date DATE,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'paused', 'completed', 'cancelled')),
  target_audience TEXT,
  created_by UUID REFERENCES public.staff(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create campaign metrics table
CREATE TABLE IF NOT EXISTS public.campaign_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.marketing_campaigns(id) ON DELETE CASCADE,
  metric_name TEXT NOT NULL,
  metric_value DECIMAL(10,2) NOT NULL,
  recorded_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 4. CREATE UTILITY FUNCTIONS
-- =====================================================

-- Function to generate student ID
CREATE OR REPLACE FUNCTION generate_student_id()
RETURNS TEXT AS $$
DECLARE
  new_id TEXT;
  year_suffix TEXT;
BEGIN
  year_suffix := EXTRACT(YEAR FROM CURRENT_DATE)::TEXT;
  
  SELECT 'STU' || year_suffix || LPAD((COALESCE(MAX(CAST(SUBSTRING(student_id FROM 8) AS INTEGER)), 0) + 1)::TEXT, 4, '0')
  INTO new_id
  FROM public.students
  WHERE student_id LIKE 'STU' || year_suffix || '%';
  
  RETURN new_id;
END;
$$ LANGUAGE plpgsql;

-- Function to generate employee ID
CREATE OR REPLACE FUNCTION generate_employee_id(role_type TEXT)
RETURNS TEXT AS $$
DECLARE
  new_id TEXT;
  prefix TEXT;
  year_suffix TEXT;
  max_num INTEGER;
BEGIN
  year_suffix := EXTRACT(YEAR FROM CURRENT_DATE)::TEXT;
  
  CASE role_type
    WHEN 'instructor' THEN prefix := 'INS';
    WHEN 'finance' THEN prefix := 'FIN';
    WHEN 'admin' THEN prefix := 'ADM';
    WHEN 'hr' THEN prefix := 'HRS';
    ELSE prefix := 'EMP';
  END CASE;
  
  -- Get max number from both instructors and staff tables
  SELECT GREATEST(
    COALESCE((SELECT MAX(CAST(SUBSTRING(employee_id FROM LENGTH(prefix) + 5) AS INTEGER)) 
              FROM public.instructors 
              WHERE employee_id LIKE prefix || year_suffix || '%'), 0),
    COALESCE((SELECT MAX(CAST(SUBSTRING(employee_id FROM LENGTH(prefix) + 5) AS INTEGER)) 
              FROM public.staff 
              WHERE employee_id LIKE prefix || year_suffix || '%'), 0)
  ) INTO max_num;
  
  new_id := prefix || year_suffix || LPAD((max_num + 1)::TEXT, 4, '0');
  
  RETURN new_id;
END;
$$ LANGUAGE plpgsql;

-- Function to update GPA when grades change
CREATE OR REPLACE FUNCTION update_student_gpa()
RETURNS TRIGGER AS $$
DECLARE
  student_gpa DECIMAL(3,2);
  total_points DECIMAL;
  total_credits INTEGER;
BEGIN
  -- Calculate GPA for the student
  SELECT 
    COALESCE(SUM(g.points_earned * c.credits) / NULLIF(SUM(c.credits), 0), 0.00),
    SUM(c.credits)
  INTO total_points, total_credits
  FROM public.grades g
  JOIN public.assignments a ON g.assignment_id = a.id
  JOIN public.courses c ON a.course_id = c.id
  JOIN public.enrollments e ON e.course_id = c.id AND e.student_id = g.student_id
  WHERE g.student_id = COALESCE(NEW.student_id, OLD.student_id)
  AND e.status = 'completed';
  
  -- Convert to 4.0 scale (assuming points are already on 4.0 scale)
  student_gpa := LEAST(total_points / NULLIF(total_credits, 0), 4.00);
  
  -- Update student record
  UPDATE public.students 
  SET 
    gpa = COALESCE(student_gpa, 0.00),
    total_credits = COALESCE(total_credits, 0),
    updated_at = NOW()
  WHERE id = COALESCE(NEW.student_id, OLD.student_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- This will be called when a user signs up
  -- The actual profile creation will be handled by the application
  -- after the admin assigns a role and generates appropriate IDs
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 5. CREATE TRIGGERS
-- =====================================================

-- Trigger for new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Trigger for GPA updates
DROP TRIGGER IF EXISTS update_gpa_on_grade_change ON public.grades;
CREATE TRIGGER update_gpa_on_grade_change
  AFTER INSERT OR UPDATE OR DELETE ON public.grades
  FOR EACH ROW EXECUTE FUNCTION update_student_gpa();

-- Add update triggers to all tables with updated_at columns
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON public.user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_instructors_updated_at BEFORE UPDATE ON public.instructors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON public.staff FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON public.courses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_enrollments_updated_at BEFORE UPDATE ON public.enrollments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_assignments_updated_at BEFORE UPDATE ON public.assignments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_grades_updated_at BEFORE UPDATE ON public.grades FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 6. ENABLE ROW LEVEL SECURITY
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.instructors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scholarship_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_metrics ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 7. CREATE ROW LEVEL SECURITY POLICIES
-- =====================================================

-- RLS Policies for user_profiles
CREATE POLICY "Users can view their own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.user_profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'hr')
    )
  );

CREATE POLICY "Admins can insert profiles" ON public.user_profiles
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'hr')
    )
  );

-- RLS Policies for students
CREATE POLICY "Students can view their own data" ON public.students
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Students can update their own data" ON public.students
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Instructors and admins can view student data" ON public.students
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles 
      WHERE id = auth.uid() AND role IN ('instructor', 'admin', 'hr', 'finance')
    )
  );

CREATE POLICY "Admins can manage student data" ON public.students
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'hr')
    )
  );

-- RLS Policies for instructors
CREATE POLICY "Instructors can view their own data" ON public.instructors
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Instructors can update their own data" ON public.instructors
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can manage instructor data" ON public.instructors
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'hr')
    )
  );

-- RLS Policies for staff
CREATE POLICY "Staff can view their own data" ON public.staff
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Staff can update their own data" ON public.staff
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can manage staff data" ON public.staff
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'hr')
    )
  );

-- RLS Policies for departments (readable by all authenticated users)
CREATE POLICY "All authenticated users can view departments" ON public.departments
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage departments" ON public.departments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles 
      WHERE id = auth.uid() AND role IN ('admin')
    )
  );

-- RLS Policies for courses
CREATE POLICY "All authenticated users can view courses" ON public.courses
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Instructors and admins can manage courses" ON public.courses
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles 
      WHERE id = auth.uid() AND role IN ('instructor', 'admin')
    )
  );

-- RLS Policies for enrollments
CREATE POLICY "Students can view their own enrollments" ON public.enrollments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.students 
      WHERE id = auth.uid() AND id = enrollments.student_id
    )
  );

CREATE POLICY "Instructors can view enrollments for their courses" ON public.enrollments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.course_assignments ca
      JOIN public.instructors i ON ca.instructor_id = i.id
      WHERE i.id = auth.uid() AND ca.course_id = enrollments.course_id
    )
  );

CREATE POLICY "Admins can manage all enrollments" ON public.enrollments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'hr')
    )
  );

-- RLS Policies for grades
CREATE POLICY "Students can view their own grades" ON public.grades
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.students 
      WHERE id = auth.uid() AND id = grades.student_id
    )
  );

CREATE POLICY "Instructors can manage grades for their assignments" ON public.grades
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.assignments a
      JOIN public.course_assignments ca ON a.course_id = ca.course_id
      JOIN public.instructors i ON ca.instructor_id = i.id
      WHERE i.id = auth.uid() AND a.id = grades.assignment_id
    )
  );

-- RLS Policies for financial data
CREATE POLICY "Students can view their own fees" ON public.student_fees
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.students 
      WHERE id = auth.uid() AND id = student_fees.student_id
    )
  );

CREATE POLICY "Finance staff can manage all fees" ON public.student_fees
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles 
      WHERE id = auth.uid() AND role IN ('finance', 'admin')
    )
  );

CREATE POLICY "Students can view their own payments" ON public.payments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.student_fees sf
      JOIN public.students s ON sf.student_id = s.id
      WHERE s.id = auth.uid() AND sf.id = payments.student_fee_id
    )
  );

CREATE POLICY "Finance staff can manage payments" ON public.payments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles 
      WHERE id = auth.uid() AND role IN ('finance', 'admin')
    )
  );

-- =====================================================
-- 8. CREATE PERFORMANCE INDEXES
-- =====================================================

-- Indexes for user_profiles
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON public.user_profiles(role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_status ON public.user_profiles(status);

-- Indexes for students
CREATE INDEX IF NOT EXISTS idx_students_student_id ON public.students(student_id);
CREATE INDEX IF NOT EXISTS idx_students_program ON public.students(program);

-- Indexes for instructors
CREATE INDEX IF NOT EXISTS idx_instructors_employee_id ON public.instructors(employee_id);
CREATE INDEX IF NOT EXISTS idx_instructors_department ON public.instructors(department);

-- Indexes for staff
CREATE INDEX IF NOT EXISTS idx_staff_employee_id ON public.staff(employee_id);
CREATE INDEX IF NOT EXISTS idx_staff_department ON public.staff(department);

-- Indexes for courses
CREATE INDEX IF NOT EXISTS idx_courses_department ON public.courses(department_id);
CREATE INDEX IF NOT EXISTS idx_courses_semester_year ON public.courses(semester, year);

-- Indexes for enrollments
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON public.enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON public.enrollments(course_id);

-- Indexes for grades
CREATE INDEX IF NOT EXISTS idx_grades_student ON public.grades(student_id);
CREATE INDEX IF NOT EXISTS idx_grades_assignment ON public.grades(assignment_id);

-- Indexes for attendance
CREATE INDEX IF NOT EXISTS idx_attendance_student_course ON public.attendance(student_id, course_id);

-- Indexes for financial data
CREATE INDEX IF NOT EXISTS idx_student_fees_student ON public.student_fees(student_id);
CREATE INDEX IF NOT EXISTS idx_student_fees_status ON public.student_fees(status);
CREATE INDEX IF NOT EXISTS idx_payments_student_fee ON public.payments(student_fee_id);
CREATE INDEX IF NOT EXISTS idx_payments_date ON public.payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_scholarship_applications_student ON public.scholarship_applications(student_id);
CREATE INDEX IF NOT EXISTS idx_campaign_metrics_campaign ON public.campaign_metrics(campaign_id);

-- =====================================================
-- 9. INSERT SAMPLE DATA
-- =====================================================

-- Insert sample departments
INSERT INTO public.departments (name, code, description) VALUES
('Computer Science', 'CS', 'Department of Computer Science and Engineering'),
('Mathematics', 'MATH', 'Department of Mathematics'),
('Physics', 'PHYS', 'Department of Physics'),
('Business Administration', 'BUS', 'School of Business Administration'),
('English Literature', 'ENG', 'Department of English and Literature')
ON CONFLICT (name) DO NOTHING;

-- Insert sample fee types (amounts in FCFA)
INSERT INTO public.fee_types (name, description, amount, type, is_recurring) VALUES
('Tuition Fee', 'Semester tuition fee', 500000.00, 'tuition', true),
('Lab Fee', 'Laboratory usage fee', 75000.00, 'lab', true),
('Library Fee', 'Library access and services', 25000.00, 'library', true),
('Registration Fee', 'Course registration fee', 50000.00, 'registration', true),
('Late Payment Fee', 'Fee for late payment', 15000.00, 'late', false),
('Graduation Fee', 'Graduation ceremony fee', 100000.00, 'other', false)
ON CONFLICT (name) DO NOTHING;

-- Insert sample scholarships (amounts in FCFA)
INSERT INTO public.scholarships (name, description, amount, type, criteria, max_recipients, application_deadline, status) VALUES
('Merit Scholarship', 'Scholarship for academic excellence', 1000000.00, 'merit', 'GPA above 3.5', 50, '2024-05-01', 'active'),
('Need-Based Aid', 'Financial aid for students in need', 750000.00, 'need', 'Family income below 25,000,000 FCFA', 100, '2024-04-15', 'active'),
('Athletic Scholarship', 'Scholarship for student athletes', 1500000.00, 'athletic', 'Active participation in university sports', 25, '2024-03-01', 'active'),
('STEM Excellence Award', 'Award for STEM students', 1250000.00, 'academic', 'STEM major with GPA above 3.7', 30, '2024-04-30', 'active')
ON CONFLICT (name) DO NOTHING;

-- Insert sample courses
INSERT INTO public.courses (course_code, course_name, description, credits, semester, year, max_enrollment) VALUES
('CS101', 'Introduction to Computer Science', 'Basic concepts of programming and computer science', 3, 'fall', 2024, 50),
('MATH201', 'Calculus I', 'Differential and integral calculus', 4, 'fall', 2024, 40),
('PHYS101', 'General Physics I', 'Mechanics and thermodynamics', 4, 'fall', 2024, 35),
('BUS101', 'Introduction to Business', 'Fundamentals of business administration', 3, 'fall', 2024, 60),
('ENG101', 'English Composition', 'Academic writing and communication skills', 3, 'fall', 2024, 30),
('CS201', 'Data Structures', 'Advanced programming concepts and data structures', 3, 'spring', 2024, 40),
('MATH202', 'Calculus II', 'Advanced calculus and applications', 4, 'spring', 2024, 35),
('PHYS201', 'General Physics II', 'Electricity, magnetism, and waves', 4, 'spring', 2024, 30)
ON CONFLICT (course_code) DO NOTHING;

-- Insert sample marketing campaigns (budgets in FCFA)
INSERT INTO public.marketing_campaigns (name, description, type, budget, start_date, end_date, status, target_audience) VALUES
('Fall Enrollment Drive', 'Campaign to attract new students for fall semester', 'digital', 5000000.00, '2024-06-01', '2024-08-31', 'active', 'High school graduates'),
('Alumni Engagement', 'Re-engage alumni for donations and networking', 'email', 2000000.00, '2024-01-01', '2024-12-31', 'active', 'Alumni'),
('Research Showcase', 'Promote university research achievements', 'social', 1500000.00, '2024-03-01', '2024-05-31', 'completed', 'Academic community'),
('International Student Program', 'Attract international students', 'digital', 8000000.00, '2024-09-01', '2024-11-30', 'planned', 'International students')
ON CONFLICT DO NOTHING;

-- =====================================================
-- SETUP COMPLETE!
-- =====================================================
-- 
-- Your University ERP database is now ready!
-- 
-- Next steps:
-- 1. Create your first admin user through Supabase Auth
-- 2. Use the admin panel to create additional users
-- 3. The system will automatically generate student/employee IDs
-- 4. All monetary values are stored in FCFA
-- 
-- Important Notes:
-- - All tables have Row Level Security enabled
-- - Users can only access data appropriate to their role
-- - Automatic triggers handle GPA calculations and timestamp updates
-- - Use the generate_student_id() and generate_employee_id() functions
--   when creating new users through your application
-- 
-- =====================================================