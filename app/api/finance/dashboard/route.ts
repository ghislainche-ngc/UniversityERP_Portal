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

    // Check if user has finance access
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()

    if (!profile || !['admin', 'finance'].includes(profile.role)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    // Mock finance dashboard data
    const responseData = {
      fees: [
        { id: 1, type: "tuition", amount: 500000, currency: "FCFA", status: "active" },
        { id: 2, type: "registration", amount: 25000, currency: "FCFA", status: "active" }
      ],
      payments: [
        { id: 1, student_id: "STU001", amount: 500000, status: "completed", date: "2024-01-15" },
        { id: 2, student_id: "STU002", amount: 250000, status: "pending", date: "2024-01-16" }
      ],
      scholarships: [
        { id: 1, name: "Merit Scholarship", amount: 200000, recipients: 15 },
        { id: 2, name: "Need-based Aid", amount: 150000, recipients: 25 }
      ],
      budgets: [
        { department: "Computer Science", allocated: 2000000, spent: 1500000, remaining: 500000 },
        { department: "Engineering", allocated: 2500000, spent: 1800000, remaining: 700000 }
      ],
      reports: [
        { id: 1, type: "monthly", title: "December 2024 Financial Report", generated: "2024-12-31" },
        { id: 2, type: "quarterly", title: "Q4 2024 Budget Analysis", generated: "2024-12-30" }
      ]
    }
    
    return NextResponse.json(responseData)
  } catch (error) {
    console.error('Finance Dashboard API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch finance dashboard data', details: error?.message || 'Unknown error' },
      { status: 500 }
    )
  }
}