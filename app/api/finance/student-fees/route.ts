import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('student_id')
    const semester = searchParams.get('semester')
    const academicYear = searchParams.get('academic_year')
    const status = searchParams.get('status')
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if user is student or has finance access
    let targetStudentId = studentId
    
    if (!studentId) {
      // If no student_id provided, get current user's student record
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
      targetStudentId = student.id
    } else {
      // Verify user has permission to view other student's fees
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (!profile || !['admin', 'finance', 'staff'].includes(profile.role)) {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        )
      }
    }

    // Build fees query
    let query = supabase
      .from('student_fees')
      .select(`
        id,
        fee_type,
        amount,
        currency,
        due_date,
        status,
        semester,
        academic_year,
        description,
        created_at,
        updated_at,
        students (
          id,
          student_id,
          profiles (
            full_name,
            email
          ),
          programs (
            name,
            code
          )
        ),
        payments (
          id,
          amount,
          payment_date,
          payment_method,
          transaction_id,
          status,
          currency
        )
      `)
      .eq('student_id', targetStudentId)

    // Add filters
    if (semester) {
      query = query.eq('semester', semester)
    }
    if (academicYear) {
      query = query.eq('academic_year', academicYear)
    }
    if (status) {
      query = query.eq('status', status)
    }

    const { data: fees, error: feesError } = await query
      .order('due_date', { ascending: true })
      .order('created_at', { ascending: false })

    if (feesError) {
      return NextResponse.json(
        { error: 'Failed to fetch student fees' },
        { status: 500 }
      )
    }

    // Calculate fee statistics
    const feeStats = fees?.reduce((acc, fee) => {
      const totalPaid = fee.payments?.reduce((sum, payment) => {
        return payment.status === 'completed' ? sum + payment.amount : sum
      }, 0) || 0

      const balance = fee.amount - totalPaid
      const isOverdue = new Date(fee.due_date) < new Date() && balance > 0

      acc.totalFees += fee.amount
      acc.totalPaid += totalPaid
      acc.totalBalance += balance
      
      if (balance > 0) {
        acc.unpaidFees++
        if (isOverdue) {
          acc.overdueFees++
          acc.overdueAmount += balance
        }
      } else {
        acc.paidFees++
      }

      // Group by fee type
      if (!acc.byFeeType[fee.fee_type]) {
        acc.byFeeType[fee.fee_type] = {
          count: 0,
          totalAmount: 0,
          paidAmount: 0,
          balance: 0
        }
      }
      acc.byFeeType[fee.fee_type].count++
      acc.byFeeType[fee.fee_type].totalAmount += fee.amount
      acc.byFeeType[fee.fee_type].paidAmount += totalPaid
      acc.byFeeType[fee.fee_type].balance += balance

      return acc
    }, {
      totalFees: 0,
      totalPaid: 0,
      totalBalance: 0,
      paidFees: 0,
      unpaidFees: 0,
      overdueFees: 0,
      overdueAmount: 0,
      byFeeType: {} as Record<string, any>
    }) || {
      totalFees: 0,
      totalPaid: 0,
      totalBalance: 0,
      paidFees: 0,
      unpaidFees: 0,
      overdueFees: 0,
      overdueAmount: 0,
      byFeeType: {}
    }

    // Enhance fees with calculated balances
    const enhancedFees = fees?.map(fee => {
      const totalPaid = fee.payments?.reduce((sum, payment) => {
        return payment.status === 'completed' ? sum + payment.amount : sum
      }, 0) || 0

      const balance = fee.amount - totalPaid
      const isOverdue = new Date(fee.due_date) < new Date() && balance > 0

      return {
        ...fee,
        totalPaid,
        balance,
        isOverdue,
        paymentStatus: balance <= 0 ? 'paid' : isOverdue ? 'overdue' : 'pending'
      }
    }) || []

    return NextResponse.json({
      fees: enhancedFees,
      statistics: feeStats,
      student: fees?.[0]?.students || null
    })
  } catch (error) {
    console.error('Error fetching student fees:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Create a new fee for a student
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const body = await request.json()
    const {
      student_id,
      fee_type,
      amount,
      currency = 'FCFA',
      due_date,
      semester,
      academic_year,
      description
    } = body
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Verify user has permission to create fees
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile || !['admin', 'finance', 'staff'].includes(profile.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    // Validate required fields
    if (!student_id || !fee_type || !amount || !due_date) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Verify student exists
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, student_id')
      .eq('id', student_id)
      .single()

    if (studentError || !student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }

    // Create the fee
    const { data: fee, error: feeError } = await supabase
      .from('student_fees')
      .insert({
        student_id,
        fee_type,
        amount,
        currency,
        due_date,
        semester: semester || null,
        academic_year: academic_year || null,
        description: description || null,
        status: 'pending',
        created_by: user.id
      })
      .select(`
        *,
        students (
          student_id,
          profiles (
            full_name
          )
        )
      `)
      .single()

    if (feeError) {
      return NextResponse.json(
        { error: 'Failed to create fee' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Fee created successfully',
      fee
    })
  } catch (error) {
    console.error('Error creating student fee:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}