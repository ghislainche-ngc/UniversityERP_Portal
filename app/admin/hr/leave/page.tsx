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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  Edit,
  MoreHorizontal,
  Users,
  FileText
} from "lucide-react"

interface LeaveRequest {
  id: string
  employeeId: string
  employeeName: string
  department: string
  leaveType: string
  startDate: string
  endDate: string
  days: number
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  appliedDate: string
  approvedBy?: string
  approvedDate?: string
}

interface LeaveBalance {
  employeeId: string
  employeeName: string
  department: string
  annualLeave: { used: number; total: number }
  sickLeave: { used: number; total: number }
  personalLeave: { used: number; total: number }
  maternityLeave: { used: number; total: number }
}

export default function AdminLeaveManagementPage() {
  const [user, setUser] = useState<any>(null)
  const [adminData, setAdminData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("requests")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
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
        pageTitle="Leave Management"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </ERPLayout>
    )
  }

  // Mock data for leave requests
  const leaveRequests: LeaveRequest[] = [
    {
      id: "LR001",
      employeeId: "EMP001",
      employeeName: "Jean Dupont",
      department: "Computer Science",
      leaveType: "Annual Leave",
      startDate: "2024-02-15",
      endDate: "2024-02-20",
      days: 6,
      reason: "Family vacation",
      status: "pending",
      appliedDate: "2024-01-28"
    },
    {
      id: "LR002",
      employeeId: "EMP002",
      employeeName: "Marie Martin",
      department: "Mathematics",
      leaveType: "Sick Leave",
      startDate: "2024-02-10",
      endDate: "2024-02-12",
      days: 3,
      reason: "Medical treatment",
      status: "approved",
      appliedDate: "2024-02-08",
      approvedBy: "Dr. Admin",
      approvedDate: "2024-02-09"
    },
    {
      id: "LR003",
      employeeId: "EMP003",
      employeeName: "Pierre Durand",
      department: "Physics",
      leaveType: "Personal Leave",
      startDate: "2024-02-25",
      endDate: "2024-02-25",
      days: 1,
      reason: "Personal matters",
      status: "rejected",
      appliedDate: "2024-02-20",
      approvedBy: "Dr. Admin",
      approvedDate: "2024-02-22"
    }
  ]

  // Mock data for leave balances
  const leaveBalances: LeaveBalance[] = [
    {
      employeeId: "EMP001",
      employeeName: "Jean Dupont",
      department: "Computer Science",
      annualLeave: { used: 8, total: 25 },
      sickLeave: { used: 2, total: 10 },
      personalLeave: { used: 1, total: 5 },
      maternityLeave: { used: 0, total: 90 }
    },
    {
      employeeId: "EMP002",
      employeeName: "Marie Martin",
      department: "Mathematics",
      annualLeave: { used: 12, total: 25 },
      sickLeave: { used: 5, total: 10 },
      personalLeave: { used: 2, total: 5 },
      maternityLeave: { used: 0, total: 90 }
    },
    {
      employeeId: "EMP003",
      employeeName: "Pierre Durand",
      department: "Physics",
      annualLeave: { used: 15, total: 25 },
      sickLeave: { used: 1, total: 10 },
      personalLeave: { used: 0, total: 5 },
      maternityLeave: { used: 0, total: 0 }
    }
  ]

  const leaveMetrics = [
    {
      title: "Pending Requests",
      value: leaveRequests.filter(req => req.status === 'pending').length.toString(),
      change: "+2",
      icon: Clock,
      trend: "up" as const
    },
    {
      title: "Approved This Month",
      value: leaveRequests.filter(req => req.status === 'approved').length.toString(),
      change: "+5",
      icon: CheckCircle,
      trend: "up" as const
    },
    {
      title: "Total Employees",
      value: leaveBalances.length.toString(),
      change: "0",
      icon: Users,
      trend: "neutral" as const
    },
    {
      title: "Average Leave Usage",
      value: "45%",
      change: "+3%",
      icon: Calendar,
      trend: "up" as const
    }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600 border-yellow-600">Pending</Badge>
      case 'approved':
        return <Badge variant="outline" className="text-green-600 border-green-600">Approved</Badge>
      case 'rejected':
        return <Badge variant="outline" className="text-red-600 border-red-600">Rejected</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  const handleApproveRequest = (requestId: string) => {
    // In a real app, this would make an API call
    console.log('Approving request:', requestId)
  }

  const handleRejectRequest = (requestId: string) => {
    // In a real app, this would make an API call
    console.log('Rejecting request:', requestId)
  }

  const filteredRequests = leaveRequests.filter(request => {
    const matchesSearch = request.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.department.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <ERPLayout
      userRole="admin"
      userName={adminData?.full_name || "Admin"}
      userEmail={adminData?.email || "admin@university.edu"}
      pageTitle="Leave Management"
    >
      <div className="space-y-6">
        {/* Metrics Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {leaveMetrics.map((metric, index) => {
            const Icon = metric.icon
            return (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metric.value}</div>
                  <p className="text-xs text-muted-foreground">
                    <span className={metric.trend === 'up' ? 'text-green-600' : metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'}>
                      {metric.change}
                    </span>
                    {" from last month"}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader>
            <CardTitle>Leave Management</CardTitle>
            <CardDescription>
              Manage employee leave requests and track leave balances
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList>
                <TabsTrigger value="requests">Leave Requests</TabsTrigger>
                <TabsTrigger value="balances">Leave Balances</TabsTrigger>
                <TabsTrigger value="policies">Leave Policies</TabsTrigger>
              </TabsList>

              <TabsContent value="requests" className="space-y-4">
                {/* Search and Filter */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search employees..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-8 w-64"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </div>

                {/* Leave Requests Table */}
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Leave Type</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Days</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Applied Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell className="font-medium">{request.employeeName}</TableCell>
                          <TableCell>{request.department}</TableCell>
                          <TableCell>{request.leaveType}</TableCell>
                          <TableCell>
                            {new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{request.days}</TableCell>
                          <TableCell>{getStatusBadge(request.status)}</TableCell>
                          <TableCell>{new Date(request.appliedDate).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end space-x-2">
                              {request.status === 'pending' && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-green-600 border-green-600 hover:bg-green-50"
                                    onClick={() => handleApproveRequest(request.id)}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-red-600 border-red-600 hover:bg-red-50"
                                    onClick={() => handleRejectRequest(request.id)}
                                  >
                                    <XCircle className="h-4 w-4 mr-1" />
                                    Reject
                                  </Button>
                                </>
                              )}
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Leave Request Details</DialogTitle>
                                    <DialogDescription>
                                      Request ID: {request.id}
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <Label className="text-sm font-medium">Employee</Label>
                                        <p className="text-sm text-muted-foreground">{request.employeeName}</p>
                                      </div>
                                      <div>
                                        <Label className="text-sm font-medium">Department</Label>
                                        <p className="text-sm text-muted-foreground">{request.department}</p>
                                      </div>
                                      <div>
                                        <Label className="text-sm font-medium">Leave Type</Label>
                                        <p className="text-sm text-muted-foreground">{request.leaveType}</p>
                                      </div>
                                      <div>
                                        <Label className="text-sm font-medium">Duration</Label>
                                        <p className="text-sm text-muted-foreground">{request.days} days</p>
                                      </div>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium">Reason</Label>
                                      <p className="text-sm text-muted-foreground mt-1">{request.reason}</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium">Status</Label>
                                      <div className="mt-1">{getStatusBadge(request.status)}</div>
                                    </div>
                                    {request.approvedBy && (
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <Label className="text-sm font-medium">Approved By</Label>
                                          <p className="text-sm text-muted-foreground">{request.approvedBy}</p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium">Approved Date</Label>
                                          <p className="text-sm text-muted-foreground">
                                            {request.approvedDate ? new Date(request.approvedDate).toLocaleDateString() : 'N/A'}
                                          </p>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>

              <TabsContent value="balances" className="space-y-4">
                {/* Leave Balances Table */}
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Annual Leave</TableHead>
                        <TableHead>Sick Leave</TableHead>
                        <TableHead>Personal Leave</TableHead>
                        <TableHead>Maternity Leave</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaveBalances.map((balance) => (
                        <TableRow key={balance.employeeId}>
                          <TableCell className="font-medium">{balance.employeeName}</TableCell>
                          <TableCell>{balance.department}</TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm">{balance.annualLeave.used}/{balance.annualLeave.total}</span>
                              <div className="w-16 h-2 bg-gray-200 rounded-full">
                                <div 
                                  className="h-2 bg-blue-500 rounded-full" 
                                  style={{ width: `${(balance.annualLeave.used / balance.annualLeave.total) * 100}%` }}
                                />
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm">{balance.sickLeave.used}/{balance.sickLeave.total}</span>
                              <div className="w-16 h-2 bg-gray-200 rounded-full">
                                <div 
                                  className="h-2 bg-red-500 rounded-full" 
                                  style={{ width: `${(balance.sickLeave.used / balance.sickLeave.total) * 100}%` }}
                                />
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm">{balance.personalLeave.used}/{balance.personalLeave.total}</span>
                              <div className="w-16 h-2 bg-gray-200 rounded-full">
                                <div 
                                  className="h-2 bg-green-500 rounded-full" 
                                  style={{ width: `${(balance.personalLeave.used / balance.personalLeave.total) * 100}%` }}
                                />
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm">{balance.maternityLeave.used}/{balance.maternityLeave.total}</span>
                              <div className="w-16 h-2 bg-gray-200 rounded-full">
                                <div 
                                  className="h-2 bg-purple-500 rounded-full" 
                                  style={{ width: balance.maternityLeave.total > 0 ? `${(balance.maternityLeave.used / balance.maternityLeave.total) * 100}%` : '0%' }}
                                />
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>

              <TabsContent value="policies" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Annual Leave Policy</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-sm text-muted-foreground">• 25 days per year for full-time employees</p>
                      <p className="text-sm text-muted-foreground">• Prorated for part-time employees</p>
                      <p className="text-sm text-muted-foreground">• Maximum 5 days carryover to next year</p>
                      <p className="text-sm text-muted-foreground">• Minimum 2 weeks notice required</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Sick Leave Policy</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-sm text-muted-foreground">• 10 days per year</p>
                      <p className="text-sm text-muted-foreground">• Medical certificate required for 3+ days</p>
                      <p className="text-sm text-muted-foreground">• No carryover to next year</p>
                      <p className="text-sm text-muted-foreground">• Immediate notification required</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Personal Leave Policy</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-sm text-muted-foreground">• 5 days per year</p>
                      <p className="text-sm text-muted-foreground">• 48 hours notice required</p>
                      <p className="text-sm text-muted-foreground">• Subject to manager approval</p>
                      <p className="text-sm text-muted-foreground">• No carryover to next year</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Maternity Leave Policy</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-sm text-muted-foreground">• 90 days for female employees</p>
                      <p className="text-sm text-muted-foreground">• Medical certificate required</p>
                      <p className="text-sm text-muted-foreground">• 30 days notice preferred</p>
                      <p className="text-sm text-muted-foreground">• Job protection guaranteed</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </ERPLayout>
  )
}