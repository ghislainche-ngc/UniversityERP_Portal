import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { searchParams } = new URL(request.url)
    const semester = searchParams.get('semester')
    const academicYear = searchParams.get('academic_year')
    const departmentId = searchParams.get('department_id')
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get instructor record
    const { data: instructor, error: instructorError } = await supabase
      .from('instructors')
      .select('id, employee_id, department_id')
      .eq('user_id', user.id)
      .single()

    if (instructorError) {
      return NextResponse.json(
        { error: 'Instructor record not found' },
        { status: 404 }
      )
    }

    // Build courses query
    let query = supabase
      .from('courses')
      .select(`
        id,
        name,
        code,
        description,
        credits,
        semester,
        academic_year,
        max_students,
        enrolled_students,
        status,
        schedule,
        location,
        created_at,
        departments (
          id,
          name,
          code
        ),
        enrollments (
          id,
          status,
          students (
            id,
            student_id,
            profiles (
              full_name,
              email
            )
          )
        )
      `)
      .eq('instructor_id', instructor.id)

    // Add filters
    if (semester) {
      query = query.eq('semester', semester)
    }
    if (academicYear) {
      query = query.eq('academic_year', academicYear)
    }
    if (departmentId) {
      query = query.eq('department_id', departmentId)
    }

    const { data: courses, error: coursesError } = await query
      .order('academic_year', { ascending: false })
      .order('semester', { ascending: false })
      .order('name', { ascending: true })

    if (coursesError) {
      return NextResponse.json(
        { error: 'Failed to fetch courses' },
        { status: 500 }
      )
    }

    // Get assignments count for each course
    const courseIds = courses?.map(c => c.id) || []
    let assignmentsData = []
    
    if (courseIds.length > 0) {
      const { data: assignments, error: assignmentsError } = await supabase
        .from('assignments')
        .select('id, course_id, status, due_date')
        .in('course_id', courseIds)

      if (!assignmentsError) {
        assignmentsData = assignments || []
      }
    }

    // Enhance courses with assignment statistics
    const enhancedCourses = courses?.map(course => {
      const courseAssignments = assignmentsData.filter(a => a.course_id === course.id)
      const activeStudents = course.enrollments?.filter(e => e.status === 'enrolled') || []
      
      return {
        ...course,
        statistics: {
          totalAssignments: courseAssignments.length,
          activeAssignments: courseAssignments.filter(a => a.status === 'active').length,
          overdueAssignments: courseAssignments.filter(a => 
            a.status === 'active' && new Date(a.due_date) < new Date()
          ).length,
          enrolledStudents: activeStudents.length,
          enrollmentRate: course.max_students > 0 
            ? ((activeStudents.length / course.max_students) * 100).toFixed(1)
            : '0.0'
        },
        students: activeStudents.map(e => e.students)
      }
    }) || []

    // Calculate overall statistics
    const overallStats = {
      totalCourses: enhancedCourses.length,
      activeCourses: enhancedCourses.filter(c => c.status === 'active').length,
      totalStudents: enhancedCourses.reduce((sum, c) => sum + (c.statistics?.enrolledStudents || 0), 0),
      totalAssignments: enhancedCourses.reduce((sum, c) => sum + (c.statistics?.totalAssignments || 0), 0),
      activeAssignments: enhancedCourses.reduce((sum, c) => sum + (c.statistics?.activeAssignments || 0), 0)
    }

    return NextResponse.json({
      courses: enhancedCourses,
      statistics: overallStats,
      instructor: {
        id: instructor.id,
        employee_id: instructor.employee_id,
        department_id: instructor.department_id
      }
    })
  } catch (error) {
    console.error('Error fetching instructor courses:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Create a new course
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const body = await request.json()
    const {
      name,
      code,
      description,
      credits,
      semester,
      academic_year,
      max_students,
      department_id,
      schedule,
      location,
      prerequisites
    } = body
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get instructor record
    const { data: instructor, error: instructorError } = await supabase
      .from('instructors')
      .select('id, department_id')
      .eq('user_id', user.id)
      .single()

    if (instructorError) {
      return NextResponse.json(
        { error: 'Instructor record not found' },
        { status: 404 }
      )
    }

    // Validate required fields
    if (!name || !code || !credits || !semester || !academic_year) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if course code already exists for the same semester/year
    const { data: existingCourse } = await supabase
      .from('courses')
      .select('id')
      .eq('code', code)
      .eq('semester', semester)
      .eq('academic_year', academic_year)
      .single()

    if (existingCourse) {
      return NextResponse.json(
        { error: 'Course code already exists for this semester' },
        { status: 400 }
      )
    }

    // Create the course
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .insert({
        name,
        code,
        description: description || null,
        credits,
        semester,
        academic_year,
        max_students: max_students || 50,
        enrolled_students: 0,
        instructor_id: instructor.id,
        department_id: department_id || instructor.department_id,
        schedule: schedule || null,
        location: location || null,
        prerequisites: prerequisites || null,
        status: 'active'
      })
      .select(`
        *,
        departments (
          name,
          code
        )
      `)
      .single()

    if (courseError) {
      return NextResponse.json(
        { error: 'Failed to create course' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Course created successfully',
      course
    })
  } catch (error) {
    console.error('Error creating course:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
