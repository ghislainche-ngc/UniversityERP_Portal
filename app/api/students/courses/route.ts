import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { searchParams } = new URL(request.url)
    const semester = searchParams.get('semester')
    const academicYear = searchParams.get('academic_year')
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get student record
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (studentError) {
      return NextResponse.json(
        { error: 'Student record not found' },
        { status: 404 }
      )
    }

    // Build query for enrollments
    let query = supabase
      .from('enrollments')
      .select(`
        *,
        courses (
          id,
          name,
          code,
          credits,
          description,
          semester,
          year_level,
          departments (
            name
          )
        ),
        instructors (
          id,
          title,
          office_location,
          office_hours,
          profiles (
            full_name,
            email,
            phone
          )
        ),
        course_assignments (
          class_schedule,
          classroom,
          max_students,
          enrolled_students
        )
      `)
      .eq('student_id', student.id)

    // Add filters if provided
    if (semester) {
      query = query.eq('semester', semester)
    }
    if (academicYear) {
      query = query.eq('academic_year', academicYear)
    }

    const { data: enrollments, error: enrollmentsError } = await query
      .order('created_at', { ascending: false })

    if (enrollmentsError) {
      return NextResponse.json(
        { error: 'Failed to fetch courses' },
        { status: 500 }
      )
    }

    // Get assignments for enrolled courses
    const courseIds = enrollments?.map(e => e.course_id) || []
    const { data: assignments, error: assignmentsError } = await supabase
      .from('assignments')
      .select(`
        id,
        course_id,
        title,
        description,
        type,
        total_points,
        due_date,
        is_published,
        submissions (
          id,
          grade,
          status,
          submitted_at
        )
      `)
      .in('course_id', courseIds)
      .eq('is_published', true)
      .order('due_date', { ascending: true })

    // Group assignments by course
    const assignmentsByCourse = assignments?.reduce((acc, assignment) => {
      if (!acc[assignment.course_id]) {
        acc[assignment.course_id] = []
      }
      acc[assignment.course_id].push(assignment)
      return acc
    }, {} as Record<string, any[]>) || {}

    // Enhance enrollments with assignments
    const enhancedEnrollments = enrollments?.map(enrollment => ({
      ...enrollment,
      assignments: assignmentsByCourse[enrollment.course_id] || []
    }))

    return NextResponse.json({
      enrollments: enhancedEnrollments || [],
      summary: {
        totalCourses: enrollments?.length || 0,
        totalCredits: enrollments?.reduce((sum, e) => sum + (e.courses?.credits || 0), 0) || 0,
        averageGrade: enrollments?.filter(e => e.grade_points)
          .reduce((sum, e, _, arr) => sum + e.grade_points / arr.length, 0) || 0
      }
    })
  } catch (error) {
    console.error('Error fetching student courses:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const body = await request.json()
    const { course_id, semester, academic_year } = body
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get student record
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, status')
      .eq('user_id', user.id)
      .single()

    if (studentError || student.status !== 'active') {
      return NextResponse.json(
        { error: 'Student record not found or inactive' },
        { status: 404 }
      )
    }

    // Check if already enrolled
    const { data: existingEnrollment } = await supabase
      .from('enrollments')
      .select('id')
      .eq('student_id', student.id)
      .eq('course_id', course_id)
      .eq('semester', semester)
      .eq('academic_year', academic_year)
      .single()

    if (existingEnrollment) {
      return NextResponse.json(
        { error: 'Already enrolled in this course' },
        { status: 400 }
      )
    }

    // Get course assignment details
    const { data: courseAssignment, error: assignmentError } = await supabase
      .from('course_assignments')
      .select('instructor_id, max_students, enrolled_students')
      .eq('course_id', course_id)
      .eq('semester', semester)
      .eq('academic_year', academic_year)
      .single()

    if (assignmentError) {
      return NextResponse.json(
        { error: 'Course assignment not found' },
        { status: 404 }
      )
    }

    // Check if course is full
    if (courseAssignment.enrolled_students >= courseAssignment.max_students) {
      return NextResponse.json(
        { error: 'Course is full' },
        { status: 400 }
      )
    }

    // Create enrollment
    const { data: enrollment, error: enrollmentError } = await supabase
      .from('enrollments')
      .insert({
        student_id: student.id,
        course_id,
        instructor_id: courseAssignment.instructor_id,
        semester,
        academic_year,
        status: 'enrolled'
      })
      .select()
      .single()

    if (enrollmentError) {
      return NextResponse.json(
        { error: 'Failed to enroll in course' },
        { status: 500 }
      )
    }

    // Update enrolled students count
    await supabase
      .from('course_assignments')
      .update({
        enrolled_students: courseAssignment.enrolled_students + 1
      })
      .eq('course_id', course_id)
      .eq('semester', semester)
      .eq('academic_year', academic_year)

    return NextResponse.json({
      message: 'Successfully enrolled in course',
      enrollment
    })
  } catch (error) {
    console.error('Error enrolling in course:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
