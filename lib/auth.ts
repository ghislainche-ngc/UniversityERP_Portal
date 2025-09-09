import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export type UserRole = "student" | "instructor" | "finance" | "admin" | "hr"

export interface UserProfile {
  id: string
  email: string
  first_name: string
  last_name: string
  phone?: string
  date_of_birth?: string
  address?: string
  role: UserRole
  status: "active" | "inactive" | "suspended"
  created_at: string
  updated_at: string
}

export interface StudentProfile extends Omit<UserProfile, 'status'> {
  student_id: string
  program: string
  year_of_study: number
  semester: number
  enrollment_date: string
  gpa: number
  total_credits: number
  status: "enrolled" | "graduated" | "dropped" | "suspended"
}

export interface InstructorProfile extends UserProfile {
  employee_id: string
  department: string
  position: string
  hire_date: string
  office_location?: string
  specialization?: string
}

export interface StaffProfile extends UserProfile {
  employee_id: string
  department: string
  position: string
  hire_date: string
  office_location?: string
}

export async function getUser() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  return user
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) {
    return null
  }

  const { data: profile, error } = await supabase.from("user_profiles").select("*").eq("id", user.id).single()

  if (error || !profile) {
    return null
  }

  return profile
}

export async function getStudentProfile(): Promise<StudentProfile | null> {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) {
    return null
  }

  const { data: profile, error } = await supabase
    .from("user_profiles")
    .select(`
      *,
      students (
        student_id,
        program,
        year_of_study,
        semester,
        enrollment_date,
        gpa,
        total_credits,
        status
      )
    `)
    .eq("id", user.id)
    .eq("role", "student")
    .single()

  if (error || !profile || !profile.students) {
    return null
  }

  return {
    ...profile,
    ...profile.students[0],
  } as StudentProfile
}

export async function getInstructorProfile(): Promise<InstructorProfile | null> {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) {
    return null
  }

  const { data: profile, error } = await supabase
    .from("user_profiles")
    .select(`
      *,
      instructors (
        employee_id,
        department,
        position,
        hire_date,
        office_location,
        specialization
      )
    `)
    .eq("id", user.id)
    .eq("role", "instructor")
    .single()

  if (error || !profile || !profile.instructors) {
    return null
  }

  return {
    ...profile,
    ...profile.instructors[0],
  } as InstructorProfile
}

export async function requireAuth() {
  const user = await getUser()
  if (!user) {
    redirect("/auth/login")
  }
  return user
}

export async function requireRole(allowedRoles: UserRole[]) {
  const profile = await getUserProfile()
  if (!profile || !allowedRoles.includes(profile.role)) {
    redirect("/unauthorized")
  }
  return profile
}

export async function requireAdmin() {
  return await requireRole(["admin"])
}

export async function requireAdminOrHR() {
  return await requireRole(["admin", "hr"])
}
