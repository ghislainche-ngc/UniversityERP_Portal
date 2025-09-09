import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { searchParams } = new URL(request.url)
    const semester = searchParams.get('semester')
    const academicYear = searchParams.get('academic_year')
    const courseId = searchParams.get('course_id')
    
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
      .select('id, gpa, total_credits')
      .eq('user_id', user.id)
      .single()

    if (studentError) {
      return NextResponse.json(
        { error: 'Student record not found' },
        { status: 404 }
      )
    }

    // Build query for grades
    let query = supabase
      .from('enrollments')
      .select(`
        id,
        grade,
        grade_points,
        attendance_percentage,
        semester,
        academic_year,
        status,
        courses (
          id,
          name,
          code,
          credits,
          departments (
            name
          )
        ),
        instructors (
          profiles (
            full_name
          )
        )
      `)
      .eq('student_id', student.id)
      .not('grade', 'is', null)

    // Add filters if provided
    if (semester) {
      query = query.eq('semester', semester)
    }
    if (academicYear) {
      query = query.eq('academic_year', academicYear)
    }
    if (courseId) {
      query = query.eq('course_id', courseId)
    }

    const { data: grades, error: gradesError } = await query
      .order('academic_year', { ascending: false })
      .order('semester', { ascending: false })

    if (gradesError) {
      return NextResponse.json(
        { error: 'Failed to fetch grades' },
        { status: 500 }
      )
    }

    // Get assignment grades for detailed view
    const courseIds = grades?.map(g => g.courses.id) || []
    if (courseIds.length > 0) {
      const { data: assignmentIds } = await supabase
        .from('assignments')
        .select('id')
        .in('course_id', courseIds)
      
      const { data: assignmentGrades, error: assignmentError } = await supabase
        .from('submissions')
        .select(`
          id,
          grade,
          submitted_at,
          graded_at,
          feedback,
          status,
          assignments (
            id,
            title,
            type,
            total_points,
            due_date,
            course_id
          )
        `)
        .in('assignment_id', assignmentIds?.map(a => a.id) || [])
        .eq('student_id', student.id)
        .not('grade', 'is', null)
        .order('graded_at', { ascending: false })

      // Group assignment grades by course
      const assignmentsByCourse = assignmentGrades?.reduce((acc, submission) => {
        const courseId = submission.assignments.course_id
        if (!acc[courseId]) {
          acc[courseId] = []
        }
        acc[courseId].push(submission)
        return acc
      }, {} as Record<string, any[]>) || {}

      // Enhance grades with assignment details
      grades?.forEach(grade => {
        grade.assignmentGrades = assignmentsByCourse[grade.courses.id] || []
      })
    }

    // Calculate semester GPAs
    const semesterGPAs = grades?.reduce((acc, grade) => {
      const key = `${grade.academic_year}-${grade.semester}`
      if (!acc[key]) {
        acc[key] = {
          totalPoints: 0,
          totalCredits: 0,
          courses: []
        }
      }
      if (grade.grade_points && grade.courses.credits) {
        acc[key].totalPoints += grade.grade_points * grade.courses.credits
        acc[key].totalCredits += grade.courses.credits
        acc[key].courses.push(grade)
      }
      return acc
    }, {} as Record<string, any>) || {}

    // Calculate GPA for each semester
    Object.keys(semesterGPAs).forEach(key => {
      const semester = semesterGPAs[key]
      semester.gpa = semester.totalCredits > 0 
        ? (semester.totalPoints / semester.totalCredits).toFixed(2)
        : '0.00'
    })

    // Calculate grade distribution
    const gradeDistribution = grades?.reduce((acc, grade) => {
      if (grade.grade) {
        acc[grade.grade] = (acc[grade.grade] || 0) + 1
      }
      return acc
    }, {} as Record<string, number>) || {}

    return NextResponse.json({
      grades: grades || [],
      summary: {
        overallGPA: student.gpa || 0,
        totalCredits: student.total_credits || 0,
        semesterGPAs,
        gradeDistribution,
        totalCourses: grades?.length || 0
      }
    })
  } catch (error) {
    console.error('Error fetching student grades:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Get transcript data
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const body = await request.json()
    const { format = 'json' } = body
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get complete student information
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select(`
        *,
        profiles (
          full_name,
          email,
          phone,
          address,
          date_of_birth
        ),
        programs (
          name,
          code,
          degree_type,
          departments (
            name
          )
        )
      `)
      .eq('user_id', user.id)
      .single()

    if (studentError) {
      return NextResponse.json(
        { error: 'Student record not found' },
        { status: 404 }
      )
    }

    // Get all completed courses with grades
    const { data: transcript, error: transcriptError } = await supabase
      .from('enrollments')
      .select(`
        grade,
        grade_points,
        semester,
        academic_year,
        status,
        courses (
          name,
          code,
          credits,
          departments (
            name
          )
        )
      `)
      .eq('student_id', student.id)
      .in('status', ['completed', 'enrolled'])
      .order('academic_year', { ascending: true })
      .order('semester', { ascending: true })

    if (transcriptError) {
      return NextResponse.json(
        { error: 'Failed to fetch transcript' },
        { status: 500 }
      )
    }

    // Group by academic year and semester
    const groupedTranscript = transcript?.reduce((acc, record) => {
      const year = record.academic_year
      const semester = record.semester
      
      if (!acc[year]) {
        acc[year] = {}
      }
      if (!acc[year][semester]) {
        acc[year][semester] = {
          courses: [],
          totalCredits: 0,
          totalGradePoints: 0,
          semesterGPA: 0
        }
      }
      
      acc[year][semester].courses.push(record)
      if (record.grade_points && record.courses.credits) {
        acc[year][semester].totalCredits += record.courses.credits
        acc[year][semester].totalGradePoints += record.grade_points * record.courses.credits
      }
      
      return acc
    }, {} as Record<string, any>) || {}

    // Calculate semester GPAs
    Object.keys(groupedTranscript).forEach(year => {
      Object.keys(groupedTranscript[year]).forEach(semester => {
        const semesterData = groupedTranscript[year][semester]
        semesterData.semesterGPA = semesterData.totalCredits > 0
          ? (semesterData.totalGradePoints / semesterData.totalCredits).toFixed(2)
          : '0.00'
      })
    })

    const transcriptData = {
      student: {
        ...student,
        generated_at: new Date().toISOString(),
        transcript_id: `TR-${student.student_id}-${Date.now()}`
      },
      academic_record: groupedTranscript,
      summary: {
        overall_gpa: student.gpa,
        total_credits: student.total_credits,
        program_status: student.status,
        enrollment_date: student.enrollment_date,
        expected_graduation: student.graduation_date
      }
    }

    return NextResponse.json({
      message: 'Transcript generated successfully',
      transcript: transcriptData
    })
  } catch (error) {
    console.error('Error generating transcript:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
