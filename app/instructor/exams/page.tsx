"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { FileText, Calendar, Clock, Users, Plus, Edit, Trash2, Eye, Upload, Download } from "lucide-react"
import { useState } from "react"

export default function InstructorExams() {
  const [selectedCourse, setSelectedCourse] = useState("CS 201")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  const courses = [
    { code: "CS 201", name: "Data Structures", students: 28 },
    { code: "CS 301", name: "Database Systems", students: 22 },
    { code: "CS 401", name: "Software Engineering", students: 18 },
  ]

  const exams = [
    {
      id: "1",
      title: "Midterm Examination",
      course: "CS 201",
      type: "Midterm",
      date: "2024-02-15",
      time: "10:00 AM - 12:00 PM",
      duration: 120,
      totalMarks: 100,
      venue: "Main Hall A",
      status: "scheduled",
      studentsEnrolled: 28,
      studentsCompleted: 0,
      averageScore: null,
      instructions: "Bring calculator and student ID. No mobile phones allowed.",
    },
    {
      id: "2",
      title: "Quiz 3 - Binary Trees",
      course: "CS 201",
      type: "Quiz",
      date: "2024-01-20",
      time: "10:00 AM - 10:30 AM",
      duration: 30,
      totalMarks: 25,
      venue: "CS Building 201",
      status: "completed",
      studentsEnrolled: 28,
      studentsCompleted: 26,
      averageScore: 21.5,
      instructions: "Short quiz on binary tree operations.",
    },
    {
      id: "3",
      title: "Final Project Presentation",
      course: "CS 401",
      type: "Project",
      date: "2024-03-10",
      time: "1:00 PM - 5:00 PM",
      duration: 240,
      totalMarks: 100,
      venue: "CS Building 401",
      status: "draft",
      studentsEnrolled: 18,
      studentsCompleted: 0,
      averageScore: null,
      instructions: "15-minute presentation followed by Q&A session.",
    },
  ]

  const upcomingExams = exams.filter((exam) => exam.status === "scheduled")
  const draftExams = exams.filter((exam) => exam.status === "draft")
  const completedExams = exams.filter((exam) => exam.status === "completed")

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Badge variant="default">Scheduled</Badge>
      case "completed":
        return <Badge variant="secondary">Completed</Badge>
      case "draft":
        return <Badge variant="outline">Draft</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "Midterm":
      case "Final":
        return <FileText className="h-4 w-4" />
      case "Quiz":
        return <Clock className="h-4 w-4" />
      case "Project":
        return <Users className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  return (
    <ERPLayout
      userRole="instructor"
      userName="Dr. Sarah Smith"
      userEmail="sarah.smith@university.edu"
      pageTitle="Exam Management"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Exam Management</h2>
            <p className="text-muted-foreground">Create, schedule, and manage exams for your courses</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create New Exam
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Exam</DialogTitle>
                <DialogDescription>Set up a new exam for your course</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="examTitle">Exam Title</Label>
                    <Input id="examTitle" placeholder="e.g., Midterm Examination" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="examCourse">Course</Label>
                    <Select>
                      <SelectTrigger>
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
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="examType">Exam Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="quiz">Quiz</SelectItem>
                        <SelectItem value="midterm">Midterm</SelectItem>
                        <SelectItem value="final">Final</SelectItem>
                        <SelectItem value="project">Project</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="examDate">Date</Label>
                    <Input id="examDate" type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="examTime">Time</Label>
                    <Input id="examTime" type="time" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (minutes)</Label>
                    <Input id="duration" type="number" placeholder="120" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="totalMarks">Total Marks</Label>
                    <Input id="totalMarks" type="number" placeholder="100" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="venue">Venue</Label>
                    <Input id="venue" placeholder="Main Hall A" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instructions">Instructions</Label>
                  <Textarea id="instructions" placeholder="Exam instructions for students..." rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setIsCreateDialogOpen(false)}>Create Exam</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList>
            <TabsTrigger value="upcoming">
              Upcoming Exams
              {upcomingExams.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {upcomingExams.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="drafts">
              Drafts
              {draftExams.length > 0 && (
                <Badge variant="outline" className="ml-2">
                  {draftExams.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="results">Results & Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-4">
            {upcomingExams.map((exam) => (
              <Card key={exam.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        {getTypeIcon(exam.type)}
                        {exam.title}
                      </CardTitle>
                      <CardDescription>
                        {exam.course} • {exam.studentsEnrolled} students enrolled
                      </CardDescription>
                    </div>
                    {getStatusBadge(exam.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{new Date(exam.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {exam.time} ({exam.duration} min)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span>{exam.totalMarks} marks</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{exam.venue}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm">
                      <strong>Instructions:</strong> {exam.instructions}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                    <Button size="sm" variant="outline">
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Questions
                    </Button>
                    <Button size="sm" variant="outline">
                      <Users className="h-4 w-4 mr-2" />
                      Manage Students
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="drafts" className="space-y-4">
            {draftExams.map((exam) => (
              <Card key={exam.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        {getTypeIcon(exam.type)}
                        {exam.title}
                      </CardTitle>
                      <CardDescription>{exam.course} • Draft exam</CardDescription>
                    </div>
                    {getStatusBadge(exam.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{new Date(exam.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {exam.time} ({exam.duration} min)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span>{exam.totalMarks} marks</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{exam.venue}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Continue Editing
                    </Button>
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                    <Button size="sm" variant="outline">
                      Publish
                    </Button>
                    <Button size="sm" variant="outline">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            {completedExams.map((exam) => (
              <Card key={exam.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        {getTypeIcon(exam.type)}
                        {exam.title}
                      </CardTitle>
                      <CardDescription>
                        {exam.course} • {exam.studentsCompleted}/{exam.studentsEnrolled} students completed
                      </CardDescription>
                    </div>
                    {getStatusBadge(exam.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{new Date(exam.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {exam.time} ({exam.duration} min)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span>{exam.totalMarks} marks</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>
                        Avg: {exam.averageScore?.toFixed(1)}/{exam.totalMarks}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-2" />
                      View Results
                    </Button>
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Export Grades
                    </Button>
                    <Button size="sm" variant="outline">
                      Grade Papers
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Exams</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{exams.length}</div>
                  <p className="text-xs text-muted-foreground">This semester</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">86.0%</div>
                  <p className="text-xs text-muted-foreground">Across all exams</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">92.9%</div>
                  <p className="text-xs text-muted-foreground">Students completing exams</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Exam Performance Analytics</CardTitle>
                <CardDescription>Detailed performance breakdown by exam</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Exam</TableHead>
                        <TableHead>Course</TableHead>
                        <TableHead className="text-center">Students</TableHead>
                        <TableHead className="text-center">Average Score</TableHead>
                        <TableHead className="text-center">Highest Score</TableHead>
                        <TableHead className="text-center">Pass Rate</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {completedExams.map((exam) => (
                        <TableRow key={exam.id}>
                          <TableCell className="font-medium">{exam.title}</TableCell>
                          <TableCell>{exam.course}</TableCell>
                          <TableCell className="text-center">{exam.studentsCompleted}</TableCell>
                          <TableCell className="text-center">
                            {exam.averageScore ? `${exam.averageScore.toFixed(1)}/${exam.totalMarks}` : "N/A"}
                          </TableCell>
                          <TableCell className="text-center">
                            {exam.averageScore
                              ? `${Math.min(exam.totalMarks, exam.averageScore + 5)}/${exam.totalMarks}`
                              : "N/A"}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="default">92%</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}
