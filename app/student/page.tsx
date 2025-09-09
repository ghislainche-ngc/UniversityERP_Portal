"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, BookOpen, TrendingUp, AlertCircle, CheckCircle, User as UserIcon, Settings } from "lucide-react"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { User } from "@supabase/supabase-js"

interface StudentProfile {
  id: string
  first_name: string
  last_name: string
  email: string
  role: string
  student_id?: string
  program?: string
  year_of_study?: number
}

interface DashboardData {
  courses: any[]
  grades: any[]
  fees: any[]
  announcements: any[]
  attendanceStats?: {
    attendance_rate: number
    total_classes: number
    attended_classes: number
  }
  gpaStats?: {
    current_gpa: number
    semester_gpa: number
  }
  gradeStats?: {
    gpa_trend: string
    average_grade: number
  }
  courseStats?: {
    total_credits: number
    completed_credits: number
  }
}

export default function StudentDashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [studentData, setStudentData] = useState<StudentProfile | null>(null)
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      setUser(user)

      // Fetch student profile data
      try {
        const response = await fetch("/api/auth/profile")
        if (response.ok) {
          const profile = await response.json()
          if (profile.role !== "student") {
            router.push("/dashboard")
            return
          }
          setStudentData(profile)
          
          // Fetch dashboard data
          await fetchDashboardData()
        }
      } catch (error) {
        console.error("Error fetching profile:", error)
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router, supabase.auth])

  const fetchDashboardData = async () => {
    try {
      // Fetch courses data
      const coursesResponse = await fetch('/api/students/courses')
      const coursesData = coursesResponse.ok ? await coursesResponse.json() : { courses: [], stats: {} }
      
      // Fetch attendance data
      const attendanceResponse = await fetch('/api/students/attendance')
      const attendanceData = attendanceResponse.ok ? await attendanceResponse.json() : { stats: {} }
      
      // Fetch grades data
      const gradesResponse = await fetch('/api/students/grades')
      const gradesData = gradesResponse.ok ? await gradesResponse.json() : { grades: [], stats: {} }
      
      setDashboardData({
        courses: coursesData.courses || [],
        courseStats: coursesData.stats || {},
        attendanceStats: attendanceData.stats || {},
        grades: gradesData.grades || [],
        gradeStats: gradesData.stats || {}
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setDashboardData({
        courses: [],
        courseStats: {},
        attendanceStats: {},
        grades: [],
        gradeStats: {}
      })
    }
  }

  if (loading) {
    return (
      <ERPLayout userRole="student" userName="Loading..." userEmail="" pageTitle="Student Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </ERPLayout>
    )
  }

  // Get data from API or fallback to empty arrays
  const upcomingAssignments = dashboardData?.courses?.flatMap((course: any) => 
    course.assignments?.filter((assignment: any) => {
      const dueDate = new Date(assignment.due_date)
      const today = new Date()
      const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
      return dueDate >= today && dueDate <= weekFromNow
    }).map((assignment: any) => ({
      title: assignment.title,
      course: course.course_code,
      dueDate: new Date(assignment.due_date).toLocaleDateString(),
      status: new Date(assignment.due_date) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) ? "upcoming" : "pending"
    })) || []
  ) || []

  const currentCourses = dashboardData?.courses?.map((course: any) => ({
    code: course.course_code,
    name: course.course_name,
    instructor: course.instructor_name,
    progress: Math.round((course.completed_assignments || 0) / Math.max(course.total_assignments || 1, 1) * 100),
    grade: course.current_grade || "N/A"
  })) || []

  const recentGrades = dashboardData?.grades?.slice(0, 3).map((grade: any) => ({
    assignment: grade.assignment_title,
    course: grade.course_code,
    grade: grade.score?.toString() || "N/A",
    points: `${grade.score || 0}/${grade.total_points || 100}`
  })) || []

  return (
    <ERPLayout
      userRole="student"
      userName={studentData?.full_name || user?.email?.split("@")[0] || "Student"}
      userEmail={user?.email || ""}
      pageTitle="Student Dashboard"
    >
      <div className="space-y-6">
        {/* Welcome Section with Profile Overview */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Welcome back, {studentData?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "Student"}!
                </h2>
                <p className="text-muted-foreground">Here's what's happening with your studies today.</p>
                {studentData?.student_id && (
                  <p className="text-sm text-muted-foreground mt-1">Student ID: {studentData.student_id}</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Current Semester</p>
                <p className="font-semibold">Spring 2024</p>
              </div>
            </div>
          </div>
          
          {/* Profile Overview Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <UserIcon className="h-5 w-5" />
                Profile Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <UserIcon className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{studentData?.full_name || user?.email?.split("@")[0] || "Student"}</p>
                  <p className="text-xs text-muted-foreground">{studentData?.program || "Computer Science"}</p>
                  <p className="text-xs text-muted-foreground">Year {studentData?.year_of_study || 2}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Email:</span>
                  <span className="font-medium text-xs">{user?.email}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge variant="secondary" className="text-xs">Active</Badge>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => router.push("/student/profile")}
              >
                <Settings className="h-4 w-4 mr-2" />
                Manage Profile
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current GPA</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{dashboardData?.gradeStats?.overall_gpa || studentData?.gpa || "N/A"}</div>
              <p className="text-xs text-muted-foreground">{dashboardData?.gradeStats?.gpa_trend || "No trend data"}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Credits Enrolled</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData?.courseStats?.total_credits || currentCourses.length * 3}</div>
              <p className="text-xs text-muted-foreground">{currentCourses.length} courses this semester</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{dashboardData?.attendanceStats?.attendance_rate || "N/A"}%</div>
              <p className="text-xs text-muted-foreground">{(dashboardData?.attendanceStats?.attendance_rate || 0) >= 90 ? "Excellent" : (dashboardData?.attendanceStats?.attendance_rate || 0) >= 75 ? "Good" : "Needs improvement"} attendance</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{upcomingAssignments.length}</div>
              <p className="text-xs text-muted-foreground">Due this week</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upcoming Assignments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Upcoming Assignments
              </CardTitle>
              <CardDescription>Tasks and exams due soon</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {upcomingAssignments.map((assignment, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{assignment.title}</p>
                    <p className="text-xs text-muted-foreground">{assignment.course}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-xs font-medium">{assignment.dueDate}</p>
                    <Badge variant={assignment.status === "upcoming" ? "destructive" : "secondary"} className="text-xs">
                      {assignment.status}
                    </Badge>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full bg-transparent">
                View All Assignments
              </Button>
            </CardContent>
          </Card>

          {/* Recent Grades */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Recent Grades
              </CardTitle>
              <CardDescription>Your latest academic performance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentGrades.map((grade, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{grade.assignment}</p>
                    <p className="text-xs text-muted-foreground">{grade.course}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-lg font-bold text-primary">{grade.grade}%</p>
                    <p className="text-xs text-muted-foreground">{grade.points}</p>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full bg-transparent">
                View All Grades
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Current Courses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Current Courses
            </CardTitle>
            <CardDescription>Your enrolled courses for Spring 2024</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {currentCourses.map((course, index) => (
                <div key={index} className="p-4 rounded-lg border space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">{course.code}</h4>
                      <p className="text-sm text-muted-foreground">{course.name}</p>
                      <p className="text-xs text-muted-foreground">{course.instructor}</p>
                    </div>
                    <Badge variant="outline" className="font-semibold">
                      {course.grade}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{course.progress}%</span>
                    </div>
                    <Progress value={course.progress} className="h-2" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Frequently used features</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Button
                variant="outline"
                className="h-20 flex-col gap-2 bg-transparent"
                onClick={() => router.push("/student/timetable")}
              >
                <Calendar className="h-5 w-5" />
                <span className="text-sm">View Timetable</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex-col gap-2 bg-transparent"
                onClick={() => router.push("/student/registration")}
              >
                <BookOpen className="h-5 w-5" />
                <span className="text-sm">Course Registration</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex-col gap-2 bg-transparent"
                onClick={() => router.push("/student/grades")}
              >
                <TrendingUp className="h-5 w-5" />
                <span className="text-sm">View Transcripts</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex-col gap-2 bg-transparent"
                onClick={() => router.push("/student/payments")}
              >
                <AlertCircle className="h-5 w-5" />
                <span className="text-sm">Pay Fees</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex-col gap-2 bg-transparent"
                onClick={() => router.push("/student/profile")}
              >
                <UserIcon className="h-5 w-5" />
                <span className="text-sm">My Profile</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </ERPLayout>
  )
}
