"use client"

import { useEffect, useState } from "react"
import { createClient } from '@/lib/supabase/client'
import { useRouter } from "next/navigation"
import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, DollarSign, Calendar, Building, AlertTriangle, CheckCircle } from "lucide-react"

export default function HRDashboard() {
  const [user, setUser] = useState<any>(null)
  const [hrData, setHrData] = useState<any>(null)
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const fetchUserAndProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          router.push('/auth/login')
          return
        }
        setUser(user)

        // Fetch HR staff profile
        const { data: hrProfile } = await supabase
          .from('hr_staff')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (!hrProfile) {
          router.push('/unauthorized')
          return
        }
        setHrData(hrProfile)

        // Fetch dashboard data
        await fetchDashboardData()
      } catch (error) {
        console.error('Error fetching user data:', error)
        router.push('/auth/login')
      } finally {
        setLoading(false)
      }
    }

    fetchUserAndProfile()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/hr/dashboard')
      if (response.ok) {
        const data = await response.json()
        setDashboardData(data)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    }
  }

  if (loading) {
    return (
      <ERPLayout
        userRole="hr"
        userName="Loading..."
        userEmail=""
        pageTitle="HR Dashboard"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading dashboard...</div>
        </div>
      </ERPLayout>
    )
  }
  const hrMetrics = dashboardData?.metrics ? [
    { label: "Total Employees", value: dashboardData.metrics.total_employees?.toString(), change: `${dashboardData.metrics.employee_change > 0 ? '+' : ''}${dashboardData.metrics.employee_change}`, trend: dashboardData.metrics.employee_change > 0 ? "up" : "down", icon: Users },
    { label: "Monthly Payroll", value: `${dashboardData.metrics.monthly_payroll?.toLocaleString('en-US', { style: 'currency', currency: 'XAF' })}`, change: `${dashboardData.metrics.payroll_change > 0 ? '+' : ''}${dashboardData.metrics.payroll_change}%`, trend: dashboardData.metrics.payroll_change > 0 ? "up" : "down", icon: DollarSign },
    { label: "Pending Leave", value: dashboardData.metrics.pending_leave?.toString(), change: `${dashboardData.metrics.leave_change > 0 ? '+' : ''}${dashboardData.metrics.leave_change}`, trend: dashboardData.metrics.leave_change < 0 ? "up" : "down", icon: Calendar },
    { label: "Open Positions", value: dashboardData.metrics.open_positions?.toString(), change: `${dashboardData.metrics.position_change > 0 ? '+' : ''}${dashboardData.metrics.position_change}`, trend: dashboardData.metrics.position_change > 0 ? "up" : "down", icon: Building },
  ] : [
    { label: "Total Employees", value: "334", change: "+20", trend: "up", icon: Users },
    { label: "Monthly Payroll", value: "600,000,000 FCFA", change: "+5.2%", trend: "up", icon: DollarSign },
    { label: "Pending Leave", value: "23", change: "-3", trend: "down", icon: Calendar },
    { label: "Open Positions", value: "12", change: "+4", trend: "up", icon: Building },
  ]

  const recentHRActivities = [
    { action: "New employee onboarded", employee: "Dr. Jennifer Wilson", time: "2 hours ago", type: "onboarding" },
    { action: "Leave request approved", employee: "Mark Thompson", time: "4 hours ago", type: "leave" },
    { action: "Payroll processed", employee: "HR System", time: "1 day ago", type: "payroll" },
    { action: "Performance review completed", employee: "Sarah Davis", time: "2 days ago", type: "review" },
    { action: "Training session scheduled", employee: "IT Department", time: "3 days ago", type: "training" },
  ]

  const pendingLeaveRequests = [
    { employee: "Dr. Michael Brown", type: "Vacation", days: 5, startDate: "2024-01-20", status: "pending" },
    { employee: "Lisa Johnson", type: "Sick Leave", days: 2, startDate: "2024-01-18", status: "pending" },
    { employee: "Robert Wilson", type: "Personal", days: 3, startDate: "2024-01-25", status: "pending" },
    { employee: "Emily Davis", type: "Maternity", days: 90, startDate: "2024-02-01", status: "pending" },
  ]

  const departmentStaffing = [
    { department: "Computer Science", total: 28, present: 26, onLeave: 2, utilization: 93 },
    { department: "Mathematics", total: 22, present: 21, onLeave: 1, utilization: 95 },
    { department: "Physics", total: 18, present: 16, onLeave: 2, utilization: 89 },
    { department: "Administration", total: 45, present: 42, onLeave: 3, utilization: 93 },
    { department: "Finance", total: 15, present: 14, onLeave: 1, utilization: 93 },
  ]

  const upcomingEvents = [
    { event: "New Employee Orientation", date: "2024-01-18", attendees: 8, type: "orientation" },
    { event: "Monthly All-Hands Meeting", date: "2024-01-22", attendees: 334, type: "meeting" },
    { event: "Performance Review Deadline", date: "2024-01-25", attendees: 45, type: "deadline" },
    { event: "Benefits Enrollment Period", date: "2024-02-01", attendees: 334, type: "enrollment" },
  ]

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "onboarding":
        return <Users className="h-4 w-4 text-green-600" />
      case "leave":
        return <Calendar className="h-4 w-4 text-blue-600" />
      case "payroll":
        return <DollarSign className="h-4 w-4 text-yellow-600" />
      case "review":
        return <CheckCircle className="h-4 w-4 text-purple-600" />
      case "training":
        return <Building className="h-4 w-4 text-orange-600" />
      default:
        return <CheckCircle className="h-4 w-4 text-gray-600" />
    }
  }

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case "Vacation":
        return "default"
      case "Sick Leave":
        return "destructive"
      case "Personal":
        return "secondary"
      case "Maternity":
        return "outline"
      default:
        return "outline"
    }
  }

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case "orientation":
        return "default"
      case "meeting":
        return "secondary"
      case "deadline":
        return "destructive"
      case "enrollment":
        return "outline"
      default:
        return "outline"
    }
  }

  return (
    <ERPLayout userRole="hr" userName={hrData?.full_name || user?.email?.split("@")[0] || "HR Staff"} userEmail={user?.email || ""} pageTitle="HR Dashboard">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Welcome back, {hrData?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "HR Staff"}!</h2>
            <p className="text-muted-foreground">Here's your HR overview for today.</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Current Period</p>
            <p className="font-semibold">January 2024</p>
          </div>
        </div>

        {/* HR Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {hrMetrics.map((metric, index) => {
            const Icon = metric.icon
            return (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{metric.value}</div>
                  <p
                    className={`text-xs ${
                      metric.trend === "up" ? "text-green-600" : "text-red-600"
                    } flex items-center gap-1`}
                  >
                    {metric.change} from last month
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent HR Activities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Recent HR Activities
              </CardTitle>
              <CardDescription>Latest HR activities and updates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentHRActivities.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    {getActivityIcon(activity.type)}
                    <div className="space-y-1">
                      <p className="font-medium text-sm">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.employee}</p>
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

          {/* Pending Leave Requests */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Pending Leave Requests
              </CardTitle>
              <CardDescription>Leave requests awaiting approval</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingLeaveRequests.map((request, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{request.employee}</p>
                    <p className="text-xs text-muted-foreground">
                      {request.days} days • Starting {request.startDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getLeaveTypeColor(request.type)} className="text-xs">
                      {request.type}
                    </Badge>
                    <Button size="sm" variant="outline">
                      Review
                    </Button>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full bg-transparent">
                View All Requests
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Department Staffing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Department Staffing Overview
            </CardTitle>
            <CardDescription>Current staffing levels across departments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {departmentStaffing.map((dept, index) => (
                <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="space-y-1">
                    <p className="font-medium">{dept.department}</p>
                    <p className="text-sm text-muted-foreground">
                      {dept.present} present • {dept.onLeave} on leave
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-medium">{dept.total} Total</p>
                      <p className="text-xs text-muted-foreground">{dept.utilization}% Utilization</p>
                    </div>
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: `${dept.utilization}%` }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming HR Events
            </CardTitle>
            <CardDescription>Important dates and events to remember</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingEvents.map((event, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                <div className="space-y-1">
                  <p className="font-medium text-sm">{event.event}</p>
                  <p className="text-xs text-muted-foreground">
                    {event.date} • {event.attendees} attendees
                  </p>
                </div>
                <Badge variant={getEventTypeColor(event.type)} className="text-xs">
                  {event.type}
                </Badge>
              </div>
            ))}
            <Button variant="outline" className="w-full bg-transparent">
              View Calendar
            </Button>
          </CardContent>
        </Card>
      </div>
    </ERPLayout>
  )
}
