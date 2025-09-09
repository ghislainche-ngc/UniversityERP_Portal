import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      )
    }

    // Check if user is a student
    if (profile.role !== 'student') {
      return NextResponse.json(
        { error: 'Access denied. Student role required.' },
        { status: 403 }
      )
    }

    // Get student details
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select(`
        *,
        programs (
          id,
          name,
          code,
          degree_type,
          duration_years,
          departments (
            id,
            name,
            code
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

    // Get current enrollments
    const { data: enrollments, error: enrollmentsError } = await supabase
      .from('enrollments')
      .select(`
        *,
        courses (
          id,
          name,
          code,
          credits
        ),
        instructors (
          id,
          user_id,
          profiles (
            full_name
          )
        )
      `)
      .eq('student_id', student.id)
      .eq('status', 'enrolled')

    // Get recent grades
    const { data: recentGrades, error: gradesError } = await supabase
      .from('enrollments')
      .select(`
        grade,
        grade_points,
        courses (
          name,
          code,
          credits
        )
      `)
      .eq('student_id', student.id)
      .not('grade', 'is', null)
      .order('updated_at', { ascending: false })
      .limit(5)

    // Get attendance summary
    const { data: attendanceStats, error: attendanceError } = await supabase
      .rpc('get_student_attendance_summary', {
        student_uuid: student.id
      })

    // Get financial summary
    const { data: financialSummary, error: financialError } = await supabase
      .from('student_fees')
      .select(`
        *,
        fee_types (
          name,
          category
        ),
        payments (
          amount_fcfa,
          payment_date,
          status
        )
      `)
      .eq('student_id', student.id)
      .eq('status', 'pending')

    const response = {
      profile,
      student,
      enrollments: enrollments || [],
      recentGrades: recentGrades || [],
      attendanceStats: attendanceStats || { total_classes: 0, attended: 0, percentage: 0 },
      financialSummary: financialSummary || []
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Error fetching student profile:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = createClient()
    const body = await request.json()
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Update profile
    const { data: updatedProfile, error: updateError } = await supabase
      .from('profiles')
      .update({
        full_name: body.full_name,
        phone: body.phone,
        address: body.address,
        date_of_birth: body.date_of_birth,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)
      .select()
      .single()

    if (updateError) {
      return NextResponse.json(
        { error: 'Failed to update profile' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      message: 'Profile updated successfully',
      profile: updatedProfile
    })
  } catch (error) {
    console.error('Error updating student profile:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}