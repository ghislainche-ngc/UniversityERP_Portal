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

    // Check if user is admin
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    // Get all courses with department and instructor information
    const { data: courses, error } = await supabase
      .from("courses")
      .select(`
        *,
        departments (
          id,
          name,
          code
        ),
        course_assignments (
          instructor_id,
          instructors (
            instructor_id,
            user_profiles (full_name)
          )
        ),
        enrollments (count)
      `)
      .order("course_code")

    if (error) {
      return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 })
    }

    return NextResponse.json({ courses })
  } catch (error) {
    console.error("Courses fetch error:", error)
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
    const { 
      courseCode, 
      courseName, 
      description, 
      credits, 
      departmentId, 
      instructorId,
      semester,
      year,
      maxEnrollment
    } = body

    if (!courseCode || !courseName || !departmentId || !credits) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Create the course
    const { data: course, error: courseError } = await supabase
      .from("courses")
      .insert({
        course_code: courseCode,
        course_name: courseName,
        description,
        credits,
        department_id: departmentId,
        semester,
        year,
        max_enrollment: maxEnrollment,
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (courseError) {
      return NextResponse.json({ error: "Failed to create course" }, { status: 500 })
    }

    // Assign instructor if provided
    if (instructorId) {
      const { error: assignmentError } = await supabase
        .from("course_assignments")
        .insert({
          course_id: course.id,
          instructor_id: instructorId,
          assigned_at: new Date().toISOString()
        })

      if (assignmentError) {
        console.error("Failed to assign instructor:", assignmentError)
      }
    }

    return NextResponse.json({ 
      message: "Course created successfully", 
      course 
    })
  } catch (error) {
    console.error("Course creation error:", error)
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
    const { 
      id,
      courseCode, 
      courseName, 
      description, 
      credits, 
      departmentId, 
      instructorId,
      semester,
      year,
      maxEnrollment
    } = body

    if (!id) {
      return NextResponse.json({ error: "Course ID is required" }, { status: 400 })
    }

    // Update the course
    const { data: course, error: courseError } = await supabase
      .from("courses")
      .update({
        course_code: courseCode,
        course_name: courseName,
        description,
        credits,
        department_id: departmentId,
        semester,
        year,
        max_enrollment: maxEnrollment,
        updated_at: new Date().toISOString()
      })
      .eq("id", id)
      .select()
      .single()

    if (courseError) {
      return NextResponse.json({ error: "Failed to update course" }, { status: 500 })
    }

    // Update instructor assignment if provided
    if (instructorId) {
      // Remove existing assignment
      await supabase
        .from("course_assignments")
        .delete()
        .eq("course_id", id)

      // Add new assignment
      await supabase
        .from("course_assignments")
        .insert({
          course_id: id,
          instructor_id: instructorId,
          assigned_at: new Date().toISOString()
        })
    }

    return NextResponse.json({ 
      message: "Course updated successfully", 
      course 
    })
  } catch (error) {
    console.error("Course update error:", error)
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
    const courseId = searchParams.get("id")

    if (!courseId) {
      return NextResponse.json({ error: "Course ID is required" }, { status: 400 })
    }

    // Check if course has enrollments
    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("id")
      .eq("course_id", courseId)
      .limit(1)

    if (enrollments && enrollments.length > 0) {
      return NextResponse.json({ 
        error: "Cannot delete course with existing enrollments" 
      }, { status: 400 })
    }

    // Delete course assignments first
    await supabase
      .from("course_assignments")
      .delete()
      .eq("course_id", courseId)

    // Delete the course
    const { error } = await supabase
      .from("courses")
      .delete()
      .eq("id", courseId)

    if (error) {
      return NextResponse.json({ error: "Failed to delete course" }, { status: 500 })
    }

    return NextResponse.json({ message: "Course deleted successfully" })
  } catch (error) {
    console.error("Course deletion error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}