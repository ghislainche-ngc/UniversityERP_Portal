import { createClient } from "@/lib/supabase/server"
import { getUser } from "@/lib/auth"
import { type NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const user = await getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Get all grades for assignments in courses taught by this instructor
    const { data: grades, error } = await supabase
      .from("grades")
      .select(`
        *,
        students (
          user_profiles (first_name, last_name),
          student_id
        ),
        assignments (
          *,
          courses (
            course_name,
            course_code,
            course_assignments!inner (instructor_id)
          )
        )
      `)
      .eq("assignments.courses.course_assignments.instructor_id", user.id)
      .order("graded_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: "Failed to fetch grades" }, { status: 500 })
    }

    return NextResponse.json({ grades })
  } catch (error) {
    console.error("Instructor grades fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()
    const body = await request.json()

    const { student_id, assignment_id, points_earned, feedback } = body

    // Verify instructor has permission to grade this assignment
    const { data: assignment, error: assignmentError } = await supabase
      .from("assignments")
      .select(`
        *,
        courses (
          course_assignments!inner (instructor_id)
        )
      `)
      .eq("id", assignment_id)
      .eq("courses.course_assignments.instructor_id", user.id)
      .single()

    if (assignmentError || !assignment) {
      return NextResponse.json({ error: "Assignment not found or unauthorized" }, { status: 403 })
    }

    // Insert or update grade
    const { data: grade, error } = await supabase
      .from("grades")
      .upsert({
        student_id,
        assignment_id,
        points_earned,
        feedback,
        graded_by: user.id,
        graded_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: "Failed to save grade" }, { status: 500 })
    }

    return NextResponse.json({ grade })
  } catch (error) {
    console.error("Grade save error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
