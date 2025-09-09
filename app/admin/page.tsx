"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Users,
  GraduationCap,
  DollarSign,
  Building,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  UserPlus,
  Settings,
} from "lucide-react"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { User } from "@supabase/supabase-js"

interface AdminProfile {
  id: string
  first_name: string
  last_name: string
  email: string
  role: string
}

interface AdminDashboardData {
  students: {
    total: number
    active: number
    inactive: number
    suspended: number
    graduated: number
    byProgram: Record<string, number>
    byYear: Record<string, number>
    recentEnrollments: number
  }
  instructors: {
    total: number
    active: number
    inactive: number
    byDepartment: Record<string, number>
    recentHires: number
  }
  courses: {
    total: number
    active: number
    inactive: number
    totalCredits: number
    enrollmentCapacity: {
      total: number
      available: number
    }
  }
  finances: {
    fees: {
      total: number
      totalAmount: number
      currency: string
      paid: number
      pending: number
      overdue: number
      byStatus: Record<string, number>
    }
    payments: {
      total: number
      totalAmount: number
      currency: string
      thisMonth: number
      byMethod: Record<string, number>
    }
  }
  departments: any[]
}

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [adminData, setAdminData] = useState<AdminProfile | null>(null)
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null)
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

      // Fetch admin profile data
      try {
        const response = await fetch("/api/auth/profile")
        if (response.ok) {
          const profile = await response.json()
          if (profile.role !== "admin") {
            router.push("/dashboard")
            return
          }
          setAdminData(profile)
        }
      } catch (error) {
        console.error("Error fetching profile:", error)
      }
      
      // Always fetch dashboard data regardless of profile status
      try {
        await fetchDashboardData()
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router, supabase.auth])

  const fetchDashboardData = async () => {
    try {
      // Fetch admin dashboard data
      const dashboardResponse = await fetch('/api/admin/dashboard')
      const dashboardData = dashboardResponse.ok ? await dashboardResponse.json() : { stats: {}, activities: [], approvals: [] }
      
      setDashboardData({
        stats: dashboardData.stats || {},
        activities: dashboardData.activities || [],
        approvals: dashboardData.approvals || []
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setDashboardData({
        stats: {},
        activities: [],
        approvals: []
      })
    }
  }

  if (loading) {
    return (
      <ERPLayout userRole="admin" userName="Loading..." userEmail="" pageTitle="Admin Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </ERPLayout>
    )
  }
  // Get data from API or fallback to default values
  const systemMetrics = [
    { 
      label: "Total Students", 
      value: dashboardData?.stats?.total_students?.toString() || "0", 
      change: dashboardData?.stats?.students_change || "N/A", 
      trend: "up", 
      icon: Users 
    },
    { 
      label: "Faculty Members", 
      value: dashboardData?.stats?.total_instructors?.toString() || "0", 
      change: dashboardData?.stats?.instructors_change || "N/A", 
      trend: "up", 
      icon: GraduationCap 
    },
    { 
      label: "Total Revenue", 
      value: dashboardData?.stats?.total_revenue ? `${(dashboardData.stats.total_revenue / 1000000).toFixed(1)}M FCFA` : "0 FCFA", 
      change: dashboardData?.stats?.revenue_change || "N/A", 
      trend: "up", 
      icon: DollarSign 
    },
    { 
      label: "Staff Members", 
      value: dashboardData?.stats?.total_staff?.toString() || "0", 
      change: dashboardData?.stats?.staff_change || "N/A", 
      trend: "up", 
      icon: Building 
    },
  ]

  const recentActivities = dashboardData?.activities?.slice(0, 5).map((activity: any) => ({
    action: activity.action,
    user: activity.user_name,
    time: activity.time_ago,
    type: activity.type
  })) || []

  const pendingApprovals = dashboardData?.approvals?.map((approval: any) => ({
    item: approval.item,
    requestor: approval.requestor,
    department: approval.department,
    priority: approval.priority
  })) || []

  const departmentOverview = dashboardData?.stats?.departments?.map((dept: any) => ({
    name: dept.name,
    students: dept.student_count,
    faculty: dept.faculty_count,
    budget: dept.budget,
    utilization: dept.utilization
  })) || [
    { name: "Physics", students: 234, faculty: 15, budget: 580000, utilization: 78 },
    { name: "Engineering", students: 567, faculty: 28, budget: 1200000, utilization: 95 },
    { name: "Business", students: 678, faculty: 22, budget: 720000, utilization: 89 },
  ]

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "registration":
        return <UserPlus className="h-4 w-4 text-green-600" />
      case "academic":
        return <GraduationCap className="h-4 w-4 text-blue-600" />
      case "financial":
        return <DollarSign className="h-4 w-4 text-yellow-600" />
      case "hr":
        return <Users className="h-4 w-4 text-purple-600" />
      case "system":
        return <Settings className="h-4 w-4 text-gray-600" />
      default:
        return <CheckCircle className="h-4 w-4 text-gray-600" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
        return "outline"
      default:
        return "outline"
    }
  }

  return (
    <ERPLayout
      userRole="admin"
      userName={adminData?.full_name || user?.email?.split("@")[0] || "Admin"}
      userEmail={user?.email || ""}
      pageTitle="Admin Dashboard"
    >
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              Welcome back, {adminData?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "Admin"}!
            </h2>
            <p className="text-muted-foreground">Here's your comprehensive university overview for today.</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">System Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <p className="font-semibold text-green-600">All Systems Operational</p>
            </div>
          </div>
        </div>

        {/* System Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {systemMetrics.map((metric, index) => {
            const Icon = metric.icon
            return (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{metric.value}</div>
                  <p className="text-xs text-green-600 flex items-center gap-1">{metric.change} from last month</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Activities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Recent System Activities
              </CardTitle>
              <CardDescription>Latest activities across all departments</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    {getActivityIcon(activity.type)}
                    <div className="space-y-1">
                      <p className="font-medium text-sm">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.user}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full bg-transparent">
                View All Activities
              </Button>
            </CardContent>
          </Card>

          {/* Pending Approvals */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Pending Approvals
              </CardTitle>
              <CardDescription>Items requiring your attention</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingApprovals.map((approval, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{approval.item}</p>
                    <p className="text-xs text-muted-foreground">
                      {approval.requestor} • {approval.department}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getPriorityColor(approval.priority)} className="text-xs">
                      {approval.priority}
                    </Badge>
                    <Button size="sm" variant="outline">
                      Review
                    </Button>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full bg-transparent">
                View All Approvals
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Department Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Department Overview
            </CardTitle>
            <CardDescription>Performance metrics across all departments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {departmentOverview.map((dept, index) => (
                <div key={index} className="p-4 rounded-lg border space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">{dept.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {dept.students} students • {dept.faculty} faculty • Budget: {dept.budget.toLocaleString()} FCFA
                      </p>
                    </div>
                    <Badge variant="outline" className="font-semibold">
                      {dept.utilization}% utilized
                    </Badge>
                  </div>

                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="text-center">
                      <p className="text-lg font-bold text-primary">{dept.students}</p>
                      <p className="text-xs text-muted-foreground">Students</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-green-600">{dept.faculty}</p>
                      <p className="text-xs text-muted-foreground">Faculty</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-blue-600">{(dept.budget / 1000).toFixed(0)}K FCFA</p>
                      <p className="text-xs text-muted-foreground">Budget</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-purple-600">{dept.utilization}%</p>
                      <p className="text-xs text-muted-foreground">Utilization</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Resource Utilization</span>
                      <span>{dept.utilization}%</span>
                    </div>
                    <Progress value={dept.utilization} className="h-2" />
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                    <Button size="sm" variant="outline">
                      Manage Budget
                    </Button>
                    <Button size="sm" variant="outline">
                      Faculty Reports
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
            <CardTitle>Administrative Quick Actions</CardTitle>
            <CardDescription>Frequently used administrative tools</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <UserPlus className="h-5 w-5" />
                <span className="text-sm">Add New User</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <GraduationCap className="h-5 w-5" />
                <span className="text-sm">Manage Courses</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <BarChart3 className="h-5 w-5" />
                <span className="text-sm">Generate Reports</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <Settings className="h-5 w-5" />
                <span className="text-sm">System Settings</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </ERPLayout>
  )
}
