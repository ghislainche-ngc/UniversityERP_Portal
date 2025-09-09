"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Users, Calendar, Clock, FileText, Video, Upload, Settings } from "lucide-react"

export default function InstructorCourses() {
  const assignedCourses = [
    {
      code: "CS 201",
      name: "Data Structures and Algorithms",
      semester: "Spring 2024",
      credits: 4,
      students: 28,
      schedule: "MWF 10:00-11:00 AM",
      room: "CS Building 201",
      syllabus: "cs201_syllabus.pdf",
      progress: 65,
      nextTopic: "Binary Search Trees",
      assignments: [
        { name: "Assignment 1: Arrays & Linked Lists", dueDate: "2024-01-15", submitted: 28, graded: 28 },
        { name: "Assignment 2: Stacks & Queues", dueDate: "2024-01-22", submitted: 26, graded: 20 },
        { name: "Midterm Exam", dueDate: "2024-01-29", submitted: 0, graded: 0 },
      ],
      materials: [
        { name: "Lecture 1: Introduction to Data Structures", type: "slides", uploaded: "2024-01-08" },
        { name: "Lab 1: Array Implementation", type: "lab", uploaded: "2024-01-10" },
        { name: "Reading: Chapter 3-4", type: "reading", uploaded: "2024-01-12" },
      ],
    },
    {
      code: "CS 301",
      name: "Database Systems",
      semester: "Spring 2024",
      credits: 3,
      students: 22,
      schedule: "TTh 2:00-3:30 PM",
      room: "CS Building 305",
      syllabus: "cs301_syllabus.pdf",
      progress: 45,
      nextTopic: "SQL Joins and Subqueries",
      assignments: [
        { name: "Assignment 1: ER Diagrams", dueDate: "2024-01-18", submitted: 22, graded: 22 },
        { name: "Assignment 2: SQL Basics", dueDate: "2024-01-25", submitted: 18, graded: 15 },
        { name: "Project 1: Database Design", dueDate: "2024-02-01", submitted: 0, graded: 0 },
      ],
      materials: [
        { name: "Lecture 1: Database Fundamentals", type: "slides", uploaded: "2024-01-09" },
        { name: "Lab 1: MySQL Setup", type: "lab", uploaded: "2024-01-11" },
        { name: "Sample Database Files", type: "resource", uploaded: "2024-01-13" },
      ],
    },
    {
      code: "CS 401",
      name: "Software Engineering",
      semester: "Spring 2024",
      credits: 4,
      students: 18,
      schedule: "MWF 1:00-2:00 PM",
      room: "CS Building 401",
      syllabus: "cs401_syllabus.pdf",
      progress: 30,
      nextTopic: "Agile Development Methodologies",
      assignments: [
        { name: "Assignment 1: Requirements Analysis", dueDate: "2024-01-20", submitted: 18, graded: 18 },
        { name: "Team Project Proposal", dueDate: "2024-01-27", submitted: 12, graded: 8 },
        { name: "Sprint 1 Deliverable", dueDate: "2024-02-03", submitted: 0, graded: 0 },
      ],
      materials: [
        { name: "Lecture 1: SDLC Overview", type: "slides", uploaded: "2024-01-08" },
        { name: "Case Study: Successful Software Projects", type: "reading", uploaded: "2024-01-10" },
        { name: "Project Guidelines", type: "resource", uploaded: "2024-01-12" },
      ],
    },
  ]

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "slides":
        return <FileText className="h-4 w-4" />
      case "lab":
        return <Settings className="h-4 w-4" />
      case "reading":
        return <BookOpen className="h-4 w-4" />
      case "resource":
        return <Upload className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  const getTypeBadge = (type: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      slides: "default",
      lab: "secondary",
      reading: "outline",
      resource: "outline",
    }
    return variants[type] || "outline"
  }

  return (
    <ERPLayout
      userRole="instructor"
      userName="Dr. Sarah Smith"
      userEmail="sarah.smith@university.edu"
      pageTitle="Assigned Courses"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">My Courses</h2>
            <p className="text-muted-foreground">Manage your assigned courses for Spring 2024</p>
          </div>
          <Button>
            <Upload className="h-4 w-4 mr-2" />
            Upload Materials
          </Button>
        </div>

        <div className="space-y-6">
          {assignedCourses.map((course, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      {course.code} - {course.name}
                    </CardTitle>
                    <CardDescription>
                      {course.semester} • {course.credits} Credits • {course.students} Students
                    </CardDescription>
                  </div>
                  <Badge variant="outline">{course.progress}% Complete</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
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
                    <span>Next: {course.nextTopic}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span>{course.syllabus}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Course Progress</span>
                    <span>{course.progress}%</span>
                  </div>
                  <Progress value={course.progress} className="h-2" />
                </div>

                <Tabs defaultValue="assignments" className="space-y-4">
                  <TabsList>
                    <TabsTrigger value="assignments">Assignments</TabsTrigger>
                    <TabsTrigger value="materials">Course Materials</TabsTrigger>
                  </TabsList>

                  <TabsContent value="assignments" className="space-y-3">
                    {course.assignments.map((assignment, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="space-y-1">
                          <p className="font-medium text-sm">{assignment.name}</p>
                          <p className="text-xs text-muted-foreground">Due: {assignment.dueDate}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={assignment.graded === assignment.submitted ? "default" : "secondary"}>
                            {assignment.graded}/{assignment.submitted} graded
                          </Badge>
                          <Button size="sm" variant="outline">
                            Manage
                          </Button>
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full bg-transparent">
                      Create New Assignment
                    </Button>
                  </TabsContent>

                  <TabsContent value="materials" className="space-y-3">
                    {course.materials.map((material, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-3">
                          {getTypeIcon(material.type)}
                          <div className="space-y-1">
                            <p className="font-medium text-sm">{material.name}</p>
                            <p className="text-xs text-muted-foreground">Uploaded: {material.uploaded}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={getTypeBadge(material.type)}>{material.type}</Badge>
                          <Button size="sm" variant="outline">
                            Edit
                          </Button>
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full bg-transparent">
                      Upload New Material
                    </Button>
                  </TabsContent>
                </Tabs>

                <div className="flex gap-2">
                  <Button size="sm">
                    <Video className="h-4 w-4 mr-2" />
                    Start Class
                  </Button>
                  <Button size="sm" variant="outline">
                    Take Attendance
                  </Button>
                  <Button size="sm" variant="outline">
                    Grade Assignments
                  </Button>
                  <Button size="sm" variant="outline">
                    Course Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </ERPLayout>
  )
}
