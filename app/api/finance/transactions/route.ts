import { createClient } from "@/lib/supabase/server"
import { getUser } from "@/lib/auth"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const user = await getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Check if user has finance access
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()

    if (!profile || !['admin', 'finance'].includes(profile.role)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get("studentId")
    const type = searchParams.get("type")
    const status = searchParams.get("status")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const limit = parseInt(searchParams.get("limit") || "50")

    let query = supabase
      .from("transactions")
      .select(`
        *,
        students (
          student_id,
          user_profiles (full_name, email)
        )
      `)

    if (studentId) {
      query = query.eq("student_id", studentId)
    }
    if (type) {
      query = query.eq("type", type)
    }
    if (status) {
      query = query.eq("status", status)
    }
    if (startDate) {
      query = query.gte("created_at", startDate)
    }
    if (endDate) {
      query = query.lte("created_at", endDate)
    }

    const { data: transactions, error } = await query
      .order("created_at", { ascending: false })
      .limit(limit)

    if (error) {
      return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 })
    }

    // Calculate summary statistics
    const summary = transactions.reduce(
      (acc, transaction) => {
        acc.total++
        acc.totalAmount += transaction.amount
        
        if (transaction.type === "payment") {
          acc.payments.count++
          acc.payments.amount += transaction.amount
        } else if (transaction.type === "fee") {
          acc.fees.count++
          acc.fees.amount += transaction.amount
        } else if (transaction.type === "refund") {
          acc.refunds.count++
          acc.refunds.amount += transaction.amount
        }
        
        if (transaction.status === "completed") {
          acc.completed++
        } else if (transaction.status === "pending") {
          acc.pending++
        } else if (transaction.status === "failed") {
          acc.failed++
        }
        
        return acc
      },
      {
        total: 0,
        totalAmount: 0,
        completed: 0,
        pending: 0,
        failed: 0,
        payments: { count: 0, amount: 0 },
        fees: { count: 0, amount: 0 },
        refunds: { count: 0, amount: 0 }
      }
    )

    return NextResponse.json({ transactions, summary })
  } catch (error) {
    console.error("Transactions fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Check if user has finance access
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()

    if (!profile || !['admin', 'finance'].includes(profile.role)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const body = await request.json()
    const { 
      studentId, 
      type, 
      amount, 
      description, 
      status = "pending",
      paymentMethod,
      referenceNumber,
      dueDate
    } = body

    if (!studentId || !type || !amount || !description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (!['payment', 'fee', 'refund', 'scholarship'].includes(type)) {
      return NextResponse.json({ error: "Invalid transaction type" }, { status: 400 })
    }

    if (!['pending', 'completed', 'failed', 'cancelled'].includes(status)) {
      return NextResponse.json({ error: "Invalid transaction status" }, { status: 400 })
    }

    // Generate transaction ID
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    // Create transaction
    const { data: transaction, error } = await supabase
      .from("transactions")
      .insert({
        transaction_id: transactionId,
        student_id: studentId,
        type,
        amount: parseFloat(amount),
        description,
        status,
        payment_method: paymentMethod,
        reference_number: referenceNumber,
        due_date: dueDate,
        created_by: user.id,
        created_at: new Date().toISOString()
      })
      .select(`
        *,
        students (
          student_id,
          user_profiles (full_name, email)
        )
      `)
      .single()

    if (error) {
      return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 })
    }

    return NextResponse.json({ 
      message: "Transaction created successfully", 
      transaction 
    })
  } catch (error) {
    console.error("Transaction creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Check if user has finance access
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()

    if (!profile || !['admin', 'finance'].includes(profile.role)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const body = await request.json()
    const { 
      id, 
      status, 
      paymentMethod, 
      referenceNumber, 
      notes,
      processedAt
    } = body

    if (!id) {
      return NextResponse.json({ error: "Transaction ID is required" }, { status: 400 })
    }

    const updateData: any = {
      updated_at: new Date().toISOString(),
      updated_by: user.id
    }

    if (status) updateData.status = status
    if (paymentMethod) updateData.payment_method = paymentMethod
    if (referenceNumber) updateData.reference_number = referenceNumber
    if (notes) updateData.notes = notes
    if (processedAt) updateData.processed_at = processedAt
    if (status === "completed" && !processedAt) {
      updateData.processed_at = new Date().toISOString()
    }

    // Update transaction
    const { data: transaction, error } = await supabase
      .from("transactions")
      .update(updateData)
      .eq("id", id)
      .select(`
        *,
        students (
          student_id,
          user_profiles (full_name, email)
        )
      `)
      .single()

    if (error) {
      return NextResponse.json({ error: "Failed to update transaction" }, { status: 500 })
    }

    return NextResponse.json({ 
      message: "Transaction updated successfully", 
      transaction 
    })
  } catch (error) {
    console.error("Transaction update error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}