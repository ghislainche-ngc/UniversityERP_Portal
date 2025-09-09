"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Clock, Users, Calendar, FileText, Video } from "lucide-react"

export default function StudentCourses() {
  const enrolledCourses = [
    {
      code: "CS 201",
      name: "Data Structures and Algorithms",
      instructor: "Dr. Sarah Smith",
      credits: 4,
      schedule: "MWF 10:00-11:00 AM",
      room: "CS Building 201",
      progress: 75,
      grade: "A-",
      assignments: 8,
      completedAssignments: 6,
      nextClass: "2024-01-15 10:00 AM",
      description:
        "Introduction to fundamental data structures and algorithms including arrays, linked lists, stacks, queues, trees, and graphs.",
    },
    {
      code: "MATH 152",
      name: "Calculus II",
      instructor: "Prof. Michael Johnson",
      credits: 4,
      schedule: "TTh 2:00-3:30 PM",
      room: "Math Building 105",
      progress: 60,
      grade: "B+",
      assignments: 10,
      completedAssignments: 6,
      nextClass: "2024-01-16 2:00 PM",
      description:
        "Continuation of Calculus I covering integration techniques, applications of integrals, and infinite series.",
    },
    {
      code: "PHYS 101",
      name: "General Physics I",
      instructor: "Dr. Emily Brown",
      credits: 4,
      schedule: "MWF 1:00-2:00 PM",
      room: "Physics Lab 301",
      progress: 80,
      grade: "A",
      assignments: 6,
      completedAssignments: 5,
      nextClass: "2024-01-15 1:00 PM",
      description: "Introduction to mechanics, thermodynamics, and wave motion with laboratory component.",
    },
    {
      code: "ENG 102",
      name: "English Composition II",
      instructor: "Prof. Lisa Davis",
      credits: 3,
      schedule: "TTh 11:00-12:30 PM",
      room: "Humanities 210",
      progress: 90,
      grade: "A",
      assignments: 5,
      completedAssignments: 5,
      nextClass: "2024-01-16 11:00 AM",
      description: "Advanced composition focusing on research writing, critical analysis, and academic discourse.",
    },
  ]

  const availableCourses = [
    {
      code: "CS 301",
      name: "Database Systems",
      instructor: "Dr. Robert Wilson",
      credits: 3,
      schedule: "MWF 9:00-10:00 AM",
      prerequisites: "CS 201",
      seats: "15/30",
      description:
        "Design and implementation of database systems including SQL, normalization, and transaction processing.",
    },
    {
      code: "MATH 251",
      name: "Multivariable Calculus",
      instructor: "Prof. Jennifer Lee",
      credits: 4,
      schedule: "TTh 10:00-11:30 AM",
      prerequisites: "MATH 152",
      seats: "8/25",
      description:
        "Vector calculus, partial derivatives, multiple integrals, and applications to physics and engineering.",
    },
  ]

  return (
    <ERPLayout userRole="student" userName="John Doe" userEmail="john.doe@university.edu" pageTitle="My Courses">
      <div className="space-y-6">
        <Tabs defaultValue="enrolled" className="space-y-6">
          <TabsList>
            <TabsTrigger value="enrolled">Enrolled Courses</TabsTrigger>
            <TabsTrigger value="available">Available Courses</TabsTrigger>
          </TabsList>

          <TabsContent value="enrolled" className="space-y-6">
            <div className="grid gap-6">
              {enrolledCourses.map((course, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5" />
                          {course.code} - {course.name}
                        </CardTitle>
                        <CardDescription>
                          {course.instructor} • {course.credits} Credits
                        </CardDescription>
                      </div>
                      <Badge variant="outline" className="font-semibold">
                        {course.grade}
                      </Badge>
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
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>Next: {course.nextClass}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {course.completedAssignments}/{course.assignments} Assignments
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Course Progress</span>
                        <span>{course.progress}%</span>
                      </div>
                      <Progress value={course.progress} className="h-2" />
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Video className="h-4 w-4 mr-2" />
                        Join Class
                      </Button>
                      <Button size="sm" variant="outline">
                        <FileText className="h-4 w-4 mr-2" />
                        Course Materials
                      </Button>
                      <Button size="sm" variant="outline">
                        View Grades
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="available" className="space-y-6">
            <div className="grid gap-6">
              {availableCourses.map((course, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5" />
                          {course.code} - {course.name}
                        </CardTitle>
                        <CardDescription>
                          {course.instructor} • {course.credits} Credits
                        </CardDescription>
                      </div>
                      <Badge variant="secondary">{course.seats} Available</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{course.description}</p>

                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{course.schedule}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span>Prerequisites: {course.prerequisites}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>Seats: {course.seats}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm">Enroll Now</Button>
                      <Button size="sm" variant="outline">
                        View Syllabus
                      </Button>
                      <Button size="sm" variant="outline">
                        Add to Wishlist
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}
