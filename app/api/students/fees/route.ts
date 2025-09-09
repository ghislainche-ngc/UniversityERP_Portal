import { createClient } from "@/lib/supabase/server"
import { getUser } from "@/lib/auth"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const user = await getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Get fees for the student
    const { data: fees, error } = await supabase
      .from("student_fees")
      .select(`
        *,
        fee_types (name, description, type),
        payments (*)
      `)
      .eq("student_id", user.id)
      .order("due_date", { ascending: true })

    if (error) {
      return NextResponse.json({ error: "Failed to fetch fees" }, { status: 500 })
    }

    return NextResponse.json({ fees })
  } catch (error) {
    console.error("Fees fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
