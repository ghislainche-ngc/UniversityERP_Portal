import { createClient } from "@/lib/supabase/server"
import { getUser } from "@/lib/auth"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const user = await getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get("courseId")
    const date = searchParams.get("date")

    const supabase = await createClient()

    // Verify instructor has access to the course
    const { data: courseAssignment } = await supabase
      .from("course_assignments")
      .select("*")
      .eq("instructor_id", user.id)
      .eq("course_id", courseId)
      .single()

    if (!courseAssignment) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    let query = supabase
      .from("attendance")
      .select(`
        *,
        students (
          student_id,
          user_profiles (full_name)
        ),
        courses (
          course_code,
          course_name
        )
      `)
      .eq("course_id", courseId)

    if (date) {
      query = query.eq("date", date)
    }

    const { data: attendance, error } = await query.order("date", { ascending: false })

    if (error) {
      return NextResponse.json({ error: "Failed to fetch attendance" }, { status: 500 })
    }

    return NextResponse.json({ attendance })
  } catch (error) {
    console.error("Attendance fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { courseId, date, attendanceRecords } = body

    if (!courseId || !date || !attendanceRecords || !Array.isArray(attendanceRecords)) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = await createClient()

    // Verify instructor has access to the course
    const { data: courseAssignment } = await supabase
      .from("course_assignments")
      .select("*")
      .eq("instructor_id", user.id)
      .eq("course_id", courseId)
      .single()

    if (!courseAssignment) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    // Prepare attendance records for upsert
    const records = attendanceRecords.map(record => ({
      course_id: courseId,
      student_id: record.studentId,
      date: date,
      status: record.status,
      notes: record.notes || null,
      recorded_by: user.id,
      recorded_at: new Date().toISOString()
    }))

    // Upsert attendance records
    const { data, error } = await supabase
      .from("attendance")
      .upsert(records, {
        onConflict: "course_id,student_id,date"
      })
      .select()

    if (error) {
      return NextResponse.json({ error: "Failed to record attendance" }, { status: 500 })
    }

    return NextResponse.json({ 
      message: "Attendance recorded successfully", 
      records: data 
    })
  } catch (error) {
    console.error("Attendance recording error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}