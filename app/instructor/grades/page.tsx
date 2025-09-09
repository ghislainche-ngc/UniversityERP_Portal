"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Download, Upload, Save, BarChart3 } from "lucide-react"
import { useState } from "react"

export default function InstructorGrades() {
  const [selectedCourse, setSelectedCourse] = useState("CS 201")
  const [selectedAssignment, setSelectedAssignment] = useState("midterm")

  const courses = [
    { code: "CS 201", name: "Data Structures", students: 28 },
    { code: "CS 301", name: "Database Systems", students: 22 },
    { code: "CS 401", name: "Software Engineering", students: 18 },
  ]

  const assignments = [
    { id: "midterm", name: "Midterm Exam", maxPoints: 100, submitted: 28, graded: 23 },
    { id: "assignment3", name: "Assignment 3", maxPoints: 50, submitted: 28, graded: 28 },
    { id: "quiz2", name: "Quiz 2", maxPoints: 25, submitted: 26, graded: 26 },
    { id: "project1", name: "Project 1", maxPoints: 100, submitted: 25, graded: 20 },
  ]

  const students = [
    {
      id: "001",
      name: "Alice Johnson",
      email: "alice.johnson@student.edu",
      midterm: 92,
      assignment3: 45,
      quiz2: 23,
      project1: 88,
      average: 89.2,
    },
    {
      id: "002",
      name: "Bob Smith",
      email: "bob.smith@student.edu",
      midterm: 85,
      assignment3: 42,
      quiz2: 21,
      project1: 82,
      average: 84.1,
    },
    {
      id: "003",
      name: "Carol Davis",
      email: "carol.davis@student.edu",
      midterm: 78,
      assignment3: 38,
      quiz2: 19,
      project1: 75,
      average: 78.3,
    },
    {
      id: "004",
      name: "David Wilson",
      email: "david.wilson@student.edu",
      midterm: null,
      assignment3: 47,
      quiz2: 24,
      project1: 91,
      average: 87.4,
    },
    {
      id: "005",
      name: "Emma Brown",
      email: "emma.brown@student.edu",
      midterm: 95,
      assignment3: 49,
      quiz2: 25,
      project1: 94,
      average: 93.1,
    },
  ]

  const getGradeColor = (grade: number | null, maxPoints: number) => {
    if (grade === null) return "text-muted-foreground"
    const percentage = (grade / maxPoints) * 100
    if (percentage >= 90) return "text-green-600"
    if (percentage >= 80) return "text-blue-600"
    if (percentage >= 70) return "text-yellow-600"
    return "text-red-600"
  }

  const getLetterGrade = (average: number) => {
    if (average >= 93) return "A"
    if (average >= 90) return "A-"
    if (average >= 87) return "B+"
    if (average >= 83) return "B"
    if (average >= 80) return "B-"
    if (average >= 77) return "C+"
    if (average >= 73) return "C"
    if (average >= 70) return "C-"
    if (average >= 67) return "D+"
    if (average >= 63) return "D"
    if (average >= 60) return "D-"
    return "F"
  }

  return (
    <ERPLayout
      userRole="instructor"
      userName="Dr. Sarah Smith"
      userEmail="sarah.smith@university.edu"
      pageTitle="Grade Management"
    >
      <div className="space-y-6">
        {/* Course Selection */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Select course" />
              </SelectTrigger>
              <SelectContent>
                {courses.map((course) => (
                  <SelectItem key={course.code} value={course.code}>
                    {course.code} - {course.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="text-sm text-muted-foreground">
              {courses.find((c) => c.code === selectedCourse)?.students} students enrolled
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Import Grades
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Grades
            </Button>
          </div>
        </div>

        <Tabs defaultValue="gradebook" className="space-y-6">
          <TabsList>
            <TabsTrigger value="gradebook">Gradebook</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="gradebook" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Student Gradebook - {selectedCourse}</CardTitle>
                    <CardDescription>Manage grades for all students in this course</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input placeholder="Search students..." className="w-64 pl-10" />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead className="text-center">
                          Midterm
                          <br />
                          (100 pts)
                        </TableHead>
                        <TableHead className="text-center">
                          Assignment 3<br />
                          (50 pts)
                        </TableHead>
                        <TableHead className="text-center">
                          Quiz 2<br />
                          (25 pts)
                        </TableHead>
                        <TableHead className="text-center">
                          Project 1<br />
                          (100 pts)
                        </TableHead>
                        <TableHead className="text-center">Average</TableHead>
                        <TableHead className="text-center">Letter Grade</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{student.name}</p>
                              <p className="text-xs text-muted-foreground">{student.email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            {student.midterm !== null ? (
                              <Input
                                type="number"
                                value={student.midterm}
                                className={`w-16 text-center ${getGradeColor(student.midterm, 100)}`}
                                max={100}
                                min={0}
                              />
                            ) : (
                              <Badge variant="secondary">Pending</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            <Input
                              type="number"
                              value={student.assignment3}
                              className={`w-16 text-center ${getGradeColor(student.assignment3, 50)}`}
                              max={50}
                              min={0}
                            />
                          </TableCell>
                          <TableCell className="text-center">
                            <Input
                              type="number"
                              value={student.quiz2}
                              className={`w-16 text-center ${getGradeColor(student.quiz2, 25)}`}
                              max={25}
                              min={0}
                            />
                          </TableCell>
                          <TableCell className="text-center">
                            <Input
                              type="number"
                              value={student.project1}
                              className={`w-16 text-center ${getGradeColor(student.project1, 100)}`}
                              max={100}
                              min={0}
                            />
                          </TableCell>
                          <TableCell className="text-center font-semibold">{student.average.toFixed(1)}%</TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className="font-semibold">
                              {getLetterGrade(student.average)}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="flex justify-end mt-4">
                  <Button>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="assignments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Assignment Management</CardTitle>
                <CardDescription>Create and manage assignments for {selectedCourse}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {assignments.map((assignment) => (
                    <div key={assignment.id} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="space-y-1">
                        <h4 className="font-medium">{assignment.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          Max Points: {assignment.maxPoints} • Submitted: {assignment.submitted} • Graded:{" "}
                          {assignment.graded}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={assignment.graded === assignment.submitted ? "default" : "secondary"}>
                          {assignment.graded}/{assignment.submitted} graded
                        </Badge>
                        <Button size="sm" variant="outline">
                          Grade
                        </Button>
                        <Button size="sm" variant="outline">
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                  <Button className="w-full bg-transparent" variant="outline">
                    Create New Assignment
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Class Average</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">87.3%</div>
                  <p className="text-xs text-muted-foreground">+2.1% from last assignment</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Students Passing</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">26/28</div>
                  <p className="text-xs text-muted-foreground">92.9% pass rate</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Assignments Pending</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">5</div>
                  <p className="text-xs text-muted-foreground">Need grading</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Grade Distribution</CardTitle>
                <CardDescription>Performance breakdown for {selectedCourse}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <h4 className="font-medium">Letter Grade Distribution</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm">A (90-100%)</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 bg-muted rounded-full h-2">
                              <div className="bg-green-500 h-2 rounded-full" style={{ width: "35%" }}></div>
                            </div>
                            <span className="text-sm font-medium">10 students</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">B (80-89%)</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 bg-muted rounded-full h-2">
                              <div className="bg-blue-500 h-2 rounded-full" style={{ width: "50%" }}></div>
                            </div>
                            <span className="text-sm font-medium">14 students</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">C (70-79%)</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 bg-muted rounded-full h-2">
                              <div className="bg-yellow-500 h-2 rounded-full" style={{ width: "14%" }}></div>
                            </div>
                            <span className="text-sm font-medium">4 students</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">D/F (Below 70%)</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 bg-muted rounded-full h-2">
                              <div className="bg-red-500 h-2 rounded-full" style={{ width: "0%" }}></div>
                            </div>
                            <span className="text-sm font-medium">0 students</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">Performance Insights</h4>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>• Class is performing above average</p>
                        <p>• No students currently failing</p>
                        <p>• Strong performance on recent assignments</p>
                        <p>• Consider increasing difficulty for next assignment</p>
                      </div>
                    </div>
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
