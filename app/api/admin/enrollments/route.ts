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

    // Check if user is admin
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get("courseId")
    const studentId = searchParams.get("studentId")
    const status = searchParams.get("status")

    let query = supabase
      .from("enrollments")
      .select(`
        *,
        students (
          student_id,
          user_profiles (full_name, email)
        ),
        courses (
          id,
          course_code,
          course_name,
          credits,
          departments (name)
        )
      `)

    if (courseId) {
      query = query.eq("course_id", courseId)
    }
    if (studentId) {
      query = query.eq("student_id", studentId)
    }
    if (status) {
      query = query.eq("status", status)
    }

    const { data: enrollments, error } = await query.order("enrolled_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: "Failed to fetch enrollments" }, { status: 500 })
    }

    return NextResponse.json({ enrollments })
  } catch (error) {
    console.error("Enrollments fetch error:", error)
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

    // Check if user is admin
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const body = await request.json()
    const { studentId, courseId, status = "enrolled", grade = null } = body

    if (!studentId || !courseId) {
      return NextResponse.json({ error: "Student ID and Course ID are required" }, { status: 400 })
    }

    // Check if enrollment already exists
    const { data: existingEnrollment } = await supabase
      .from("enrollments")
      .select("id")
      .eq("student_id", studentId)
      .eq("course_id", courseId)
      .single()

    if (existingEnrollment) {
      return NextResponse.json({ error: "Student is already enrolled in this course" }, { status: 400 })
    }

    // Check course capacity
    const { data: course } = await supabase
      .from("courses")
      .select("max_enrollment")
      .eq("id", courseId)
      .single()

    if (course?.max_enrollment) {
      const { count: currentEnrollments } = await supabase
        .from("enrollments")
        .select("*", { count: "exact" })
        .eq("course_id", courseId)
        .eq("status", "enrolled")

      if ((currentEnrollments || 0) >= course.max_enrollment) {
        return NextResponse.json({ error: "Course is at maximum capacity" }, { status: 400 })
      }
    }

    // Create enrollment
    const { data: enrollment, error } = await supabase
      .from("enrollments")
      .insert({
        student_id: studentId,
        course_id: courseId,
        status,
        grade,
        enrolled_at: new Date().toISOString()
      })
      .select(`
        *,
        students (
          student_id,
          user_profiles (full_name, email)
        ),
        courses (
          course_code,
          course_name,
          credits
        )
      `)
      .single()

    if (error) {
      return NextResponse.json({ error: "Failed to create enrollment" }, { status: 500 })
    }

    return NextResponse.json({ 
      message: "Enrollment created successfully", 
      enrollment 
    })
  } catch (error) {
    console.error("Enrollment creation error:", error)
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

    // Check if user is admin
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const body = await request.json()
    const { id, status, grade } = body

    if (!id) {
      return NextResponse.json({ error: "Enrollment ID is required" }, { status: 400 })
    }

    // Update enrollment
    const { data: enrollment, error } = await supabase
      .from("enrollments")
      .update({
        status,
        grade,
        updated_at: new Date().toISOString()
      })
      .eq("id", id)
      .select(`
        *,
        students (
          student_id,
          user_profiles (full_name, email)
        ),
        courses (
          course_code,
          course_name,
          credits
        )
      `)
      .single()

    if (error) {
      return NextResponse.json({ error: "Failed to update enrollment" }, { status: 500 })
    }

    return NextResponse.json({ 
      message: "Enrollment updated successfully", 
      enrollment 
    })
  } catch (error) {
    console.error("Enrollment update error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Check if user is admin
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const enrollmentId = searchParams.get("id")

    if (!enrollmentId) {
      return NextResponse.json({ error: "Enrollment ID is required" }, { status: 400 })
    }

    // Delete enrollment
    const { error } = await supabase
      .from("enrollments")
      .delete()
      .eq("id", enrollmentId)

    if (error) {
      return NextResponse.json({ error: "Failed to delete enrollment" }, { status: 500 })
    }

    return NextResponse.json({ message: "Enrollment deleted successfully" })
  } catch (error) {
    console.error("Enrollment deletion error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}