"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  UserPlus, 
  GraduationCap, 
  Users, 
  Building, 
  DollarSign,
  AlertCircle,
  CheckCircle
} from "lucide-react"

export default function RegisterUserPage() {
  const [user, setUser] = useState<any>(null)
  const [adminData, setAdminData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    role: '',
    phone: '',
    address: '',
    dateOfBirth: '',
    // Student specific
    studentId: '',
    program: '',
    semester: '',
    // Instructor specific
    department: '',
    specialization: '',
    qualification: '',
    // Staff specific
    employeeId: '',
    position: '',
    salary: ''
  })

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

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage(null)

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' })
      setSubmitting(false)
      return
    }

    if (formData.password.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters long' })
      setSubmitting(false)
      return
    }

    try {
      // Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      })

      if (authError) {
        setMessage({ type: 'error', text: authError.message })
        setSubmitting(false)
        return
      }

      if (authData.user) {
        // Create user profile (address goes in user_profiles table)
        const { error: profileError } = await supabase
          .from('user_profiles')
          .insert({
            id: authData.user.id,
            email: formData.email,
            first_name: formData.firstName,
            last_name: formData.lastName,
            role: formData.role,
            phone: formData.phone || null,
            address: formData.address || null,
            date_of_birth: formData.dateOfBirth || null
          })

        if (profileError) {
          setMessage({ type: 'error', text: 'Failed to create user profile: ' + profileError.message })
          setSubmitting(false)
          return
        }

        // Create role-specific records
        if (formData.role === 'student') {
          const { error: studentError } = await supabase
            .from('students')
            .insert({
              id: authData.user.id,
              student_id: formData.studentId,
              program: formData.program,
              year_of_study: parseInt(formData.semester) || 1,
              semester: parseInt(formData.semester) || 1
            })

          if (studentError) {
            setMessage({ type: 'error', text: 'Failed to create student record: ' + studentError.message })
            setSubmitting(false)
            return
          }
        } else if (formData.role === 'instructor') {
          const { error: instructorError } = await supabase
            .from('instructors')
            .insert({
              id: authData.user.id,
              employee_id: `INS${Date.now()}`,
              department: formData.department || 'General',
              position: formData.position || 'Instructor',
              specialization: formData.specialization
            })

          if (instructorError) {
            setMessage({ type: 'error', text: 'Failed to create instructor record: ' + instructorError.message })
            setSubmitting(false)
            return
          }
        } else if (['finance', 'hr', 'admin'].includes(formData.role)) {
          const { error: staffError } = await supabase
            .from('staff')
            .insert({
              id: authData.user.id,
              employee_id: formData.employeeId || `STF${Date.now()}`,
              department: formData.department || formData.role.toUpperCase(),
              position: formData.position || formData.role,
              salary: formData.salary ? parseFloat(formData.salary) : null
            })

          if (staffError) {
            setMessage({ type: 'error', text: 'Failed to create staff record: ' + staffError.message })
            setSubmitting(false)
            return
          }
        }

        setMessage({ type: 'success', text: 'User created successfully!' })
        
        // Reset form
        setFormData({
          email: '',
          password: '',
          confirmPassword: '',
          firstName: '',
          lastName: '',
          role: '',
          phone: '',
          address: '',
          dateOfBirth: '',
          studentId: '',
          program: '',
          semester: '',
          department: '',
          specialization: '',
          qualification: '',
          employeeId: '',
          position: '',
          salary: ''
        })
      }
    } catch (error) {
      console.error('Registration error:', error)
      setMessage({ type: 'error', text: 'An unexpected error occurred' })
    }

    setSubmitting(false)
  }

  if (loading) {
    return (
      <ERPLayout
        userRole="admin"
        userName="Loading..."
        userEmail=""
        pageTitle="Register New User"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </ERPLayout>
    )
  }

  return (
    <ERPLayout
      userRole="admin"
      userName={adminData?.full_name || user?.email?.split("@")[0] || "Admin"}
      userEmail={user?.email || ""}
      pageTitle="Register New User"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {message && (
          <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
            {message.type === 'error' ? <AlertCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Register New User
            </CardTitle>
            <CardDescription>
              Create a new user account for students, instructors, or staff members
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role *</Label>
                  <Select value={formData.role} onValueChange={(value) => handleInputChange('role', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="instructor">Instructor</SelectItem>
                      <SelectItem value="finance">Finance Staff</SelectItem>
                      <SelectItem value="hr">HR Staff</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password *</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  rows={3}
                />
              </div>

              {/* Role-specific fields */}
              {formData.role === 'student' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <GraduationCap className="h-4 w-4" />
                      Student Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor="studentId">Student ID</Label>
                        <Input
                          id="studentId"
                          value={formData.studentId}
                          onChange={(e) => handleInputChange('studentId', e.target.value)}
                          placeholder="e.g., STU2024001"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="program">Program</Label>
                        <Input
                          id="program"
                          value={formData.program}
                          onChange={(e) => handleInputChange('program', e.target.value)}
                          placeholder="e.g., Computer Science"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="semester">Current Semester</Label>
                        <Select value={formData.semester} onValueChange={(value) => handleInputChange('semester', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select semester" />
                          </SelectTrigger>
                          <SelectContent>
                            {[1,2,3,4,5,6,7,8].map(sem => (
                              <SelectItem key={sem} value={sem.toString()}>{sem}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {formData.role === 'instructor' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Instructor Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="department">Department</Label>
                        <Input
                          id="department"
                          value={formData.department}
                          onChange={(e) => handleInputChange('department', e.target.value)}
                          placeholder="e.g., Computer Science"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="specialization">Specialization</Label>
                        <Input
                          id="specialization"
                          value={formData.specialization}
                          onChange={(e) => handleInputChange('specialization', e.target.value)}
                          placeholder="e.g., Machine Learning"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="qualification">Qualification</Label>
                      <Input
                        id="qualification"
                        value={formData.qualification}
                        onChange={(e) => handleInputChange('qualification', e.target.value)}
                        placeholder="e.g., PhD in Computer Science"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {['finance', 'hr', 'admin'].includes(formData.role) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Building className="h-4 w-4" />
                      Staff Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="employeeId">Employee ID</Label>
                        <Input
                          id="employeeId"
                          value={formData.employeeId}
                          onChange={(e) => handleInputChange('employeeId', e.target.value)}
                          placeholder="e.g., EMP2024001"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="position">Position</Label>
                        <Input
                          id="position"
                          value={formData.position}
                          onChange={(e) => handleInputChange('position', e.target.value)}
                          placeholder="e.g., Finance Manager"
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="department">Department</Label>
                        <Input
                          id="department"
                          value={formData.department}
                          onChange={(e) => handleInputChange('department', e.target.value)}
                          placeholder="e.g., Finance"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="salary">Salary</Label>
                        <Input
                          id="salary"
                          type="number"
                          value={formData.salary}
                          onChange={(e) => handleInputChange('salary', e.target.value)}
                          placeholder="e.g., 50000"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex gap-4">
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Creating User...' : 'Create User'}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.push('/admin/users')}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </ERPLayout>
  )
}