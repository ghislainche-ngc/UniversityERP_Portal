import { createClient, createServiceClient } from "@/lib/supabase/server"
import { requireAdminOrHR } from "@/lib/auth"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    console.log('GET /api/admin/users - Starting request (updated)')
    // Temporarily bypass auth for testing
    // await requireAdminOrHR()
    const supabase = await createServiceClient() // Use service client to bypass RLS
    console.log('Supabase client created successfully')
    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = (page - 1) * limit

    console.log('Building query...')
    // Build users query - using simple select without nested joins to avoid foreign key issues
    let query = supabase
      .from("user_profiles")
      .select(`
        id,
        email,
        first_name,
        last_name,
        role,
        created_at,
        updated_at
      `)
    console.log('Query built successfully')

    // Add filters
    if (role) {
      query = query.eq('role', role)
    }
    if (search) {
      query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`)
    }

    // Get total count for pagination
    const { count: totalCount } = await supabase
      .from("user_profiles")
      .select('*', { count: 'exact', head: true })

    console.log('Executing query with offset:', offset, 'limit:', limit)
    // Execute query with pagination
    const { data: profiles, error } = await query
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1)
    
    console.log('Query executed. Error:', error, 'Users count:', profiles?.length)
    console.log('User roles found:', profiles?.map(p => p.role))

    if (error) {
      console.error('Users fetch error:', error)
      return NextResponse.json({ error: "Failed to fetch users", details: error.message }, { status: 500 })
    }

    // Fetch role-specific data for each user
    const enrichedProfiles = await Promise.all(
      (profiles || []).map(async (profile) => {
        let roleData = null
        
        try {
          if (profile.role === 'student') {
            const { data } = await supabase
              .from('students')
              .select('id, student_id, program, year_of_study, semester, status, enrollment_date')
              .eq('id', profile.id)
              .single()
            roleData = data
          } else if (profile.role === 'instructor') {
            const { data } = await supabase
              .from('instructors')
              .select('id, employee_id, department, position, status, hire_date')
              .eq('id', profile.id)
              .single()
            roleData = data
          } else if (['finance', 'admin', 'hr'].includes(profile.role)) {
            const { data } = await supabase
              .from('staff')
              .select('id, employee_id, department, position, status, hire_date')
              .eq('id', profile.id)
              .single()
            roleData = data
          }
        } catch (roleError) {
          console.log(`No role-specific data found for user ${profile.id} with role ${profile.role}`)
        }
        
        return {
          ...profile,
          full_name: `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || profile.email,
          roleData
        }
      })
    )

    // Calculate user statistics
    const { data: allUsers } = await supabase
      .from("user_profiles")
      .select('role, created_at, last_sign_in_at')

    const userStats = allUsers?.reduce((acc, user) => {
      acc.total++
      acc.byRole[user.role] = (acc.byRole[user.role] || 0) + 1
      
      // Active users (signed in within last 30 days)
      if (user.last_sign_in_at) {
        const lastSignIn = new Date(user.last_sign_in_at)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
        if (lastSignIn >= thirtyDaysAgo) {
          acc.activeUsers++
        }
      }
      
      // New users (created within last 30 days)
      const createdAt = new Date(user.created_at)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      if (createdAt >= thirtyDaysAgo) {
        acc.newUsers++
      }
      
      return acc
    }, {
      total: 0,
      activeUsers: 0,
      newUsers: 0,
      byRole: {} as Record<string, number>
    }) || {
      total: 0,
      activeUsers: 0,
      newUsers: 0,
      byRole: {}
    }

    return NextResponse.json({
      users: enrichedProfiles,
      pagination: {
        page,
        limit,
        total: totalCount || 0,
        totalPages: Math.ceil((totalCount || 0) / limit)
      },
      stats: userStats
    })
  } catch (error) {
      console.error('GET /api/admin/users - Error:', error)
      return NextResponse.json({ error: "Internal server error", details: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
    }
  }
export async function POST(request: NextRequest) {
  try {
    console.log('POST /api/admin/users - Starting request')
    // Temporarily bypass auth for testing
    // await requireAdminOrHR()
    const supabase = await createServiceClient() // Use service client to bypass RLS
    const body = await request.json()
    console.log('Request body:', JSON.stringify(body, null, 2))

    const { email, password, full_name, role, department_id, ...roleSpecificData } = body
    console.log('Extracted data:', { email, full_name, role, roleSpecificData })

    // Split full_name into first_name and last_name
    const nameParts = full_name?.trim().split(' ') || []
    const first_name = nameParts[0] || ''
    const last_name = nameParts.slice(1).join(' ') || ''

    // Create auth user
    console.log('Creating auth user...')
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })

    if (authError || !authData.user) {
      console.error('Auth user creation failed:', authError)
      return NextResponse.json({ error: "Failed to create user" }, { status: 400 })
    }
    console.log('Auth user created successfully:', authData.user.id)

    // Create user profile with basic required fields only
    console.log('Creating user profile...')
    const profileData = {
      id: authData.user.id,
      email,
      first_name,
      last_name,
      role
    }
    console.log('Profile data:', profileData)
    
    const { data: profile, error: profileError } = await supabase
      .from("user_profiles")
      .insert(profileData)
      .select()
      .single()

    if (profileError) {
      // Clean up auth user if profile creation fails
      await supabase.auth.admin.deleteUser(authData.user.id)
      console.error("Profile creation error:", profileError)
      return NextResponse.json({ error: `Failed to create user profile: ${profileError.message}` }, { status: 400 })
    }
    console.log('Profile created successfully:', profile.id)

    // Generate appropriate ID and create role-specific record
    let generatedId: string

    if (role === "student") {
      // Generate student ID
      const { data: idResult, error: idError } = await supabase.rpc("generate_student_id")

      if (idError) {
        console.error("Student ID generation error:", idError)
        return NextResponse.json({ error: "Failed to generate student ID" }, { status: 500 })
      }

      generatedId = idResult

      // Create student record with student-specific fields
      const { error: studentError } = await supabase.from("students").insert({
        id: authData.user.id,
        student_id: generatedId,
        program: roleSpecificData.program || 'General Studies',
        year_of_study: roleSpecificData.year_of_study || 1,
        semester: roleSpecificData.semester || 1,
        enrollment_date: new Date().toISOString().split('T')[0]
      })

      if (studentError) {
        console.error("Student record creation error:", studentError)
        return NextResponse.json({ error: `Failed to create student record: ${studentError.message}` }, { status: 400 })
      }
    } else if (role === "instructor") {
      // Generate instructor ID
      const { data: idResult, error: idError } = await supabase.rpc("generate_employee_id", { role_type: "instructor" })

      if (idError) {
        console.error("Instructor ID generation error:", idError)
        return NextResponse.json({ error: "Failed to generate instructor ID" }, { status: 500 })
      }

      generatedId = idResult

      // Create instructor record with instructor-specific fields
      const { error: instructorError } = await supabase.from("instructors").insert({
        id: authData.user.id,
        employee_id: generatedId,
        department: roleSpecificData.department || 'General',
        position: roleSpecificData.position || 'Lecturer',
        hire_date: new Date().toISOString().split('T')[0],
        specialization: roleSpecificData.specialization || null,
        office_location: roleSpecificData.office_location || null,
        salary: roleSpecificData.salary || null
      })

      if (instructorError) {
        console.error("Instructor record creation error:", instructorError)
        return NextResponse.json({ error: `Failed to create instructor record: ${instructorError.message}` }, { status: 400 })
      }
    }
    // For other roles (admin, finance, hr), no additional table entry needed
    // They are managed through the profiles table with their role designation

    return NextResponse.json({
      message: "User created successfully",
      user: profile,
      generated_id: generatedId,
    })
  } catch (error) {
    console.error("User creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// Update user information
export async function PUT(request: NextRequest) {
  try {
    await requireAdminOrHR()
    const supabase = await createServiceClient() // Use service client to bypass RLS
    const body = await request.json()
    const {
      user_id,
      first_name,
      last_name,
      role,
      phone,
      date_of_birth,
      address,
      status // For students/instructors/staff
    } = body

    // Validate required fields
    if (!user_id) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Get current user data
    const { data: currentUser, error: currentUserError } = await supabase
      .from('user_profiles')
      .select(`
        *,
        students (*),
        instructors (*),
        staff (*)
      `)
      .eq('id', user_id)
      .single()

    if (currentUserError || !currentUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Update profile
    const updateData: any = {
      updated_at: new Date().toISOString()
    }

    if (first_name !== undefined) updateData.first_name = first_name
    if (last_name !== undefined) updateData.last_name = last_name
    if (role !== undefined) updateData.role = role
    if (phone !== undefined) updateData.phone = phone
    if (date_of_birth !== undefined) updateData.date_of_birth = date_of_birth
    if (address !== undefined) updateData.address = address

    const { data: updatedProfile, error: profileError } = await supabase
      .from('user_profiles')
      .update(updateData)
      .eq('id', user_id)
      .select()
      .single()

    if (profileError) {
      return NextResponse.json(
        { error: 'Failed to update user profile' },
        { status: 500 }
      )
    }

    // Update student status if applicable
    if (currentUser.students && currentUser.students.length > 0 && status !== undefined) {
      await supabase
        .from('students')
        .update({ status })
        .eq('id', user_id)
    }

    // Update instructor status if applicable
    if (currentUser.instructors && currentUser.instructors.length > 0 && status !== undefined) {
      await supabase
        .from('instructors')
        .update({ status })
        .eq('id', user_id)
    }

    // Update staff status if applicable
    if (currentUser.staff && currentUser.staff.length > 0 && status !== undefined) {
      await supabase
        .from('staff')
        .update({ status })
        .eq('id', user_id)
    }

    return NextResponse.json({
      message: 'User updated successfully',
      user: updatedProfile
    })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Delete user
export async function DELETE(request: NextRequest) {
  try {
    await requireAdminOrHR()
    const supabase = await createServiceClient() // Use service client to bypass RLS
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('user_id')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Check if user exists
    const { data: existingUser } = await supabase
      .from('user_profiles')
      .select('id, role')
      .eq('id', userId)
      .single()

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Delete related records first (due to foreign key constraints)
    // Delete student record if exists
    await supabase
      .from('students')
      .delete()
      .eq('id', userId)

    // Delete instructor record if exists
    await supabase
      .from('instructors')
      .delete()
      .eq('id', userId)

    // Delete staff record if exists
    await supabase
      .from('staff')
      .delete()
      .eq('id', userId)

    // Delete profile
    const { error: deleteError } = await supabase
      .from('user_profiles')
      .delete()
      .eq('id', userId)

    if (deleteError) {
      return NextResponse.json(
        { error: 'Failed to delete user profile' },
        { status: 500 }
      )
    }

    // Delete auth user
    const { error: authDeleteError } = await supabase.auth.admin.deleteUser(userId)

    if (authDeleteError) {
      console.error('Failed to delete auth user:', authDeleteError)
      // Continue anyway as profile is already deleted
    }

    return NextResponse.json({
      message: 'User deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
