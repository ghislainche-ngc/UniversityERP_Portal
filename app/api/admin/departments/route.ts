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

    // Get all departments with related statistics
    const { data: departments, error } = await supabase
      .from("departments")
      .select(`
        *,
        courses (count),
        courses (
          enrollments (count)
        )
      `)
      .order("name")

    if (error) {
      return NextResponse.json({ error: "Failed to fetch departments" }, { status: 500 })
    }

    // Calculate statistics for each department
    const departmentsWithStats = departments?.map(dept => {
      const courseCount = dept.courses?.length || 0
      const totalEnrollments = dept.courses?.reduce((sum: number, course: any) => {
        return sum + (course.enrollments?.length || 0)
      }, 0) || 0

      return {
        ...dept,
        statistics: {
          courseCount,
          totalEnrollments,
          averageEnrollmentPerCourse: courseCount > 0 ? Math.round(totalEnrollments / courseCount) : 0
        }
      }
    }) || []

    return NextResponse.json({ departments: departmentsWithStats })
  } catch (error) {
    console.error("Departments fetch error:", error)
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
    const { name, code, description, headOfDepartment } = body

    if (!name || !code) {
      return NextResponse.json({ error: "Department name and code are required" }, { status: 400 })
    }

    // Check if department code already exists
    const { data: existingDept } = await supabase
      .from("departments")
      .select("id")
      .eq("code", code)
      .single()

    if (existingDept) {
      return NextResponse.json({ error: "Department code already exists" }, { status: 400 })
    }

    // Create department
    const { data: department, error } = await supabase
      .from("departments")
      .insert({
        name,
        code: code.toUpperCase(),
        description,
        head_of_department: headOfDepartment,
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: "Failed to create department" }, { status: 500 })
    }

    return NextResponse.json({ 
      message: "Department created successfully", 
      department 
    })
  } catch (error) {
    console.error("Department creation error:", error)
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
    const { id, name, code, description, headOfDepartment } = body

    if (!id) {
      return NextResponse.json({ error: "Department ID is required" }, { status: 400 })
    }

    // Check if department code already exists for other departments
    if (code) {
      const { data: existingDept } = await supabase
        .from("departments")
        .select("id")
        .eq("code", code)
        .neq("id", id)
        .single()

      if (existingDept) {
        return NextResponse.json({ error: "Department code already exists" }, { status: 400 })
      }
    }

    // Update department
    const updateData: any = {
      updated_at: new Date().toISOString()
    }

    if (name) updateData.name = name
    if (code) updateData.code = code.toUpperCase()
    if (description !== undefined) updateData.description = description
    if (headOfDepartment !== undefined) updateData.head_of_department = headOfDepartment

    const { data: department, error } = await supabase
      .from("departments")
      .update(updateData)
      .eq("id", id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: "Failed to update department" }, { status: 500 })
    }

    return NextResponse.json({ 
      message: "Department updated successfully", 
      department 
    })
  } catch (error) {
    console.error("Department update error:", error)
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
    const departmentId = searchParams.get("id")

    if (!departmentId) {
      return NextResponse.json({ error: "Department ID is required" }, { status: 400 })
    }

    // Check if department has courses
    const { data: courses } = await supabase
      .from("courses")
      .select("id")
      .eq("department_id", departmentId)
      .limit(1)

    if (courses && courses.length > 0) {
      return NextResponse.json({ 
        error: "Cannot delete department with existing courses" 
      }, { status: 400 })
    }

    // Delete department
    const { error } = await supabase
      .from("departments")
      .delete()
      .eq("id", departmentId)

    if (error) {
      return NextResponse.json({ error: "Failed to delete department" }, { status: 500 })
    }

    return NextResponse.json({ message: "Department deleted successfully" })
  } catch (error) {
    console.error("Department deletion error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}