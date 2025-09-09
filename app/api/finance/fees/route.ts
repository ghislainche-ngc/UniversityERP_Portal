import { createClient } from "@/lib/supabase/server"
import { requireRole } from "@/lib/auth"
import { type NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    await requireRole(["finance", "admin"])
    const supabase = await createClient()

    const { data: fees, error } = await supabase
      .from("student_fees")
      .select(`
        *,
        students (
          user_profiles (first_name, last_name),
          student_id
        ),
        fee_types (name, description, type),
        payments (*)
      `)
      .order("due_date", { ascending: true })

    if (error) {
      return NextResponse.json({ error: "Failed to fetch fees" }, { status: 500 })
    }

    return NextResponse.json({ fees })
  } catch (error) {
    console.error("Finance fees fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole(["finance", "admin"])
    const supabase = await createClient()
    const body = await request.json()

    const { student_id, fee_type_id, amount, due_date, semester, year } = body

    const { data: fee, error } = await supabase
      .from("student_fees")
      .insert({
        student_id,
        fee_type_id,
        amount,
        due_date,
        semester,
        year,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: "Failed to create fee" }, { status: 500 })
    }

    return NextResponse.json({ fee })
  } catch (error) {
    console.error("Fee creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
