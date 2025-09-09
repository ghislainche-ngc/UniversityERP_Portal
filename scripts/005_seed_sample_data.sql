-- Insert sample departments
INSERT INTO public.departments (name, code, description) VALUES
('Computer Science', 'CS', 'Department of Computer Science and Engineering'),
('Mathematics', 'MATH', 'Department of Mathematics'),
('Physics', 'PHYS', 'Department of Physics'),
('Business Administration', 'BUS', 'School of Business Administration'),
('English Literature', 'ENG', 'Department of English and Literature')
ON CONFLICT (name) DO NOTHING;

-- Insert sample fee types
INSERT INTO public.fee_types (name, description, amount, type, is_recurring) VALUES
('Tuition Fee', 'Semester tuition fee', 5000.00, 'tuition', true),
('Lab Fee', 'Laboratory usage fee', 200.00, 'lab', true),
('Library Fee', 'Library access and services', 100.00, 'library', true),
('Registration Fee', 'Course registration fee', 50.00, 'registration', true),
('Late Payment Fee', 'Fee for late payment', 25.00, 'late', false),
('Graduation Fee', 'Graduation ceremony fee', 150.00, 'other', false)
ON CONFLICT (name) DO NOTHING;

-- Insert sample scholarships
INSERT INTO public.scholarships (name, description, amount, type, criteria, max_recipients, application_deadline, status) VALUES
('Merit Scholarship', 'Scholarship for academic excellence', 2000.00, 'merit', 'GPA above 3.5', 50, '2024-05-01', 'active'),
('Need-Based Aid', 'Financial aid for students in need', 1500.00, 'need', 'Family income below 25,000,000 FCFA', 100, '2024-04-15', 'active'),
('Athletic Scholarship', 'Scholarship for student athletes', 3000.00, 'athletic', 'Active participation in university sports', 25, '2024-03-01', 'active'),
('STEM Excellence Award', 'Award for STEM students', 2500.00, 'academic', 'STEM major with GPA above 3.7', 30, '2024-04-30', 'active')
ON CONFLICT (name) DO NOTHING;

-- Note: User profiles, students, instructors, and staff will be created through the application
-- when admins register new users and assign appropriate roles and IDs
