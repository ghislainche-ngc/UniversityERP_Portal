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

    // Check if user has HR access
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()

    if (!profile || !['admin', 'hr'].includes(profile.role)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    // Mock HR dashboard data
    const responseData = {
      stats: {
        totalEmployees: 156,
        activeEmployees: 148,
        pendingApplications: 12,
        attendanceRate: 94.2,
        avgSalary: "2,500,000 FCFA",
        departmentCount: 8
      },
      recentActivities: [
        {
          id: 1,
          type: "hire",
          message: "New instructor hired in Computer Science",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          user: "Dr. Sarah Johnson"
        },
        {
          id: 2,
          type: "attendance",
          message: "Monthly attendance report generated",
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          user: "System"
        },
        {
          id: 3,
          type: "payroll",
          message: "Payroll processed for December 2024",
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          user: "HR Manager"
        }
      ],
      pendingApprovals: [
        {
          id: 1,
          type: "leave_request",
          message: "Leave request from John Doe",
          count: 5
        },
        {
          id: 2,
          type: "overtime",
          message: "Overtime approval pending",
          count: 3
        }
      ],
      lastUpdated: new Date().toISOString()
    }
    
    return NextResponse.json(responseData)
  } catch (error) {
    console.error('HR Dashboard API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch HR dashboard data', details: error?.message || 'Unknown error' },
      { status: 500 }
    )
  }
}