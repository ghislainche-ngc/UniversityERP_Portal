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

    // First get the course IDs the student is enrolled in
    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("course_id")
      .eq("student_id", user.id)
      .eq("status", "enrolled")

    if (!enrollments || enrollments.length === 0) {
      return NextResponse.json({ assignments: [] })
    }

    const courseIds = enrollments.map(e => e.course_id)

    // Get assignments for courses the student is enrolled in
    const { data: assignments, error } = await supabase
      .from("assignments")
      .select(`
        *,
        courses (
          course_code,
          course_name,
          departments (name)
        ),
        grades (
          points_earned,
          feedback,
          graded_at
        )
      `)
      .in("course_id", courseIds)
      .order("due_date", { ascending: true })

    if (error) {
      return NextResponse.json({ error: "Failed to fetch assignments" }, { status: 500 })
    }

    return NextResponse.json({ assignments })
  } catch (error) {
    console.error("Assignments fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}