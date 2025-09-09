"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BookOpen, Clock, Users, Search, ShoppingCart, CheckCircle, AlertCircle } from "lucide-react"
import { useState } from "react"

export default function CourseRegistration() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState("all")
  const [cart, setCart] = useState<string[]>([])

  const availableCourses = [
    {
      id: "cs301",
      code: "CS 301",
      name: "Database Systems",
      instructor: "Dr. Robert Wilson",
      credits: 3,
      schedule: "MWF 9:00-10:00 AM",
      room: "CS Building 301",
      department: "Computer Science",
      prerequisites: ["CS 201"],
      seats: { available: 15, total: 30 },
      description:
        "Design and implementation of database systems including SQL, normalization, and transaction processing.",
      tuition: 1200,
    },
    {
      id: "math251",
      code: "MATH 251",
      name: "Multivariable Calculus",
      instructor: "Prof. Jennifer Lee",
      credits: 4,
      schedule: "TTh 10:00-11:30 AM",
      room: "Math Building 201",
      department: "Mathematics",
      prerequisites: ["MATH 152"],
      seats: { available: 8, total: 25 },
      description:
        "Vector calculus, partial derivatives, multiple integrals, and applications to physics and engineering.",
      tuition: 1600,
    },
    {
      id: "phys201",
      code: "PHYS 201",
      name: "Modern Physics",
      instructor: "Dr. Michael Chen",
      credits: 4,
      schedule: "MWF 2:00-3:00 PM",
      room: "Physics Building 101",
      department: "Physics",
      prerequisites: ["PHYS 101"],
      seats: { available: 12, total: 20 },
      description: "Introduction to quantum mechanics, relativity, and atomic physics.",
      tuition: 1600,
    },
    {
      id: "eng201",
      code: "ENG 201",
      name: "World Literature",
      instructor: "Prof. Sarah Johnson",
      credits: 3,
      schedule: "TTh 1:00-2:30 PM",
      room: "Humanities 150",
      department: "English",
      prerequisites: ["ENG 102"],
      seats: { available: 5, total: 25 },
      description: "Survey of world literature from ancient times to the present, focusing on major works and themes.",
      tuition: 1200,
    },
    {
      id: "bus101",
      code: "BUS 101",
      name: "Introduction to Business",
      instructor: "Prof. David Brown",
      credits: 3,
      schedule: "MW 11:00-12:30 PM",
      room: "Business Building 201",
      department: "Business",
      prerequisites: [],
      seats: { available: 20, total: 40 },
      description: "Fundamentals of business operations, management, marketing, and finance.",
      tuition: 1200,
    },
  ]

  const registrationPeriods = [
    {
      name: "Priority Registration",
      startDate: "2024-03-01",
      endDate: "2024-03-07",
      status: "completed",
      eligibility: "Seniors & Graduate Students",
    },
    {
      name: "General Registration",
      startDate: "2024-03-08",
      endDate: "2024-03-15",
      status: "active",
      eligibility: "All Students",
    },
    {
      name: "Late Registration",
      startDate: "2024-03-16",
      endDate: "2024-03-22",
      status: "upcoming",
      eligibility: "All Students (Additional Fee)",
    },
  ]

  const filteredCourses = availableCourses.filter((course) => {
    const matchesSearch =
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDepartment = selectedDepartment === "all" || course.department === selectedDepartment
    return matchesSearch && matchesDepartment
  })

  const addToCart = (courseId: string) => {
    if (!cart.includes(courseId)) {
      setCart([...cart, courseId])
    }
  }

  const removeFromCart = (courseId: string) => {
    setCart(cart.filter((id) => id !== courseId))
  }

  const cartCourses = availableCourses.filter((course) => cart.includes(course.id))
  const totalCredits = cartCourses.reduce((sum, course) => sum + course.credits, 0)
  const totalTuition = cartCourses.reduce((sum, course) => sum + course.tuition, 0)

  const getSeatsBadge = (seats: { available: number; total: number }) => {
    const percentage = (seats.available / seats.total) * 100
    if (percentage > 50)
      return (
        <Badge variant="default" className="bg-green-100 text-green-800">
          Available
        </Badge>
      )
    if (percentage > 20)
      return (
        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
          Limited
        </Badge>
      )
    return <Badge variant="destructive">Almost Full</Badge>
  }

  return (
    <ERPLayout
      userRole="student"
      userName="John Doe"
      userEmail="john.doe@university.edu"
      pageTitle="Course Registration"
    >
      <div className="space-y-6">
        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList>
            <TabsTrigger value="browse">Browse Courses</TabsTrigger>
            <TabsTrigger value="cart">
              Registration Cart
              {cart.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {cart.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="schedule">Registration Schedule</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            {/* Search and Filter */}
            <Card>
              <CardHeader>
                <CardTitle>Find Courses</CardTitle>
                <CardDescription>Search and filter available courses for registration</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Label htmlFor="search">Search Courses</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="search"
                        placeholder="Search by course name, code, or instructor..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="w-48">
                    <Label htmlFor="department">Department</Label>
                    <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Departments" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Departments</SelectItem>
                        <SelectItem value="Computer Science">Computer Science</SelectItem>
                        <SelectItem value="Mathematics">Mathematics</SelectItem>
                        <SelectItem value="Physics">Physics</SelectItem>
                        <SelectItem value="English">English</SelectItem>
                        <SelectItem value="Business">Business</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Course Listings */}
            <div className="grid gap-4">
              {filteredCourses.map((course) => (
                <Card key={course.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5" />
                          {course.code} - {course.name}
                        </CardTitle>
                        <CardDescription>
                          {course.instructor} • {course.department} • {course.credits} Credits
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        {getSeatsBadge(course.seats)}
                        <Badge variant="outline">${course.tuition}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{course.description}</p>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{course.schedule}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{course.room}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {course.seats.available}/{course.seats.total} seats
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <AlertCircle className="h-4 w-4 text-muted-foreground" />
                        <span>
                          Prerequisites: {course.prerequisites.length > 0 ? course.prerequisites.join(", ") : "None"}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {cart.includes(course.id) ? (
                        <Button variant="outline" onClick={() => removeFromCart(course.id)}>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Added to Cart
                        </Button>
                      ) : (
                        <Button onClick={() => addToCart(course.id)} disabled={course.seats.available === 0}>
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          Add to Cart
                        </Button>
                      )}
                      <Button variant="outline">View Syllabus</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="cart" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Registration Cart</CardTitle>
                    <CardDescription>Review your selected courses before registration</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {cartCourses.length === 0 ? (
                      <div className="text-center py-8">
                        <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">Your cart is empty</p>
                        <p className="text-sm text-muted-foreground">Add courses from the Browse tab</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {cartCourses.map((course) => (
                          <div key={course.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="space-y-1">
                              <h4 className="font-medium">
                                {course.code} - {course.name}
                              </h4>
                              <p className="text-sm text-muted-foreground">
                                {course.instructor} • {course.credits} Credits • ${course.tuition}
                              </p>
                              <p className="text-xs text-muted-foreground">{course.schedule}</p>
                            </div>
                            <Button variant="outline" size="sm" onClick={() => removeFromCart(course.id)}>
                              Remove
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Registration Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Courses:</span>
                        <span className="font-medium">{cartCourses.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Credits:</span>
                        <span className="font-medium">{totalCredits}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Tuition:</span>
                        <span className="font-medium">${totalTuition.toLocaleString()}</span>
                      </div>
                    </div>

                    {totalCredits > 18 && (
                      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 text-yellow-600" />
                          <p className="text-sm text-yellow-600">Warning: Exceeding recommended credit limit (18)</p>
                        </div>
                      </div>
                    )}

                    <Button className="w-full" disabled={cartCourses.length === 0}>
                      Complete Registration
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Registration Periods</CardTitle>
                <CardDescription>Important dates and deadlines for course registration</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {registrationPeriods.map((period, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <h4 className="font-medium">{period.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {period.startDate} - {period.endDate}
                        </p>
                        <p className="text-xs text-muted-foreground">{period.eligibility}</p>
                      </div>
                      <Badge
                        variant={
                          period.status === "active"
                            ? "default"
                            : period.status === "completed"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {period.status}
                      </Badge>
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
