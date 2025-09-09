"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TrendingUp, Download, Award, BarChart3 } from "lucide-react"

export default function StudentGrades() {
  const currentGrades = [
    {
      course: "CS 201 - Data Structures",
      instructor: "Dr. Sarah Smith",
      currentGrade: "A-",
      percentage: 91.5,
      assignments: [
        { name: "Assignment 1", grade: "95", weight: "10%", date: "2024-01-05" },
        { name: "Assignment 2", grade: "88", weight: "10%", date: "2024-01-12" },
        { name: "Midterm Exam", grade: "92", weight: "25%", date: "2024-01-20" },
        { name: "Assignment 3", grade: "Pending", weight: "10%", date: "2024-01-25" },
        { name: "Final Project", grade: "Not Started", weight: "30%", date: "2024-02-15" },
        { name: "Final Exam", grade: "Not Started", weight: "15%", date: "2024-02-20" },
      ],
    },
    {
      course: "MATH 152 - Calculus II",
      instructor: "Prof. Michael Johnson",
      currentGrade: "B+",
      percentage: 87.2,
      assignments: [
        { name: "Quiz 1", grade: "85", weight: "5%", date: "2024-01-08" },
        { name: "Quiz 2", grade: "90", weight: "5%", date: "2024-01-15" },
        { name: "Homework Set 1", grade: "88", weight: "15%", date: "2024-01-10" },
        { name: "Midterm 1", grade: "84", weight: "20%", date: "2024-01-22" },
        { name: "Homework Set 2", grade: "Pending", weight: "15%", date: "2024-01-28" },
        { name: "Midterm 2", grade: "Not Started", weight: "20%", date: "2024-02-10" },
        { name: "Final Exam", grade: "Not Started", weight: "20%", date: "2024-02-18" },
      ],
    },
    {
      course: "PHYS 101 - General Physics I",
      instructor: "Dr. Emily Brown",
      currentGrade: "A",
      percentage: 94.3,
      assignments: [
        { name: "Lab Report 1", grade: "96", weight: "15%", date: "2024-01-07" },
        { name: "Lab Report 2", grade: "95", weight: "15%", date: "2024-01-14" },
        { name: "Quiz 1", grade: "92", weight: "10%", date: "2024-01-16" },
        { name: "Midterm Exam", grade: "93", weight: "25%", date: "2024-01-23" },
        { name: "Lab Report 3", grade: "Pending", weight: "15%", date: "2024-01-30" },
        { name: "Final Exam", grade: "Not Started", weight: "20%", date: "2024-02-16" },
      ],
    },
  ]

  const transcriptData = [
    {
      semester: "Fall 2023",
      courses: [
        { code: "CS 101", name: "Intro to Programming", credits: 4, grade: "A", points: 4.0 },
        { code: "MATH 151", name: "Calculus I", credits: 4, grade: "A-", points: 3.7 },
        { code: "ENG 101", name: "English Composition I", credits: 3, grade: "B+", points: 3.3 },
        { code: "HIST 101", name: "World History", credits: 3, grade: "A", points: 4.0 },
      ],
      gpa: 3.75,
      credits: 14,
    },
    {
      semester: "Spring 2023",
      courses: [
        { code: "CS 102", name: "Programming II", credits: 4, grade: "A", points: 4.0 },
        { code: "MATH 141", name: "Statistics", credits: 3, grade: "B+", points: 3.3 },
        { code: "PHYS 100", name: "Physics Fundamentals", credits: 4, grade: "A-", points: 3.7 },
        { code: "ART 101", name: "Art Appreciation", credits: 2, grade: "A", points: 4.0 },
      ],
      gpa: 3.73,
      credits: 13,
    },
  ]

  const getGradeColor = (grade: string) => {
    if (grade.startsWith("A")) return "text-green-600"
    if (grade.startsWith("B")) return "text-blue-600"
    if (grade.startsWith("C")) return "text-yellow-600"
    return "text-red-600"
  }

  const getStatusBadge = (grade: string) => {
    if (grade === "Pending") return <Badge variant="secondary">Pending</Badge>
    if (grade === "Not Started") return <Badge variant="outline">Not Started</Badge>
    return <Badge variant="default">{grade}</Badge>
  }

  return (
    <ERPLayout
      userRole="student"
      userName="John Doe"
      userEmail="john.doe@university.edu"
      pageTitle="Grades & Transcripts"
    >
      <div className="space-y-6">
        {/* GPA Overview */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current GPA</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">3.75</div>
              <p className="text-xs text-muted-foreground">Cumulative GPA</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Credits Earned</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">42</div>
              <p className="text-xs text-muted-foreground">Total credits completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Class Rank</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">15th</div>
              <p className="text-xs text-muted-foreground">Out of 250 students</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="current" className="space-y-6">
          <TabsList>
            <TabsTrigger value="current">Current Semester</TabsTrigger>
            <TabsTrigger value="transcript">Academic Transcript</TabsTrigger>
          </TabsList>

          <TabsContent value="current" className="space-y-6">
            {currentGrades.map((courseData, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{courseData.course}</CardTitle>
                      <CardDescription>{courseData.instructor}</CardDescription>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${getGradeColor(courseData.currentGrade)}`}>
                        {courseData.currentGrade}
                      </div>
                      <p className="text-sm text-muted-foreground">{courseData.percentage}%</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Course Progress</span>
                        <span>{courseData.percentage}%</span>
                      </div>
                      <Progress value={courseData.percentage} className="h-2" />
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-medium">Assignment Breakdown</h4>
                      <div className="space-y-2">
                        {courseData.assignments.map((assignment, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 rounded-lg border">
                            <div className="space-y-1">
                              <p className="font-medium text-sm">{assignment.name}</p>
                              <p className="text-xs text-muted-foreground">
                                Weight: {assignment.weight} • Due: {assignment.date}
                              </p>
                            </div>
                            <div className="text-right">{getStatusBadge(assignment.grade)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="transcript" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Academic Transcript</h3>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </div>

            {transcriptData.map((semester, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{semester.semester}</CardTitle>
                    <div className="text-right">
                      <p className="font-semibold">GPA: {semester.gpa}</p>
                      <p className="text-sm text-muted-foreground">{semester.credits} Credits</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {semester.courses.map((course, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="space-y-1">
                          <p className="font-medium text-sm">
                            {course.code} - {course.name}
                          </p>
                          <p className="text-xs text-muted-foreground">{course.credits} Credits</p>
                        </div>
                        <div className="text-right">
                          <p className={`font-bold ${getGradeColor(course.grade)}`}>{course.grade}</p>
                          <p className="text-xs text-muted-foreground">{course.points} Points</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}
