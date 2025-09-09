"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Users, BookOpen, ClipboardCheck, TrendingUp, Calendar, AlertTriangle, CheckCircle, User as UserIcon, Settings } from "lucide-react"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { User } from "@supabase/supabase-js"

interface InstructorProfile {
  id: string
  first_name: string
  last_name: string
  email: string
  role: string
  employee_id?: string
  department?: string
  position?: string
}

interface InstructorDashboardData {
  courses: any[]
  students: any[]
  assignments: any[]
  grades: any[]
  attendance: any[]
}

export default function InstructorDashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [instructorData, setInstructorData] = useState<InstructorProfile | null>(null)
  const [dashboardData, setDashboardData] = useState<InstructorDashboardData | null>(null)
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

      // Fetch instructor profile data
      try {
        const response = await fetch("/api/auth/profile")
        if (response.ok) {
          const profile = await response.json()
          if (profile.role !== "instructor") {
            router.push("/dashboard")
            return
          }
          setInstructorData(profile)
          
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
      const coursesResponse = await fetch('/api/instructors/courses')
      const coursesData = coursesResponse.ok ? await coursesResponse.json() : { courses: [], stats: {} }
      
      setDashboardData({
        courses: coursesData.courses || [],
        stats: coursesData.stats || {}
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setDashboardData({
        courses: [],
        stats: {}
      })
    }
  }

  if (loading) {
    return (
      <ERPLayout userRole="instructor" userName="Loading..." userEmail="" pageTitle="Instructor Dashboard">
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
  const assignedCourses = dashboardData?.courses?.map((course: any) => ({
    code: course.course_code,
    name: course.course_name,
    students: course.enrolled_students || 0,
    schedule: course.schedule || "TBA",
    room: course.room || "TBA",
    nextClass: course.next_class || "TBA",
    pendingGrades: course.pending_assignments || 0,
    avgGrade: course.average_grade || 0,
  })) || []

  const upcomingTasks = dashboardData?.courses?.flatMap((course: any) => 
    course.assignments?.filter((assignment: any) => {
      const dueDate = new Date(assignment.due_date)
      const today = new Date()
      const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
      return dueDate >= today && dueDate <= weekFromNow && !assignment.graded
    }).map((assignment: any) => ({
      task: `Grade ${assignment.title}`,
      course: course.course_code,
      dueDate: new Date(assignment.due_date).toLocaleDateString(),
      priority: new Date(assignment.due_date) <= new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) ? "high" : "medium"
    })) || []
  ) || []

  const recentActivity = dashboardData?.courses?.flatMap((course: any) => 
    course.recent_activities?.map((activity: any) => ({
      action: activity.action,
      course: course.course_code,
      time: activity.time_ago,
      students: course.enrolled_students || 0
    })) || []
  ).slice(0, 4) || []

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      default:
        return "outline"
    }
  }

  return (
    <ERPLayout
      userRole="instructor"
      userName={instructorData?.full_name || user?.email?.split("@")[0] || "Instructor"}
      userEmail={user?.email || ""}
      pageTitle="Instructor Dashboard"
    >
      <div className="space-y-6">
        {/* Welcome Section with Profile Overview */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Welcome back, {instructorData?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "Instructor"}!
                </h2>
                <p className="text-muted-foreground">Here's an overview of your teaching activities today.</p>
                {instructorData?.employee_id && (
                  <p className="text-sm text-muted-foreground mt-1">Employee ID: {instructorData.employee_id}</p>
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
                  <p className="font-medium text-sm">{instructorData?.full_name || user?.email?.split("@")[0] || "Instructor"}</p>
                  <p className="text-xs text-muted-foreground">{instructorData?.department || "Computer Science"}</p>
                  <p className="text-xs text-muted-foreground">{instructorData?.position || "Assistant Professor"}</p>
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
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Courses:</span>
                  <span className="font-medium text-xs">{assignedCourses.length}</span>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => router.push("/instructor/profile")}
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
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{dashboardData?.stats?.total_students || assignedCourses.reduce((sum, course) => sum + course.students, 0)}</div>
              <p className="text-xs text-muted-foreground">Across {assignedCourses.length} courses</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Courses Teaching</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{assignedCourses.length}</div>
              <p className="text-xs text-muted-foreground">Active this semester</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Grades</CardTitle>
              <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{dashboardData?.stats?.pending_grades || assignedCourses.reduce((sum, course) => sum + course.pendingGrades, 0)}</div>
              <p className="text-xs text-muted-foreground">Assignments to grade</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Class Performance</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{dashboardData?.stats?.average_performance || (assignedCourses.length > 0 ? (assignedCourses.reduce((sum, course) => sum + course.avgGrade, 0) / assignedCourses.length).toFixed(1) : 0)}%</div>
              <p className="text-xs text-muted-foreground">{dashboardData?.stats?.performance_trend || "No trend data"}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upcoming Tasks */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Upcoming Tasks
              </CardTitle>
              <CardDescription>Important deadlines and activities</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {upcomingTasks.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{item.task}</p>
                    <p className="text-xs text-muted-foreground">{item.course}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-xs font-medium">{item.dueDate}</p>
                    <Badge variant={getPriorityColor(item.priority)} className="text-xs">
                      {item.priority}
                    </Badge>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full bg-transparent">
                View All Tasks
              </Button>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>Your latest teaching activities</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.course} • {activity.students} students
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full bg-transparent">
                View Activity Log
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Assigned Courses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Assigned Courses
            </CardTitle>
            <CardDescription>Your courses for Spring 2024</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-1">
              {assignedCourses.map((course, index) => (
                <div key={index} className="p-4 rounded-lg border space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">
                        {course.code} - {course.name}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {course.students} students • {course.schedule} • {course.room}
                      </p>
                      <p className="text-xs text-muted-foreground">Next class: {course.nextClass}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <Badge variant="outline" className="font-semibold">
                        Avg: {course.avgGrade}%
                      </Badge>
                      {course.pendingGrades > 0 && (
                        <Badge variant="destructive" className="text-xs">
                          {course.pendingGrades} pending
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Class Performance</span>
                      <span>{course.avgGrade}%</span>
                    </div>
                    <Progress value={course.avgGrade} className="h-2" />
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      Manage Grades
                    </Button>
                    <Button size="sm" variant="outline">
                      Take Attendance
                    </Button>
                    <Button size="sm" variant="outline">
                      Course Materials
                    </Button>
                    <Button size="sm" variant="outline">
                      Student Reports
                    </Button>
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
            <CardDescription>Frequently used teaching tools</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <ClipboardCheck className="h-5 w-5" />
                <span className="text-sm">Grade Assignments</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <Users className="h-5 w-5" />
                <span className="text-sm">Take Attendance</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <Calendar className="h-5 w-5" />
                <span className="text-sm">Schedule Exam</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <TrendingUp className="h-5 w-5" />
                <span className="text-sm">View Reports</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2 bg-transparent"
                onClick={() => router.push("/instructor/profile")}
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
