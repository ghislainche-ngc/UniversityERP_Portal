import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get('course_id')
    const semester = searchParams.get('semester')
    const academicYear = searchParams.get('academic_year')
    const startDate = searchParams.get('start_date')
    const endDate = searchParams.get('end_date')
    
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

    // Build attendance query
    let query = supabase
      .from('attendance')
      .select(`
        id,
        date,
        status,
        check_in_time,
        check_out_time,
        notes,
        created_at,
        courses (
          id,
          name,
          code,
          credits,
          departments (
            name
          )
        ),
        class_sessions (
          id,
          session_date,
          start_time,
          end_time,
          session_type,
          topic
        )
      `)
      .eq('student_id', student.id)

    // Add filters
    if (courseId) {
      query = query.eq('course_id', courseId)
    }
    if (startDate) {
      query = query.gte('date', startDate)
    }
    if (endDate) {
      query = query.lte('date', endDate)
    }

    const { data: attendance, error: attendanceError } = await query
      .order('date', { ascending: false })
      .order('check_in_time', { ascending: false })

    if (attendanceError) {
      return NextResponse.json(
        { error: 'Failed to fetch attendance records' },
        { status: 500 }
      )
    }

    // Get enrollment data for attendance percentage calculation
    let enrollmentQuery = supabase
      .from('enrollments')
      .select(`
        id,
        attendance_percentage,
        semester,
        academic_year,
        courses (
          id,
          name,
          code,
          credits
        )
      `)
      .eq('student_id', student.id)

    if (semester) {
      enrollmentQuery = enrollmentQuery.eq('semester', semester)
    }
    if (academicYear) {
      enrollmentQuery = enrollmentQuery.eq('academic_year', academicYear)
    }
    if (courseId) {
      enrollmentQuery = enrollmentQuery.eq('course_id', courseId)
    }

    const { data: enrollments, error: enrollmentError } = await enrollmentQuery

    if (enrollmentError) {
      console.error('Error fetching enrollments:', enrollmentError)
    }

    // Calculate attendance statistics
    const attendanceStats = attendance?.reduce((acc, record) => {
      const courseId = record.courses.id
      if (!acc[courseId]) {
        acc[courseId] = {
          courseName: record.courses.name,
          courseCode: record.courses.code,
          totalSessions: 0,
          presentSessions: 0,
          lateSessions: 0,
          absentSessions: 0,
          excusedSessions: 0,
          attendancePercentage: 0
        }
      }
      
      acc[courseId].totalSessions++
      
      switch (record.status) {
        case 'present':
          acc[courseId].presentSessions++
          break
        case 'late':
          acc[courseId].lateSessions++
          acc[courseId].presentSessions++ // Late is still considered present
          break
        case 'absent':
          acc[courseId].absentSessions++
          break
        case 'excused':
          acc[courseId].excusedSessions++
          break
      }
      
      // Calculate percentage (present + late sessions / total sessions)
      acc[courseId].attendancePercentage = acc[courseId].totalSessions > 0
        ? ((acc[courseId].presentSessions / acc[courseId].totalSessions) * 100).toFixed(1)
        : '0.0'
      
      return acc
    }, {} as Record<string, any>) || {}

    // Overall attendance statistics
    const overallStats = {
      totalSessions: attendance?.length || 0,
      presentSessions: attendance?.filter(a => ['present', 'late'].includes(a.status)).length || 0,
      absentSessions: attendance?.filter(a => a.status === 'absent').length || 0,
      excusedSessions: attendance?.filter(a => a.status === 'excused').length || 0,
      lateSessions: attendance?.filter(a => a.status === 'late').length || 0,
      overallPercentage: 0
    }

    if (overallStats.totalSessions > 0) {
      overallStats.overallPercentage = parseFloat(
        ((overallStats.presentSessions / overallStats.totalSessions) * 100).toFixed(1)
      )
    }

    // Group attendance by month for trends
    const monthlyTrends = attendance?.reduce((acc, record) => {
      const month = new Date(record.date).toISOString().substring(0, 7) // YYYY-MM
      if (!acc[month]) {
        acc[month] = {
          month,
          totalSessions: 0,
          presentSessions: 0,
          attendanceRate: 0
        }
      }
      
      acc[month].totalSessions++
      if (['present', 'late'].includes(record.status)) {
        acc[month].presentSessions++
      }
      
      acc[month].attendanceRate = acc[month].totalSessions > 0
        ? parseFloat(((acc[month].presentSessions / acc[month].totalSessions) * 100).toFixed(1))
        : 0
      
      return acc
    }, {} as Record<string, any>) || {}

    return NextResponse.json({
      attendance: attendance || [],
      statistics: {
        overall: overallStats,
        byCourse: attendanceStats,
        monthlyTrends: Object.values(monthlyTrends).sort((a: any, b: any) => a.month.localeCompare(b.month))
      },
      enrollments: enrollments || []
    })
  } catch (error) {
    console.error('Error fetching attendance:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Mark attendance (for self check-in if enabled)
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const body = await request.json()
    const { course_id, session_id, check_in_code, location } = body
    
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

    // Verify enrollment in the course
    const { data: enrollment, error: enrollmentError } = await supabase
      .from('enrollments')
      .select('id, status')
      .eq('student_id', student.id)
      .eq('course_id', course_id)
      .eq('status', 'enrolled')
      .single()

    if (enrollmentError || !enrollment) {
      return NextResponse.json(
        { error: 'Not enrolled in this course' },
        { status: 403 }
      )
    }

    // Check if attendance already exists for today
    const today = new Date().toISOString().split('T')[0]
    const { data: existingAttendance } = await supabase
      .from('attendance')
      .select('id')
      .eq('student_id', student.id)
      .eq('course_id', course_id)
      .eq('date', today)
      .single()

    if (existingAttendance) {
      return NextResponse.json(
        { error: 'Attendance already marked for today' },
        { status: 400 }
      )
    }

    // Create attendance record
    const { data: attendance, error: attendanceInsertError } = await supabase
      .from('attendance')
      .insert({
        student_id: student.id,
        course_id: course_id,
        class_session_id: session_id || null,
        date: today,
        status: 'present',
        check_in_time: new Date().toISOString(),
        location: location || null,
        notes: 'Self check-in'
      })
      .select()
      .single()

    if (attendanceInsertError) {
      return NextResponse.json(
        { error: 'Failed to mark attendance' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Attendance marked successfully',
      attendance: attendance
    })
  } catch (error) {
    console.error('Error marking attendance:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}