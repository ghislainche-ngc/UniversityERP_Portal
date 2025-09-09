"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { UserCheck, UserX, Clock, Calendar, Search, Save, Download } from "lucide-react"
import { useState } from "react"

interface Student {
  id: string
  name: string
  email: string
  attendance: Record<string, string>
  totalClasses: number
  present: number
  absent: number
  late: number
  percentage: number
}

interface Course {
  code: string
  name: string
  students: number
  schedule: string
}

interface ClassSession {
  date: string
  topic: string
  present: number
  absent: number
  late: number
}

export default function InstructorAttendance() {
  const [selectedCourse, setSelectedCourse] = useState("CS 201")
  const [selectedDate, setSelectedDate] = useState("2024-01-15")

  const courses: Course[] = [
    { code: "CS 201", name: "Data Structures", students: 28, schedule: "MWF 10:00-11:00 AM" },
    { code: "CS 301", name: "Database Systems", students: 22, schedule: "TTh 2:00-3:30 PM" },
    { code: "CS 401", name: "Software Engineering", students: 18, schedule: "MWF 1:00-2:00 PM" },
  ]

  const students: Student[] = [
    {
      id: "STU-001",
      name: "Alice Johnson",
      email: "alice.johnson@student.edu",
      attendance: {
        "2024-01-15": "present",
        "2024-01-13": "present",
        "2024-01-10": "absent",
        "2024-01-08": "present",
        "2024-01-05": "late",
      },
      totalClasses: 15,
      present: 12,
      absent: 2,
      late: 1,
      percentage: 86.7,
    },
    {
      id: "STU-002",
      name: "Bob Smith",
      email: "bob.smith@student.edu",
      attendance: {
        "2024-01-15": "present",
        "2024-01-13": "late",
        "2024-01-10": "present",
        "2024-01-08": "absent",
        "2024-01-05": "present",
      },
      totalClasses: 15,
      present: 11,
      absent: 3,
      late: 1,
      percentage: 80.0,
    },
    {
      id: "STU-003",
      name: "Carol Davis",
      email: "carol.davis@student.edu",
      attendance: {
        "2024-01-15": "absent",
        "2024-01-13": "present",
        "2024-01-10": "present",
        "2024-01-08": "present",
        "2024-01-05": "present",
      },
      totalClasses: 15,
      present: 13,
      absent: 1,
      late: 1,
      percentage: 93.3,
    },
    {
      id: "STU-004",
      name: "David Wilson",
      email: "david.wilson@student.edu",
      attendance: {
        "2024-01-15": "late",
        "2024-01-13": "present",
        "2024-01-10": "present",
        "2024-01-08": "present",
        "2024-01-05": "present",
      },
      totalClasses: 15,
      present: 14,
      absent: 0,
      late: 1,
      percentage: 96.7,
    },
  ]

  const recentClasses: ClassSession[] = [
    { date: "2024-01-15", topic: "Binary Search Trees", present: 26, absent: 2, late: 0 },
    { date: "2024-01-13", topic: "Linked Lists Implementation", present: 25, absent: 1, late: 2 },
    { date: "2024-01-10", topic: "Array Data Structures", present: 24, absent: 3, late: 1 },
    { date: "2024-01-08", topic: "Algorithm Complexity", present: 27, absent: 1, late: 0 },
  ]

  const getAttendanceStatus = (status: string) => {
    switch (status) {
      case "present":
        return (
          <Badge variant="default" className="bg-green-500">
            Present
          </Badge>
        )
      case "absent":
        return <Badge variant="destructive">Absent</Badge>
      case "late":
        return (
          <Badge variant="secondary" className="bg-yellow-500">
            Late
          </Badge>
        )
      default:
        return <Badge variant="outline">-</Badge>
    }
  }

  const getAttendanceColor = (percentage: number) => {
    if (percentage >= 90) return "text-green-600"
    if (percentage >= 75) return "text-yellow-600"
    return "text-red-600"
  }

  const updateAttendance = (studentId: string, status: string) => {
    console.log(`Updating attendance for ${studentId}: ${status}`)
  }

  return (
    <ERPLayout
      userRole="instructor"
      userName="Dr. Sarah Smith"
      userEmail="sarah.smith@university.edu"
      pageTitle="Attendance Recording"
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
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        <Tabs defaultValue="today" className="space-y-6">
          <TabsList>
            <TabsTrigger value="today">Today's Attendance</TabsTrigger>
            <TabsTrigger value="overview">Attendance Overview</TabsTrigger>
            <TabsTrigger value="history">Class History</TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Take Attendance - {selectedCourse}</CardTitle>
                    <CardDescription>
                      {new Date(selectedDate).toLocaleDateString()} •{" "}
                      {courses.find((c) => c.code === selectedCourse)?.schedule}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="classDate">Class Date:</Label>
                    <Input
                      id="classDate"
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-40"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Class started at 10:00 AM • Mark attendance for each student</span>
                  </div>

                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student</TableHead>
                          <TableHead className="text-center">Status</TableHead>
                          <TableHead className="text-center">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {students.map((student) => (
                          <TableRow key={student.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{student.name}</p>
                                <p className="text-xs text-muted-foreground">{student.id}</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">
                              {getAttendanceStatus(student.attendance[selectedDate] || "absent")}
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex justify-center gap-1">
                                <Button
                                  size="sm"
                                  variant={student.attendance[selectedDate] === "present" ? "default" : "outline"}
                                  onClick={() => updateAttendance(student.id, "present")}
                                  className="h-8 w-8 p-0"
                                >
                                  <UserCheck className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant={student.attendance[selectedDate] === "late" ? "secondary" : "outline"}
                                  onClick={() => updateAttendance(student.id, "late")}
                                  className="h-8 w-8 p-0"
                                >
                                  <Clock className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant={student.attendance[selectedDate] === "absent" ? "destructive" : "outline"}
                                  onClick={() => updateAttendance(student.id, "absent")}
                                  className="h-8 w-8 p-0"
                                >
                                  <UserX className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="text-sm text-muted-foreground">
                      Present: {students.filter((s) => s.attendance[selectedDate] === "present").length} • Late:{" "}
                      {students.filter((s) => s.attendance[selectedDate] === "late").length} • Absent:{" "}
                      {students.filter((s) => s.attendance[selectedDate] === "absent").length}
                    </div>
                    <Button>
                      <Save className="h-4 w-4 mr-2" />
                      Save Attendance
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Attendance Overview - {selectedCourse}</CardTitle>
                    <CardDescription>Student attendance summary for the semester</CardDescription>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search students..." className="w-64 pl-10" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead className="text-center">Total Classes</TableHead>
                        <TableHead className="text-center">Present</TableHead>
                        <TableHead className="text-center">Late</TableHead>
                        <TableHead className="text-center">Absent</TableHead>
                        <TableHead className="text-center">Attendance %</TableHead>
                        <TableHead className="text-center">Status</TableHead>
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
                          <TableCell className="text-center">{student.totalClasses}</TableCell>
                          <TableCell className="text-center text-green-600">{student.present}</TableCell>
                          <TableCell className="text-center text-yellow-600">{student.late}</TableCell>
                          <TableCell className="text-center text-red-600">{student.absent}</TableCell>
                          <TableCell className={`text-center font-semibold ${getAttendanceColor(student.percentage)}`}>
                            {student.percentage.toFixed(1)}%
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={student.percentage >= 75 ? "default" : "destructive"}>
                              {student.percentage >= 75 ? "Good" : "At Risk"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Class History - {selectedCourse}</CardTitle>
                <CardDescription>Previous class sessions and attendance records</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentClasses.map((classSession, index) => (
                    <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <h4 className="font-medium">{new Date(classSession.date).toLocaleDateString()}</h4>
                        </div>
                        <p className="text-sm text-muted-foreground">{classSession.topic}</p>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <UserCheck className="h-4 w-4 text-green-600" />
                          <span>{classSession.present} Present</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4 text-yellow-600" />
                          <span>{classSession.late} Late</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <UserX className="h-4 w-4 text-red-600" />
                          <span>{classSession.absent} Absent</span>
                        </div>
                        <Button size="sm" variant="outline">
                          View Details
                        </Button>
                      </div>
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
