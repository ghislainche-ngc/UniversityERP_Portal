"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { 
  User, 
  Bell, 
  Shield, 
  Palette,
  Save,
  Eye,
  EyeOff,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Book,
  CreditCard
} from "lucide-react"

export default function StudentSettingsPage() {
  const [user, setUser] = useState<any>(null)
  const [studentData, setStudentData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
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
          if (profile.role !== 'student') {
            router.push('/dashboard')
            return
          }
          setStudentData(profile)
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
        userRole="student"
        userName="Loading..."
        userEmail=""
        pageTitle="Profile & Settings"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </ERPLayout>
    )
  }

  const notificationSettings = [
    {
      id: "email_grades",
      title: "Grade Updates",
      description: "Receive email notifications when grades are posted",
      enabled: true
    },
    {
      id: "email_assignments",
      title: "Assignment Reminders",
      description: "Get reminders about upcoming assignment deadlines",
      enabled: true
    },
    {
      id: "email_announcements",
      title: "Course Announcements",
      description: "Receive course announcements from instructors",
      enabled: true
    },
    {
      id: "sms_urgent",
      title: "Urgent SMS Alerts",
      description: "Receive SMS for urgent university notifications",
      enabled: false
    },
    {
      id: "push_attendance",
      title: "Attendance Alerts",
      description: "Get push notifications for attendance warnings",
      enabled: true
    },
    {
      id: "email_fees",
      title: "Fee Reminders",
      description: "Receive reminders about fee payments and deadlines",
      enabled: true
    }
  ]

  const privacySettings = [
    {
      id: "profile_visibility",
      title: "Profile Visibility",
      description: "Allow other students to view your profile",
      enabled: true
    },
    {
      id: "contact_sharing",
      title: "Contact Information",
      description: "Share contact information with classmates",
      enabled: false
    },
    {
      id: "academic_sharing",
      title: "Academic Information",
      description: "Allow sharing of academic achievements",
      enabled: true
    }
  ]

  return (
    <ERPLayout
      userRole="student"
      userName={studentData?.full_name || user?.email?.split("@")[0] || "Student"}
      userEmail={user?.email || ""}
      pageTitle="Profile & Settings"
    >
      <div className="space-y-6">
        <Tabs defaultValue="profile" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Personal Information
                  </CardTitle>
                  <CardDescription>Update your personal details and contact information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input id="fullName" defaultValue={studentData?.full_name || ""} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" defaultValue={user?.email || ""} disabled />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" type="tel" placeholder="+237 6XX XXX XXX" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea id="address" placeholder="Enter your address" rows={3} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                    <Input id="dateOfBirth" type="date" />
                  </div>
                  <Button className="w-full">
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Book className="h-5 w-5" />
                    Academic Information
                  </CardTitle>
                  <CardDescription>Your academic details and program information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2">
                    <Label>Student ID</Label>
                    <Input value="STU2024001" disabled />
                  </div>
                  <div className="grid gap-2">
                    <Label>Program</Label>
                    <Input value="Bachelor of Computer Science" disabled />
                  </div>
                  <div className="grid gap-2">
                    <Label>Year of Study</Label>
                    <Input value="3rd Year" disabled />
                  </div>
                  <div className="grid gap-2">
                    <Label>Department</Label>
                    <Input value="Computer Science" disabled />
                  </div>
                  <div className="grid gap-2">
                    <Label>Academic Advisor</Label>
                    <Input value="Dr. Sarah Johnson" disabled />
                  </div>
                  <div className="grid gap-2">
                    <Label>Enrollment Status</Label>
                    <div className="flex items-center gap-2">
                      <Badge variant="default">Active</Badge>
                      <span className="text-sm text-muted-foreground">Full-time</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security Settings
                </CardTitle>
                <CardDescription>Manage your account security and password</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input 
                      id="currentPassword" 
                      type={showPassword ? "text" : "password"} 
                      placeholder="Enter current password" 
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input id="newPassword" type="password" placeholder="Enter new password" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input id="confirmPassword" type="password" placeholder="Confirm new password" />
                </div>
                <Button variant="outline" className="w-full">
                  Update Password
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notification Preferences
                </CardTitle>
                <CardDescription>Choose how you want to receive notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {notificationSettings.map((setting) => (
                  <div key={setting.id} className="flex items-center justify-between space-x-2">
                    <div className="space-y-0.5">
                      <Label className="text-base">{setting.title}</Label>
                      <p className="text-sm text-muted-foreground">{setting.description}</p>
                    </div>
                    <Switch defaultChecked={setting.enabled} />
                  </div>
                ))}
                <Separator />
                <div className="space-y-4">
                  <h4 className="text-sm font-medium">Contact Methods</h4>
                  <div className="grid gap-2">
                    <Label htmlFor="notificationEmail">Notification Email</Label>
                    <Input id="notificationEmail" type="email" defaultValue={user?.email || ""} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="notificationPhone">SMS Number</Label>
                    <Input id="notificationPhone" type="tel" placeholder="+237 6XX XXX XXX" />
                  </div>
                </div>
                <Button className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  Save Notification Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="privacy" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Privacy Settings
                </CardTitle>
                <CardDescription>Control your privacy and data sharing preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {privacySettings.map((setting) => (
                  <div key={setting.id} className="flex items-center justify-between space-x-2">
                    <div className="space-y-0.5">
                      <Label className="text-base">{setting.title}</Label>
                      <p className="text-sm text-muted-foreground">{setting.description}</p>
                    </div>
                    <Switch defaultChecked={setting.enabled} />
                  </div>
                ))}
                <Separator />
                <div className="space-y-4">
                  <h4 className="text-sm font-medium">Data Management</h4>
                  <div className="space-y-2">
                    <Button variant="outline" className="w-full justify-start">
                      Download My Data
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      Request Data Deletion
                    </Button>
                  </div>
                </div>
                <Button className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  Save Privacy Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preferences" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Display Preferences
                </CardTitle>
                <CardDescription>Customize your dashboard appearance and behavior</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between space-x-2">
                    <div className="space-y-0.5">
                      <Label className="text-base">Dark Mode</Label>
                      <p className="text-sm text-muted-foreground">Switch to dark theme</p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between space-x-2">
                    <div className="space-y-0.5">
                      <Label className="text-base">Compact View</Label>
                      <p className="text-sm text-muted-foreground">Show more information in less space</p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between space-x-2">
                    <div className="space-y-0.5">
                      <Label className="text-base">Auto-refresh Dashboard</Label>
                      <p className="text-sm text-muted-foreground">Automatically refresh data every 5 minutes</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
                <Separator />
                <div className="space-y-4">
                  <h4 className="text-sm font-medium">Language & Region</h4>
                  <div className="grid gap-2">
                    <Label htmlFor="language">Language</Label>
                    <Input id="language" value="English" disabled />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="timezone">Timezone</Label>
                    <Input id="timezone" value="Africa/Douala (GMT+1)" disabled />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Input id="currency" value="FCFA (XAF)" disabled />
                  </div>
                </div>
                <Button className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  Save Preferences
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}