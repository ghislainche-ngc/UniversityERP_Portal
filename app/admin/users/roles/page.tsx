"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Shield, 
  Users, 
  Settings, 
  Eye, 
  Edit, 
  Trash2,
  Plus,
  Search,
  AlertCircle,
  CheckCircle
} from "lucide-react"

export default function RolesPermissionsPage() {
  const [user, setUser] = useState<any>(null)
  const [adminData, setAdminData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedRole, setSelectedRole] = useState<string | null>(null)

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
        pageTitle="Roles & Permissions"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </ERPLayout>
    )
  }

  const roles = [
    {
      id: 'student',
      name: 'Student',
      description: 'Access to courses, grades, fees, and personal information',
      userCount: 3247,
      permissions: {
        'view_courses': true,
        'view_grades': true,
        'view_fees': true,
        'update_profile': true,
        'submit_assignments': true,
        'view_timetable': true,
        'make_payments': true,
        'view_attendance': true
      }
    },
    {
      id: 'instructor',
      name: 'Instructor',
      description: 'Course management, grading, attendance tracking',
      userCount: 156,
      permissions: {
        'manage_courses': true,
        'grade_assignments': true,
        'track_attendance': true,
        'view_student_records': true,
        'create_exams': true,
        'update_syllabus': true,
        'communicate_students': true,
        'generate_reports': true
      }
    },
    {
      id: 'finance',
      name: 'Finance Staff',
      description: 'Fee management, payments, financial reporting',
      userCount: 12,
      permissions: {
        'manage_fees': true,
        'process_payments': true,
        'generate_financial_reports': true,
        'view_payment_history': true,
        'manage_scholarships': true,
        'send_fee_notifications': true,
        'export_financial_data': true,
        'manage_refunds': true
      }
    },
    {
      id: 'hr',
      name: 'HR Staff',
      description: 'Employee management, staff records, hiring processes',
      userCount: 8,
      permissions: {
        'manage_employees': true,
        'view_staff_records': true,
        'process_hiring': true,
        'manage_payroll': true,
        'handle_leave_requests': true,
        'conduct_evaluations': true,
        'manage_benefits': true,
        'generate_hr_reports': true
      }
    },
    {
      id: 'admin',
      name: 'Administrator',
      description: 'Full system access, user management, system oversight',
      userCount: 3,
      permissions: {
        'full_system_access': true,
        'manage_users': true,
        'manage_roles': true,
        'system_configuration': true,
        'view_all_reports': true,
        'manage_departments': true,
        'system_backup': true,
        'audit_logs': true
      }
    }
  ]

  const allPermissions = [
    { id: 'view_courses', name: 'View Courses', category: 'Academic' },
    { id: 'manage_courses', name: 'Manage Courses', category: 'Academic' },
    { id: 'view_grades', name: 'View Grades', category: 'Academic' },
    { id: 'grade_assignments', name: 'Grade Assignments', category: 'Academic' },
    { id: 'track_attendance', name: 'Track Attendance', category: 'Academic' },
    { id: 'view_student_records', name: 'View Student Records', category: 'Academic' },
    { id: 'create_exams', name: 'Create Exams', category: 'Academic' },
    { id: 'update_syllabus', name: 'Update Syllabus', category: 'Academic' },
    { id: 'view_fees', name: 'View Fees', category: 'Financial' },
    { id: 'manage_fees', name: 'Manage Fees', category: 'Financial' },
    { id: 'process_payments', name: 'Process Payments', category: 'Financial' },
    { id: 'generate_financial_reports', name: 'Generate Financial Reports', category: 'Financial' },
    { id: 'view_payment_history', name: 'View Payment History', category: 'Financial' },
    { id: 'manage_scholarships', name: 'Manage Scholarships', category: 'Financial' },
    { id: 'make_payments', name: 'Make Payments', category: 'Financial' },
    { id: 'manage_refunds', name: 'Manage Refunds', category: 'Financial' },
    { id: 'manage_employees', name: 'Manage Employees', category: 'HR' },
    { id: 'view_staff_records', name: 'View Staff Records', category: 'HR' },
    { id: 'process_hiring', name: 'Process Hiring', category: 'HR' },
    { id: 'manage_payroll', name: 'Manage Payroll', category: 'HR' },
    { id: 'handle_leave_requests', name: 'Handle Leave Requests', category: 'HR' },
    { id: 'conduct_evaluations', name: 'Conduct Evaluations', category: 'HR' },
    { id: 'manage_benefits', name: 'Manage Benefits', category: 'HR' },
    { id: 'generate_hr_reports', name: 'Generate HR Reports', category: 'HR' },
    { id: 'update_profile', name: 'Update Profile', category: 'General' },
    { id: 'submit_assignments', name: 'Submit Assignments', category: 'General' },
    { id: 'view_timetable', name: 'View Timetable', category: 'General' },
    { id: 'view_attendance', name: 'View Attendance', category: 'General' },
    { id: 'communicate_students', name: 'Communicate with Students', category: 'General' },
    { id: 'generate_reports', name: 'Generate Reports', category: 'General' },
    { id: 'send_fee_notifications', name: 'Send Fee Notifications', category: 'General' },
    { id: 'export_financial_data', name: 'Export Financial Data', category: 'General' },
    { id: 'full_system_access', name: 'Full System Access', category: 'System' },
    { id: 'manage_users', name: 'Manage Users', category: 'System' },
    { id: 'manage_roles', name: 'Manage Roles', category: 'System' },
    { id: 'system_configuration', name: 'System Configuration', category: 'System' },
    { id: 'view_all_reports', name: 'View All Reports', category: 'System' },
    { id: 'manage_departments', name: 'Manage Departments', category: 'System' },
    { id: 'system_backup', name: 'System Backup', category: 'System' },
    { id: 'audit_logs', name: 'Audit Logs', category: 'System' }
  ]

  const filteredRoles = roles.filter(role => 
    role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    role.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const permissionsByCategory = allPermissions.reduce((acc, permission) => {
    if (!acc[permission.category]) {
      acc[permission.category] = []
    }
    acc[permission.category].push(permission)
    return acc
  }, {} as Record<string, typeof allPermissions>)

  return (
    <ERPLayout
      userRole="admin"
      userName={adminData?.full_name || user?.email?.split("@")[0] || "Admin"}
      userEmail={user?.email || ""}
      pageTitle="Roles & Permissions"
    >
      <div className="space-y-6">
        {message && (
          <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
            {message.type === 'error' ? <AlertCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="roles" className="space-y-4">
          <TabsList>
            <TabsTrigger value="roles">Role Management</TabsTrigger>
            <TabsTrigger value="permissions">Permission Matrix</TabsTrigger>
            <TabsTrigger value="audit">Audit Log</TabsTrigger>
          </TabsList>

          <TabsContent value="roles" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search roles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Role
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredRoles.map((role) => (
                <Card key={role.id} className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setSelectedRole(role.id)}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield className="h-5 w-5 text-primary" />
                        <CardTitle className="text-lg">{role.name}</CardTitle>
                      </div>
                      <Badge variant="secondary">{role.userCount} users</Badge>
                    </div>
                    <CardDescription>{role.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {Object.keys(role.permissions).length} permissions
                      </span>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Edit className="h-3 w-3" />
                        </Button>
                        {role.id !== 'admin' && (
                          <Button size="sm" variant="outline">
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="permissions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Permission Matrix</CardTitle>
                <CardDescription>
                  View and manage permissions for each role across different categories
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {Object.entries(permissionsByCategory).map(([category, permissions]) => (
                    <div key={category}>
                      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <Settings className="h-4 w-4" />
                        {category} Permissions
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left p-2 font-medium">Permission</th>
                              {roles.map(role => (
                                <th key={role.id} className="text-center p-2 font-medium min-w-[100px]">
                                  {role.name}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {permissions.map(permission => (
                              <tr key={permission.id} className="border-b hover:bg-muted/50">
                                <td className="p-2">
                                  <div>
                                    <div className="font-medium">{permission.name}</div>
                                    <div className="text-sm text-muted-foreground">{permission.id}</div>
                                  </div>
                                </td>
                                {roles.map(role => (
                                  <td key={`${role.id}-${permission.id}`} className="p-2 text-center">
                                    <Switch
                                      checked={role.permissions[permission.id] || false}
                                      disabled={role.id === 'admin'} // Admin always has all permissions
                                    />
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Role & Permission Audit Log</CardTitle>
                <CardDescription>
                  Track changes to roles and permissions for security and compliance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      id: 1,
                      action: 'Role Created',
                      details: 'Created new role: Teaching Assistant',
                      user: 'Admin User',
                      timestamp: '2024-01-15 14:30:00',
                      type: 'create'
                    },
                    {
                      id: 2,
                      action: 'Permission Modified',
                      details: 'Added "manage_courses" permission to Instructor role',
                      user: 'Admin User',
                      timestamp: '2024-01-15 13:15:00',
                      type: 'modify'
                    },
                    {
                      id: 3,
                      action: 'User Role Changed',
                      details: 'Changed user john.doe@university.edu from Student to Instructor',
                      user: 'Admin User',
                      timestamp: '2024-01-15 11:45:00',
                      type: 'modify'
                    },
                    {
                      id: 4,
                      action: 'Permission Removed',
                      details: 'Removed "system_backup" permission from HR role',
                      user: 'Super Admin',
                      timestamp: '2024-01-14 16:20:00',
                      type: 'remove'
                    }
                  ].map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant={
                            log.type === 'create' ? 'default' :
                            log.type === 'modify' ? 'secondary' : 'destructive'
                          }>
                            {log.action}
                          </Badge>
                          <span className="font-medium">{log.details}</span>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          By {log.user} • {log.timestamp}
                        </div>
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