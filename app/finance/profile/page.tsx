"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Calendar, DollarSign, TrendingUp, Camera, Save, Edit, Building, CreditCard, PieChart } from "lucide-react"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { User as SupabaseUser } from "@supabase/supabase-js"

interface FinanceProfile {
  id: string
  first_name: string
  last_name: string
  email: string
  role: string
  phone?: string
  address?: string
  date_of_birth?: string
  emergency_contact?: string
  bio?: string
  department?: string
  position?: string
  hire_date?: string
  office_location?: string
  employee_id?: string
  certifications?: string[]
}

export default function FinanceProfile() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [financeData, setFinanceData] = useState<FinanceProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    dateOfBirth: "",
    emergencyContact: "",
    bio: "",
    department: "",
    position: "",
    hireDate: "",
    officeLocation: "",
    employeeId: "",
  })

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

      // Fetch finance profile data
      try {
        const response = await fetch("/api/auth/profile")
        if (response.ok) {
          const profile = await response.json()
          if (profile.role !== "finance") {
            router.push("/dashboard")
            return
          }
          setFinanceData(profile)
          setProfileData({
            firstName: profile.first_name || "",
            lastName: profile.last_name || "",
            email: profile.email || "",
            phone: profile.phone || "",
            address: profile.address || "",
            dateOfBirth: profile.date_of_birth || "",
            emergencyContact: profile.emergency_contact || "",
            bio: profile.bio || "",
            department: profile.department || "",
            position: profile.position || "",
            hireDate: profile.hire_date || "",
            officeLocation: profile.office_location || "",
            employeeId: profile.employee_id || "",
          })
        }
      } catch (error) {
        console.error("Error fetching profile:", error)
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router, supabase.auth])

  const employmentInfo = {
    employeeId: profileData.employeeId || "FIN-2024-001",
    department: profileData.department || "Finance Department",
    position: profileData.position || "Financial Analyst",
    hireDate: profileData.hireDate || "January 2022",
    officeLocation: profileData.officeLocation || "Administration Building, Room 205",
    reportsTo: "Chief Financial Officer",
    yearsOfService: 2,
  }

  const financeStats = {
    budgetsManaged: 8,
    totalBudgetValue: "2.5B FCFA",
    reportsGenerated: 45,
    auditCompliance: 98,
    costSavings: "150M FCFA",
    activeProjects: 6,
  }

  const certifications = [
    "Certified Public Accountant (CPA)",
    "Financial Risk Manager (FRM)",
    "Chartered Financial Analyst (CFA) Level II",
    "QuickBooks ProAdvisor",
    "Microsoft Excel Expert"
  ]

  const achievements = [
    { title: "Cost Reduction Initiative", year: "2023", description: "Led initiative that saved 150M FCFA annually" },
    { title: "Budget Accuracy Award", year: "2023", description: "Achieved 98% budget forecast accuracy" },
    { title: "Process Improvement", year: "2022", description: "Streamlined financial reporting process" },
    { title: "Audit Excellence", year: "2022", description: "Zero findings in external audit" },
  ]

  const handleSave = async () => {
    try {
      // In a real app, this would save to the backend
      console.log("Saving profile data:", profileData)
      setIsEditing(false)
    } catch (error) {
      console.error("Error saving profile:", error)
    }
  }

  const handleCancel = () => {
    // Reset to original data
    if (financeData) {
      setProfileData({
        firstName: financeData.first_name || "",
        lastName: financeData.last_name || "",
        email: financeData.email || "",
        phone: financeData.phone || "",
        address: financeData.address || "",
        dateOfBirth: financeData.date_of_birth || "",
        emergencyContact: financeData.emergency_contact || "",
        bio: financeData.bio || "",
        department: financeData.department || "",
        position: financeData.position || "",
        hireDate: financeData.hire_date || "",
        officeLocation: financeData.office_location || "",
        employeeId: financeData.employee_id || "",
      })
    }
    setIsEditing(false)
  }

  if (loading) {
    return (
      <ERPLayout
        userRole="finance"
        userName="Loading..."
        userEmail=""
        pageTitle="Profile & Settings"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading profile...</div>
        </div>
      </ERPLayout>
    )
  }

  return (
    <ERPLayout
      userRole="finance"
      userName={`${profileData.firstName} ${profileData.lastName}`}
      userEmail={profileData.email}
      pageTitle="Profile & Settings"
    >
      <div className="space-y-6">
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList>
            <TabsTrigger value="profile">Profile Information</TabsTrigger>
            <TabsTrigger value="employment">Employment Details</TabsTrigger>
            <TabsTrigger value="performance">Performance Stats</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Personal Information</CardTitle>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button variant="outline" onClick={handleCancel}>
                          Cancel
                        </Button>
                        <Button onClick={handleSave}>
                          <Save className="h-4 w-4 mr-2" />
                          Save Changes
                        </Button>
                      </>
                    ) : (
                      <Button onClick={() => setIsEditing(true)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Profile
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src="/placeholder-user.jpg" />
                      <AvatarFallback>
                        {profileData.firstName.charAt(0)}{profileData.lastName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    {isEditing && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                      >
                        <Camera className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-semibold">
                      {profileData.firstName} {profileData.lastName}
                    </h3>
                    <p className="text-muted-foreground">{profileData.position}</p>
                    <p className="text-sm text-muted-foreground">{profileData.department}</p>
                    <div className="flex gap-2 mt-2">
                      {certifications.slice(0, 2).map((cert) => (
                        <Badge key={cert} variant="secondary">
                          {cert.split(' ')[0]}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={profileData.firstName}
                        onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={profileData.lastName}
                        onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <Label htmlFor="dateOfBirth">Date of Birth</Label>
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={profileData.dateOfBirth}
                        onChange={(e) => setProfileData({ ...profileData, dateOfBirth: e.target.value })}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="employeeId">Employee ID</Label>
                      <Input
                        id="employeeId"
                        value={profileData.employeeId}
                        onChange={(e) => setProfileData({ ...profileData, employeeId: e.target.value })}
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <Label htmlFor="department">Department</Label>
                      <Select
                        value={profileData.department}
                        onValueChange={(value) => setProfileData({ ...profileData, department: value })}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Finance Department">Finance Department</SelectItem>
                          <SelectItem value="Accounting">Accounting</SelectItem>
                          <SelectItem value="Budget Planning">Budget Planning</SelectItem>
                          <SelectItem value="Financial Analysis">Financial Analysis</SelectItem>
                          <SelectItem value="Treasury">Treasury</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="position">Position</Label>
                      <Select
                        value={profileData.position}
                        onValueChange={(value) => setProfileData({ ...profileData, position: value })}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select position" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Chief Financial Officer">Chief Financial Officer</SelectItem>
                          <SelectItem value="Finance Manager">Finance Manager</SelectItem>
                          <SelectItem value="Financial Analyst">Financial Analyst</SelectItem>
                          <SelectItem value="Budget Analyst">Budget Analyst</SelectItem>
                          <SelectItem value="Accountant">Accountant</SelectItem>
                          <SelectItem value="Financial Controller">Financial Controller</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="officeLocation">Office Location</Label>
                      <Input
                        id="officeLocation"
                        value={profileData.officeLocation}
                        onChange={(e) => setProfileData({ ...profileData, officeLocation: e.target.value })}
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <Label htmlFor="emergencyContact">Emergency Contact</Label>
                      <Input
                        id="emergencyContact"
                        value={profileData.emergencyContact}
                        onChange={(e) => setProfileData({ ...profileData, emergencyContact: e.target.value })}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={profileData.address}
                    onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                    disabled={!isEditing}
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="bio">Professional Summary</Label>
                  <Textarea
                    id="bio"
                    value={profileData.bio}
                    onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                    disabled={!isEditing}
                    rows={4}
                    placeholder="Brief description of your professional background, expertise, and responsibilities..."
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="employment" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    Employment Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Employee ID:</span>
                    <span className="font-medium">{employmentInfo.employeeId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Department:</span>
                    <span className="font-medium">{employmentInfo.department}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Position:</span>
                    <span className="font-medium">{employmentInfo.position}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Hire Date:</span>
                    <span className="font-medium">{employmentInfo.hireDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Years of Service:</span>
                    <span className="font-medium">{employmentInfo.yearsOfService} years</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reports To:</span>
                    <span className="font-medium">{employmentInfo.reportsTo}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Office Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Office Location:</span>
                    <span className="font-medium">{employmentInfo.officeLocation}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Budgets Managed:</span>
                    <span className="font-medium">{financeStats.budgetsManaged}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Budget Value:</span>
                    <span className="font-medium">{financeStats.totalBudgetValue}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Active Projects:</span>
                    <span className="font-medium">{financeStats.activeProjects}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Professional Certifications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {certifications.map((cert) => (
                    <Badge key={cert} variant="outline">
                      {cert}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Budget Value
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{financeStats.totalBudgetValue}</div>
                  <p className="text-muted-foreground">Total Managed</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Cost Savings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{financeStats.costSavings}</div>
                  <p className="text-muted-foreground">This Year</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Compliance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{financeStats.auditCompliance}%</div>
                  <p className="text-muted-foreground">Audit Score</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Key Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Budgets Managed:</span>
                    <span className="font-medium">{financeStats.budgetsManaged}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reports Generated:</span>
                    <span className="font-medium">{financeStats.reportsGenerated}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Active Projects:</span>
                    <span className="font-medium">{financeStats.activeProjects}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Current Responsibilities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span>Annual Budget Planning</span>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Monthly Financial Reports</span>
                      <Badge variant="secondary">Ongoing</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Cost Analysis Projects</span>
                      <Badge variant="secondary">3 Active</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Audit Preparation</span>
                      <Badge variant="secondary">Q4 2024</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Professional Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {achievements.map((achievement, index) => (
                    <div key={index} className="flex items-start space-x-4 p-4 border rounded-lg">
                      <div className="bg-primary/10 p-2 rounded-full">
                        <TrendingUp className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">{achievement.title}</h4>
                        <p className="text-sm text-muted-foreground">{achievement.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">{achievement.year}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Email Notifications</Label>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Budget alerts</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Report deadlines</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" />
                      <span className="text-sm">System updates</span>
                    </label>
                  </div>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label>Security Settings</Label>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Two-factor authentication</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Login notifications</span>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}