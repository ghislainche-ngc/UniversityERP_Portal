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

-- Function to automatically create profile trigger
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- This will be called when a user signs up
  -- The actual profile creation will be handled by the application
  -- after the admin assigns a role and generates appropriate IDs
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

DROP TRIGGER IF EXISTS update_gpa_on_grade_change ON public.grades;
CREATE TRIGGER update_gpa_on_grade_change
  AFTER INSERT OR UPDATE OR DELETE ON public.grades
  FOR EACH ROW EXECUTE FUNCTION update_student_gpa();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add update triggers to all tables with updated_at columns
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON public.user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_instructors_updated_at BEFORE UPDATE ON public.instructors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON public.staff FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON public.courses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_enrollments_updated_at BEFORE UPDATE ON public.enrollments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_assignments_updated_at BEFORE UPDATE ON public.assignments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_grades_updated_at BEFORE UPDATE ON public.grades FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
