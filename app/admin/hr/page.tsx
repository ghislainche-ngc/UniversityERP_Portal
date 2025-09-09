"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users, 
  UserPlus, 
  Calendar, 
  DollarSign, 
  FileText, 
  Award,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  Edit,
  MoreHorizontal
} from "lucide-react"

export default function AdminHRPage() {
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
        pageTitle="HR & Administration"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </ERPLayout>
    )
  }

  const hrMetrics = [
    {
      title: "Total Employees",
      value: "342",
      change: "+12",
      icon: Users,
      trend: "up"
    },
    {
      title: "Active Recruitments",
      value: "8",
      change: "+3",
      icon: UserPlus,
      trend: "up"
    },
    {
      title: "Pending Leave Requests",
      value: "15",
      change: "-5",
      icon: Calendar,
      trend: "down"
    },
    {
      title: "Monthly Payroll",
      value: "142,375,000 FCFA",
      change: "+2.1%",
      icon: DollarSign,
      trend: "up"
    }
  ]

  const employees = [
    {
      id: "EMP001",
      name: "Dr. Sarah Johnson",
      email: "sarah.johnson@university.edu",
      department: "Computer Science",
      position: "Professor",
      hireDate: "2019-08-15",
      salary: "42,500,000 FCFA",
      status: "Active"
    },
    {
      id: "EMP002",
      name: "Michael Chen",
      email: "michael.chen@university.edu",
      department: "Finance",
      position: "Finance Manager",
      hireDate: "2021-03-10",
      salary: "32,500,000 FCFA",
      status: "Active"
    },
    {
      id: "EMP003",
      name: "Emily Rodriguez",
      email: "emily.rodriguez@university.edu",
      department: "HR",
      position: "HR Specialist",
      hireDate: "2020-11-22",
      salary: "27,500,000 FCFA",
      status: "Active"
    },
    {
      id: "EMP004",
      name: "David Wilson",
      email: "david.wilson@university.edu",
      department: "Mathematics",
      position: "Associate Professor",
      hireDate: "2018-01-08",
      salary: "39,000,000 FCFA",
      status: "On Leave"
    },
    {
      id: "EMP005",
      name: "Lisa Thompson",
      email: "lisa.thompson@university.edu",
      department: "Administration",
      position: "Administrative Assistant",
      hireDate: "2022-06-15",
      salary: "21,000,000 FCFA",
      status: "Active"
    }
  ]

  const leaveRequests = [
    {
      id: "LR001",
      employee: "Dr. Sarah Johnson",
      type: "Annual Leave",
      startDate: "2024-02-15",
      endDate: "2024-02-20",
      days: 5,
      status: "Pending",
      reason: "Family vacation"
    },
    {
      id: "LR002",
      employee: "Michael Chen",
      type: "Sick Leave",
      startDate: "2024-01-22",
      endDate: "2024-01-24",
      days: 3,
      status: "Approved",
      reason: "Medical appointment"
    },
    {
      id: "LR003",
      employee: "Emily Rodriguez",
      type: "Personal Leave",
      startDate: "2024-02-10",
      endDate: "2024-02-12",
      days: 2,
      status: "Pending",
      reason: "Personal matters"
    }
  ]

  const recruitments = [
    {
      id: "REC001",
      position: "Assistant Professor - Physics",
      department: "Physics",
      applicants: 24,
      status: "Interview Phase",
      deadline: "2024-03-15",
      priority: "High"
    },
    {
      id: "REC002",
      position: "IT Support Specialist",
      department: "IT Services",
      applicants: 18,
      status: "Application Review",
      deadline: "2024-02-28",
      priority: "Medium"
    },
    {
      id: "REC003",
      position: "Library Assistant",
      department: "Library",
      applicants: 12,
      status: "Posted",
      deadline: "2024-02-20",
      priority: "Low"
    }
  ]

  return (
    <ERPLayout
      userRole="admin"
      userName={adminData?.full_name || user?.email?.split("@")[0] || "Admin"}
      userEmail={user?.email || ""}
      pageTitle="HR & Administration"
    >
      <div className="space-y-6">
        {/* HR Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {hrMetrics.map((metric, index) => {
            const Icon = metric.icon
            return (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metric.value}</div>
                  <p className={`text-xs ${
                    metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {metric.change} from last month
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Tabs defaultValue="employees" className="space-y-4">
          <TabsList>
            <TabsTrigger value="employees">Employee Management</TabsTrigger>
            <TabsTrigger value="leave">Leave Management</TabsTrigger>
            <TabsTrigger value="recruitment">Recruitment</TabsTrigger>
            <TabsTrigger value="payroll">Payroll</TabsTrigger>
          </TabsList>

          <TabsContent value="employees" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Employee Directory</CardTitle>
                    <CardDescription>Manage all university employees and staff</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-2" />
                      Filter
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Employee
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search employees..." className="pl-10" />
                  </div>
                  <div className="space-y-2">
                    {employees.map((employee) => (
                      <div key={employee.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <div>
                              <p className="font-medium">{employee.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {employee.email} • {employee.id}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-medium">{employee.position}</p>
                            <p className="text-sm text-muted-foreground">{employee.department}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{employee.salary}</p>
                            <p className="text-sm text-muted-foreground">Since {employee.hireDate}</p>
                          </div>
                          <Badge variant={employee.status === 'Active' ? 'default' : 'secondary'}>
                            {employee.status}
                          </Badge>
                          <div className="flex gap-1">
                            <Button size="sm" variant="outline">
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <MoreHorizontal className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leave" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Leave Requests</CardTitle>
                    <CardDescription>Review and manage employee leave requests</CardDescription>
                  </div>
                  <Button>
                    <Calendar className="h-4 w-4 mr-2" />
                    Leave Calendar
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leaveRequests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-4">
                          <div>
                            <p className="font-medium">{request.employee}</p>
                            <p className="text-sm text-muted-foreground">
                              {request.id} • {request.type}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-medium">{request.startDate} - {request.endDate}</p>
                          <p className="text-sm text-muted-foreground">{request.days} days</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm">{request.reason}</p>
                        </div>
                        <Badge variant={
                          request.status === 'Approved' ? 'default' :
                          request.status === 'Pending' ? 'secondary' : 'destructive'
                        }>
                          {request.status}
                        </Badge>
                        {request.status === 'Pending' && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="default">
                              Approve
                            </Button>
                            <Button size="sm" variant="outline">
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recruitment" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Active Recruitments</CardTitle>
                    <CardDescription>Manage job postings and recruitment processes</CardDescription>
                  </div>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Job Posting
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recruitments.map((recruitment) => (
                    <div key={recruitment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-4">
                          <div>
                            <p className="font-medium">{recruitment.position}</p>
                            <p className="text-sm text-muted-foreground">
                              {recruitment.id} • {recruitment.department}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-medium">{recruitment.applicants} applicants</p>
                          <p className="text-sm text-muted-foreground">Deadline: {recruitment.deadline}</p>
                        </div>
                        <Badge variant={
                          recruitment.priority === 'High' ? 'destructive' :
                          recruitment.priority === 'Medium' ? 'secondary' : 'default'
                        }>
                          {recruitment.priority}
                        </Badge>
                        <Badge variant="outline">
                          {recruitment.status}
                        </Badge>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Edit className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payroll" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Payroll Management</CardTitle>
                  <CardDescription>Process and manage employee payroll</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button className="w-full justify-start">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Process Monthly Payroll
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <FileText className="h-4 w-4 mr-2" />
                    Generate Payslips
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Award className="h-4 w-4 mr-2" />
                    Manage Benefits
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export Payroll Data
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payroll Summary</CardTitle>
                  <CardDescription>Current month payroll overview</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total Employees:</span>
                      <span className="font-medium">342</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Gross Payroll:</span>
                      <span className="font-medium">142,375,000 FCFA</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Deductions:</span>
                      <span className="font-medium">21,356,000 FCFA</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Benefits:</span>
                      <span className="font-medium">14,237,500 FCFA</span>
                    </div>
                    <hr />
                    <div className="flex justify-between font-semibold">
                      <span>Net Payroll:</span>
                      <span>135,256,500 FCFA</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}