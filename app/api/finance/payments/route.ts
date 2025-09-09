import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('student_id')
    const feeId = searchParams.get('fee_id')
    const status = searchParams.get('status')
    const startDate = searchParams.get('start_date')
    const endDate = searchParams.get('end_date')
    const paymentMethod = searchParams.get('payment_method')
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check user permissions
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    let targetStudentId = studentId
    
    if (!['admin', 'finance', 'staff'].includes(profile?.role)) {
      // Regular users can only view their own payments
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
    }

    // Build payments query
    let query = supabase
      .from('payments')
      .select(`
        id,
        amount,
        currency,
        payment_date,
        payment_method,
        transaction_id,
        reference_number,
        status,
        notes,
        created_at,
        updated_at,
        student_fees (
          id,
          fee_type,
          amount,
          due_date,
          semester,
          academic_year,
          students (
            id,
            student_id,
            profiles (
              full_name,
              email
            )
          )
        ),
        processed_by:profiles!payments_processed_by_fkey (
          full_name
        )
      `)

    // Add filters
    if (targetStudentId) {
      query = query.eq('student_fees.student_id', targetStudentId)
    }
    if (feeId) {
      query = query.eq('fee_id', feeId)
    }
    if (status) {
      query = query.eq('status', status)
    }
    if (paymentMethod) {
      query = query.eq('payment_method', paymentMethod)
    }
    if (startDate) {
      query = query.gte('payment_date', startDate)
    }
    if (endDate) {
      query = query.lte('payment_date', endDate)
    }

    const { data: payments, error: paymentsError } = await query
      .order('payment_date', { ascending: false })
      .order('created_at', { ascending: false })

    if (paymentsError) {
      return NextResponse.json(
        { error: 'Failed to fetch payments' },
        { status: 500 }
      )
    }

    // Calculate payment statistics
    const paymentStats = payments?.reduce((acc, payment) => {
      acc.totalPayments++
      acc.totalAmount += payment.amount

      // Group by status
      acc.byStatus[payment.status] = (acc.byStatus[payment.status] || 0) + 1
      
      // Group by payment method
      acc.byMethod[payment.payment_method] = (acc.byMethod[payment.payment_method] || 0) + 1
      
      // Group by currency
      if (!acc.byCurrency[payment.currency]) {
        acc.byCurrency[payment.currency] = {
          count: 0,
          totalAmount: 0
        }
      }
      acc.byCurrency[payment.currency].count++
      acc.byCurrency[payment.currency].totalAmount += payment.amount

      // Monthly trends
      const month = new Date(payment.payment_date).toISOString().substring(0, 7)
      if (!acc.monthlyTrends[month]) {
        acc.monthlyTrends[month] = {
          month,
          count: 0,
          totalAmount: 0
        }
      }
      acc.monthlyTrends[month].count++
      acc.monthlyTrends[month].totalAmount += payment.amount

      return acc
    }, {
      totalPayments: 0,
      totalAmount: 0,
      byStatus: {} as Record<string, number>,
      byMethod: {} as Record<string, number>,
      byCurrency: {} as Record<string, any>,
      monthlyTrends: {} as Record<string, any>
    }) || {
      totalPayments: 0,
      totalAmount: 0,
      byStatus: {},
      byMethod: {},
      byCurrency: {},
      monthlyTrends: {}
    }

    // Convert monthly trends to array and sort
    paymentStats.monthlyTrends = Object.values(paymentStats.monthlyTrends)
      .sort((a: any, b: any) => a.month.localeCompare(b.month))

    return NextResponse.json({
      payments: payments || [],
      statistics: paymentStats
    })
  } catch (error) {
    console.error('Error fetching payments:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Process a new payment
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const body = await request.json()
    const {
      fee_id,
      amount,
      currency = 'FCFA',
      payment_method,
      transaction_id,
      reference_number,
      notes
    } = body
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Validate required fields
    if (!fee_id || !amount || !payment_method) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Verify fee exists and get details
    const { data: fee, error: feeError } = await supabase
      .from('student_fees')
      .select(`
        id,
        student_id,
        amount,
        currency,
        status,
        students (
          user_id
        )
      `)
      .eq('id', fee_id)
      .single()

    if (feeError || !fee) {
      return NextResponse.json(
        { error: 'Fee not found' },
        { status: 404 }
      )
    }

    // Check permissions - students can only pay their own fees
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!['admin', 'finance', 'staff'].includes(profile?.role)) {
      if (fee.students.user_id !== user.id) {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        )
      }
    }

    // Check if fee is already fully paid
    const { data: existingPayments } = await supabase
      .from('payments')
      .select('amount')
      .eq('fee_id', fee_id)
      .eq('status', 'completed')

    const totalPaid = existingPayments?.reduce((sum, p) => sum + p.amount, 0) || 0
    const remainingBalance = fee.amount - totalPaid

    if (remainingBalance <= 0) {
      return NextResponse.json(
        { error: 'Fee is already fully paid' },
        { status: 400 }
      )
    }

    if (amount > remainingBalance) {
      return NextResponse.json(
        { error: `Payment amount exceeds remaining balance of ${remainingBalance} ${currency}` },
        { status: 400 }
      )
    }

    // Create the payment record
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .insert({
        fee_id,
        amount,
        currency,
        payment_date: new Date().toISOString(),
        payment_method,
        transaction_id: transaction_id || null,
        reference_number: reference_number || `PAY-${Date.now()}`,
        status: 'completed', // In real implementation, this might be 'pending' initially
        notes: notes || null,
        processed_by: user.id
      })
      .select(`
        *,
        student_fees (
          id,
          fee_type,
          amount,
          students (
            student_id,
            profiles (
              full_name
            )
          )
        )
      `)
      .single()

    if (paymentError) {
      return NextResponse.json(
        { error: 'Failed to process payment' },
        { status: 500 }
      )
    }

    // Update fee status if fully paid
    const newTotalPaid = totalPaid + amount
    if (newTotalPaid >= fee.amount) {
      await supabase
        .from('student_fees')
        .update({ status: 'paid' })
        .eq('id', fee_id)
    }

    return NextResponse.json({
      message: 'Payment processed successfully',
      payment,
      remainingBalance: fee.amount - newTotalPaid
    })
  } catch (error) {
    console.error('Error processing payment:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Update payment status (for admin/finance staff)
export async function PUT(request: NextRequest) {
  try {
    const supabase = createClient()
    const body = await request.json()
    const { payment_id, status, notes } = body
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Verify user has permission to update payments
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile || !['admin', 'finance'].includes(profile.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    // Validate required fields
    if (!payment_id || !status) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Update the payment
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .update({
        status,
        notes: notes || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', payment_id)
      .select(`
        *,
        student_fees (
          id,
          amount,
          status
        )
      `)
      .single()

    if (paymentError) {
      return NextResponse.json(
        { error: 'Failed to update payment' },
        { status: 500 }
      )
    }

    // If payment is completed, check if fee should be marked as paid
    if (status === 'completed') {
      const { data: allPayments } = await supabase
        .from('payments')
        .select('amount')
        .eq('fee_id', payment.student_fees.id)
        .eq('status', 'completed')

      const totalPaid = allPayments?.reduce((sum, p) => sum + p.amount, 0) || 0
      
      if (totalPaid >= payment.student_fees.amount) {
        await supabase
          .from('student_fees')
          .update({ status: 'paid' })
          .eq('id', payment.student_fees.id)
      }
    }

    return NextResponse.json({
      message: 'Payment updated successfully',
      payment
    })
  } catch (error) {
    console.error('Error updating payment:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}