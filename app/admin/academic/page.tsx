"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BookOpen, Users, Calendar, GraduationCap, Plus, Edit, Trash2, Search } from "lucide-react"

export default function AcademicManagement() {
  const [searchTerm, setSearchTerm] = useState("")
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
        pageTitle="Academic Management"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </ERPLayout>
    )
  }

  const courses = [
    {
      id: "CS101",
      name: "Introduction to Computer Science",
      department: "Computer Science",
      credits: 3,
      instructor: "Dr. Smith",
      enrolled: 45,
      capacity: 50,
      status: "Active",
    },
    {
      id: "MATH201",
      name: "Calculus II",
      department: "Mathematics",
      credits: 4,
      instructor: "Prof. Johnson",
      enrolled: 38,
      capacity: 40,
      status: "Active",
    },
    {
      id: "ENG102",
      name: "English Composition",
      department: "English",
      credits: 3,
      instructor: "Dr. Williams",
      enrolled: 32,
      capacity: 35,
      status: "Active",
    },
    {
      id: "PHYS301",
      name: "Quantum Physics",
      department: "Physics",
      credits: 4,
      instructor: "Dr. Brown",
      enrolled: 15,
      capacity: 25,
      status: "Active",
    },
  ]

  const programs = [
    {
      id: "CS-BS",
      name: "Bachelor of Science in Computer Science",
      department: "Computer Science",
      duration: "4 years",
      students: 245,
      status: "Active",
    },
    {
      id: "MATH-BS",
      name: "Bachelor of Science in Mathematics",
      department: "Mathematics",
      duration: "4 years",
      students: 156,
      status: "Active",
    },
    {
      id: "ENG-BA",
      name: "Bachelor of Arts in English",
      department: "English",
      duration: "4 years",
      students: 189,
      status: "Active",
    },
    {
      id: "PHYS-MS",
      name: "Master of Science in Physics",
      department: "Physics",
      duration: "2 years",
      students: 67,
      status: "Active",
    },
  ]

  const instructors = [
    {
      id: "EMP-2019-001",
      name: "Dr. Sarah Smith",
      department: "Computer Science",
      courses: 3,
      students: 145,
      status: "Active",
    },
    {
      id: "EMP-2018-045",
      name: "Prof. Michael Johnson",
      department: "Mathematics",
      courses: 2,
      students: 78,
      status: "Active",
    },
    {
      id: "EMP-2020-023",
      name: "Dr. Emily Williams",
      department: "English",
      courses: 4,
      students: 132,
      status: "Active",
    },
    { id: "EMP-2017-089", name: "Dr. Robert Brown", department: "Physics", courses: 2, students: 45, status: "Active" },
  ]

  const exams = [
    {
      id: "EXAM-001",
      course: "CS101",
      type: "Midterm",
      date: "2024-03-15",
      time: "10:00 AM",
      duration: "2 hours",
      room: "Room 101",
      status: "Scheduled",
    },
    {
      id: "EXAM-002",
      course: "MATH201",
      type: "Final",
      date: "2024-03-20",
      time: "2:00 PM",
      duration: "3 hours",
      room: "Room 205",
      status: "Scheduled",
    },
    {
      id: "EXAM-003",
      course: "ENG102",
      type: "Quiz",
      date: "2024-03-12",
      time: "9:00 AM",
      duration: "1 hour",
      room: "Room 150",
      status: "Completed",
    },
    {
      id: "EXAM-004",
      course: "PHYS301",
      type: "Midterm",
      date: "2024-03-18",
      time: "11:00 AM",
      duration: "2.5 hours",
      room: "Lab 301",
      status: "Scheduled",
    },
  ]

  return (
    <ERPLayout
      userRole="admin"
      userName={adminData?.full_name || user?.email?.split("@")[0] || "Admin"}
      userEmail={user?.email || ""}
      pageTitle="Academic Management"
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">156</div>
              <p className="text-xs text-muted-foreground">+12 from last semester</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Programs</CardTitle>
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">24</div>
              <p className="text-xs text-muted-foreground">Across 8 departments</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Faculty Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">89</div>
              <p className="text-xs text-muted-foreground">+5 new hires</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Upcoming Exams</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">23</div>
              <p className="text-xs text-muted-foreground">Next 2 weeks</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="courses" className="space-y-6">
          <TabsList>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="programs">Programs</TabsTrigger>
            <TabsTrigger value="instructors">Instructors</TabsTrigger>
            <TabsTrigger value="exams">Exams</TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Course Management</CardTitle>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Course
                  </Button>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search courses..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                  <Select>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      <SelectItem value="cs">Computer Science</SelectItem>
                      <SelectItem value="math">Mathematics</SelectItem>
                      <SelectItem value="eng">English</SelectItem>
                      <SelectItem value="phys">Physics</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course ID</TableHead>
                      <TableHead>Course Name</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Credits</TableHead>
                      <TableHead>Instructor</TableHead>
                      <TableHead>Enrollment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {courses.map((course) => (
                      <TableRow key={course.id}>
                        <TableCell className="font-medium">{course.id}</TableCell>
                        <TableCell>{course.name}</TableCell>
                        <TableCell>{course.department}</TableCell>
                        <TableCell>{course.credits}</TableCell>
                        <TableCell>{course.instructor}</TableCell>
                        <TableCell>
                          {course.enrolled}/{course.capacity}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{course.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="programs" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Program Management</CardTitle>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Program
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Program ID</TableHead>
                      <TableHead>Program Name</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Students</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {programs.map((program) => (
                      <TableRow key={program.id}>
                        <TableCell className="font-medium">{program.id}</TableCell>
                        <TableCell>{program.name}</TableCell>
                        <TableCell>{program.department}</TableCell>
                        <TableCell>{program.duration}</TableCell>
                        <TableCell>{program.students}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{program.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="instructors" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Instructor Assignment</CardTitle>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Assign Instructor
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Courses</TableHead>
                      <TableHead>Students</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {instructors.map((instructor) => (
                      <TableRow key={instructor.id}>
                        <TableCell className="font-medium">{instructor.id}</TableCell>
                        <TableCell>{instructor.name}</TableCell>
                        <TableCell>{instructor.department}</TableCell>
                        <TableCell>{instructor.courses}</TableCell>
                        <TableCell>{instructor.students}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{instructor.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              View
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="exams" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Exam Management</CardTitle>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Schedule Exam
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Exam ID</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {exams.map((exam) => (
                      <TableRow key={exam.id}>
                        <TableCell className="font-medium">{exam.id}</TableCell>
                        <TableCell>{exam.course}</TableCell>
                        <TableCell>{exam.type}</TableCell>
                        <TableCell>{exam.date}</TableCell>
                        <TableCell>{exam.time}</TableCell>
                        <TableCell>{exam.duration}</TableCell>
                        <TableCell>{exam.room}</TableCell>
                        <TableCell>
                          <Badge variant={exam.status === "Completed" ? "secondary" : "default"}>{exam.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              View
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}
