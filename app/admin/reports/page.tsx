"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, TrendingDown, Users, BookOpen, DollarSign, Download, FileText } from "lucide-react"

export default function ReportsAnalytics() {
  const [user, setUser] = useState<any>(null)
  const [adminData, setAdminData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/auth/login')
        return
      }

      setUser(user)

      try {
        const response = await fetch('/api/auth/profile')
        if (response.ok) {
          const profile = await response.json()
          if (profile.role !== 'admin') {
            router.push('/dashboard')
            return
          }
          setAdminData(profile)
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
        router.push('/auth/login')
        return
      }

      setLoading(false)
    }

    getUser()
  }, [router, supabase.auth])

  if (loading) {
    return (
      <ERPLayout
        userRole="admin"
        userName="Loading..."
        userEmail=""
        pageTitle="Reports & Analytics"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </ERPLayout>
    )
  }

  const enrollmentData = [
    { month: "Jan", students: 2400, courses: 45 },
    { month: "Feb", students: 2600, courses: 48 },
    { month: "Mar", students: 2800, courses: 52 },
    { month: "Apr", students: 3000, courses: 55 },
    { month: "May", students: 3200, courses: 58 },
    { month: "Jun", students: 3400, courses: 60 },
  ]

  const revenueData = [
    { month: "Jan", revenue: 450000, expenses: 320000 },
    { month: "Feb", revenue: 480000, expenses: 340000 },
    { month: "Mar", revenue: 520000, expenses: 360000 },
    { month: "Apr", revenue: 550000, expenses: 380000 },
    { month: "May", revenue: 580000, expenses: 400000 },
    { month: "Jun", revenue: 620000, expenses: 420000 },
  ]

  const departmentData = [
    { name: "Computer Science", students: 450, color: "#0088FE" },
    { name: "Mathematics", students: 320, color: "#00C49F" },
    { name: "English", students: 280, color: "#FFBB28" },
    { name: "Physics", students: 180, color: "#FF8042" },
    { name: "Chemistry", students: 220, color: "#8884D8" },
  ]

  const performanceMetrics = [
    { metric: "Student Retention Rate", value: "94.2%", change: "+2.1%", trend: "up" },
    { metric: "Course Completion Rate", value: "89.7%", change: "+1.8%", trend: "up" },
    { metric: "Faculty Satisfaction", value: "4.6/5", change: "+0.2", trend: "up" },
    { metric: "Average GPA", value: "3.42", change: "-0.05", trend: "down" },
  ]

  const reports = [
    { name: "Monthly Enrollment Report", type: "Academic", date: "2024-03-01", status: "Generated" },
    { name: "Financial Summary Q1", type: "Financial", date: "2024-03-31", status: "Generated" },
    { name: "Faculty Performance Review", type: "HR", date: "2024-03-15", status: "In Progress" },
    { name: "Student Satisfaction Survey", type: "Academic", date: "2024-03-20", status: "Scheduled" },
  ]

  return (
    <ERPLayout
      userRole="admin"
      userName={adminData?.full_name || user?.email?.split("@")[0] || "Admin"}
      userEmail={user?.email || ""}
      pageTitle="Reports & Analytics"
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {performanceMetrics.map((metric, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{metric.metric}</CardTitle>
                {metric.trend === "up" ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metric.value}</div>
                <p className={`text-xs ${metric.trend === "up" ? "text-green-500" : "text-red-500"}`}>
                  {metric.change} from last period
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="academic" className="space-y-6">
          <TabsList>
            <TabsTrigger value="academic">Academic Analytics</TabsTrigger>
            <TabsTrigger value="financial">Financial Reports</TabsTrigger>
            <TabsTrigger value="operational">Operational Metrics</TabsTrigger>
            <TabsTrigger value="custom">Custom Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="academic" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Enrollment Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={enrollmentData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="students" stroke="#2563eb" strokeWidth={2} />
                      <Line type="monotone" dataKey="courses" stroke="#dc2626" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Students by Department</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={departmentData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }: { name?: string; percent?: number }) => `${name || ''} ${((percent || 0) * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="students"
                      >
                        {departmentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Academic Performance Overview</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Select>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select semester" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="spring2024">Spring 2024</SelectItem>
                        <SelectItem value="fall2023">Fall 2023</SelectItem>
                        <SelectItem value="spring2023">Spring 2023</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-blue-500" />
                      <span className="text-sm font-medium">Total Students</span>
                    </div>
                    <div className="text-2xl font-bold">3,456</div>
                    <p className="text-xs text-muted-foreground">+8.2% from last semester</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <BookOpen className="h-4 w-4 text-green-500" />
                      <span className="text-sm font-medium">Active Courses</span>
                    </div>
                    <div className="text-2xl font-bold">156</div>
                    <p className="text-xs text-muted-foreground">+12 new courses</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-4 w-4 text-purple-500" />
                      <span className="text-sm font-medium">Graduation Rate</span>
                    </div>
                    <div className="text-2xl font-bold">87.3%</div>
                    <p className="text-xs text-muted-foreground">+3.1% improvement</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="financial" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue vs Expenses</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#2563eb" />
                    <Bar dataKey="expenses" fill="#dc2626" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1,600,000,000 FCFA</div>
                  <p className="text-xs text-muted-foreground">+12.5% from last quarter</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Operating Expenses</CardTitle>
                  <TrendingDown className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1,050,000,000 FCFA</div>
                  <p className="text-xs text-muted-foreground">-3.2% from last quarter</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">550,000,000 FCFA</div>
                  <p className="text-xs text-muted-foreground">+18.7% from last quarter</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="operational" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>System Usage Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Daily Active Users</span>
                    <span className="font-semibold">2,847</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Average Session Duration</span>
                    <span className="font-semibold">24 min</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">System Uptime</span>
                    <span className="font-semibold">99.8%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Support Tickets</span>
                    <span className="font-semibold">12 open</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Resource Utilization</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Classroom Utilization</span>
                    <span className="font-semibold">78%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Library Resources</span>
                    <span className="font-semibold">92%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Lab Equipment</span>
                    <span className="font-semibold">65%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Parking Spaces</span>
                    <span className="font-semibold">84%</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="custom" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Generated Reports</CardTitle>
                  <Button>
                    <FileText className="h-4 w-4 mr-2" />
                    Create Report
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reports.map((report, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <h4 className="font-semibold">{report.name}</h4>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{report.type}</Badge>
                          <span className="text-sm text-muted-foreground">Generated on {report.date}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={report.status === "Generated" ? "secondary" : "default"}>{report.status}</Badge>
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}
