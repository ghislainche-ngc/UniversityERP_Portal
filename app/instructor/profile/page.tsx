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
import { User, Calendar, BookOpen, Award, Camera, Save, Edit, GraduationCap, Users, Clock } from "lucide-react"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { User as SupabaseUser } from "@supabase/supabase-js"

interface InstructorProfile {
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
  office_hours?: string
  specializations?: string[]
  education?: string
}

export default function InstructorProfile() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [instructorData, setInstructorData] = useState<InstructorProfile | null>(null)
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
    officeHours: "",
    education: "",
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
            officeHours: profile.office_hours || "",
            education: profile.education || "",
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

  const academicInfo = {
    employeeId: "INS-2024-001",
    department: profileData.department || "Computer Science",
    position: profileData.position || "Associate Professor",
    hireDate: profileData.hireDate || "August 2020",
    officeLocation: profileData.officeLocation || "Science Building, Room 301",
    officeHours: profileData.officeHours || "Mon/Wed/Fri 2:00-4:00 PM",
    coursesTeaching: 4,
    studentsEnrolled: 120,
    yearsOfExperience: 8,
  }

  const teachingStats = {
    totalCourses: 4,
    totalStudents: 120,
    averageRating: 4.7,
    completionRate: 95,
    researchProjects: 3,
    publications: 12,
  }

  const achievements = [
    { title: "Excellence in Teaching Award", year: "2023", description: "Outstanding teaching performance" },
    { title: "Research Grant Recipient", year: "2022", description: "50,000,000 FCFA NSF research grant" },
    { title: "Best Paper Award", year: "2021", description: "International Conference on AI" },
    { title: "Faculty of the Year", year: "2020", description: "Voted by students" },
  ]

  const specializations = [
    "Artificial Intelligence",
    "Machine Learning",
    "Data Science",
    "Computer Vision",
    "Natural Language Processing"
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
    if (instructorData) {
      setProfileData({
        firstName: instructorData.first_name || "",
        lastName: instructorData.last_name || "",
        email: instructorData.email || "",
        phone: instructorData.phone || "",
        address: instructorData.address || "",
        dateOfBirth: instructorData.date_of_birth || "",
        emergencyContact: instructorData.emergency_contact || "",
        bio: instructorData.bio || "",
        department: instructorData.department || "",
        position: instructorData.position || "",
        hireDate: instructorData.hire_date || "",
        officeLocation: instructorData.office_location || "",
        officeHours: instructorData.office_hours || "",
        education: instructorData.education || "",
      })
    }
    setIsEditing(false)
  }

  if (loading) {
    return (
      <ERPLayout
        userRole="instructor"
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
      userRole="instructor"
      userName={`${profileData.firstName} ${profileData.lastName}`}
      userEmail={profileData.email}
      pageTitle="Profile & Settings"
    >
      <div className="space-y-6">
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList>
            <TabsTrigger value="profile">Profile Information</TabsTrigger>
            <TabsTrigger value="academic">Academic Details</TabsTrigger>
            <TabsTrigger value="teaching">Teaching Stats</TabsTrigger>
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
                    <p className="text-sm text-muted-foreground">{profileData.department} Department</p>
                    <div className="flex gap-2 mt-2">
                      {specializations.slice(0, 3).map((spec) => (
                        <Badge key={spec} variant="secondary">
                          {spec}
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
                          <SelectItem value="Computer Science">Computer Science</SelectItem>
                          <SelectItem value="Mathematics">Mathematics</SelectItem>
                          <SelectItem value="Physics">Physics</SelectItem>
                          <SelectItem value="Chemistry">Chemistry</SelectItem>
                          <SelectItem value="Biology">Biology</SelectItem>
                          <SelectItem value="Engineering">Engineering</SelectItem>
                          <SelectItem value="Business">Business</SelectItem>
                          <SelectItem value="Psychology">Psychology</SelectItem>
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
                          <SelectItem value="Professor">Professor</SelectItem>
                          <SelectItem value="Associate Professor">Associate Professor</SelectItem>
                          <SelectItem value="Assistant Professor">Assistant Professor</SelectItem>
                          <SelectItem value="Lecturer">Lecturer</SelectItem>
                          <SelectItem value="Adjunct Professor">Adjunct Professor</SelectItem>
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
                      <Label htmlFor="officeHours">Office Hours</Label>
                      <Input
                        id="officeHours"
                        value={profileData.officeHours}
                        onChange={(e) => setProfileData({ ...profileData, officeHours: e.target.value })}
                        disabled={!isEditing}
                        placeholder="e.g., Mon/Wed/Fri 2:00-4:00 PM"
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
                  <Label htmlFor="education">Education</Label>
                  <Textarea
                    id="education"
                    value={profileData.education}
                    onChange={(e) => setProfileData({ ...profileData, education: e.target.value })}
                    disabled={!isEditing}
                    rows={3}
                    placeholder="Ph.D. in Computer Science, University Name, Year"
                  />
                </div>

                <div>
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={profileData.bio}
                    onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                    disabled={!isEditing}
                    rows={4}
                    placeholder="Brief description of your background, research interests, and teaching philosophy..."
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="academic" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Employment Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Employee ID:</span>
                    <span className="font-medium">{academicInfo.employeeId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Department:</span>
                    <span className="font-medium">{academicInfo.department}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Position:</span>
                    <span className="font-medium">{academicInfo.position}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Hire Date:</span>
                    <span className="font-medium">{academicInfo.hireDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Years of Experience:</span>
                    <span className="font-medium">{academicInfo.yearsOfExperience} years</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Office Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Office Location:</span>
                    <span className="font-medium">{academicInfo.officeLocation}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Office Hours:</span>
                    <span className="font-medium">{academicInfo.officeHours}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Courses Teaching:</span>
                    <span className="font-medium">{academicInfo.coursesTeaching}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Students Enrolled:</span>
                    <span className="font-medium">{academicInfo.studentsEnrolled}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Specializations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {specializations.map((spec) => (
                    <Badge key={spec} variant="outline">
                      {spec}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="teaching" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Courses
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{teachingStats.totalCourses}</div>
                  <p className="text-muted-foreground">Active Courses</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Students
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{teachingStats.totalStudents}</div>
                  <p className="text-muted-foreground">Total Enrolled</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5" />
                    Rating
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{teachingStats.averageRating}/5.0</div>
                  <p className="text-muted-foreground">Average Rating</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Research & Publications</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Active Research Projects:</span>
                    <span className="font-medium">{teachingStats.researchProjects}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Publications:</span>
                    <span className="font-medium">{teachingStats.publications}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Course Completion Rate:</span>
                    <span className="font-medium">{teachingStats.completionRate}%</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Current Courses</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span>CS 101 - Intro to Programming</span>
                      <Badge>35 students</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>CS 301 - Data Structures</span>
                      <Badge>28 students</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>CS 401 - Machine Learning</span>
                      <Badge>32 students</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>CS 501 - Advanced AI</span>
                      <Badge>25 students</Badge>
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
                  <Award className="h-5 w-5" />
                  Awards & Recognition
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {achievements.map((achievement, index) => (
                    <div key={index} className="flex items-start space-x-4 p-4 border rounded-lg">
                      <div className="bg-primary/10 p-2 rounded-full">
                        <Award className="h-4 w-4 text-primary" />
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
                      <span className="text-sm">Course announcements</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Grade submissions</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" />
                      <span className="text-sm">System updates</span>
                    </label>
                  </div>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label>Privacy Settings</Label>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Show office hours to students</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Allow student messages</span>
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