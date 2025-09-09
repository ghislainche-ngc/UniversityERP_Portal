"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, CheckCircle, XCircle, Clock, AlertTriangle, Download } from "lucide-react"

export default function StudentAttendance() {
  const attendanceOverview = [
    {
      course: "CS 201 - Data Structures",
      totalClasses: 24,
      attended: 23,
      percentage: 95.8,
      status: "excellent",
    },
    {
      course: "MATH 152 - Calculus II",
      totalClasses: 20,
      attended: 18,
      percentage: 90.0,
      status: "good",
    },
    {
      course: "PHYS 101 - General Physics I",
      totalClasses: 22,
      attended: 21,
      percentage: 95.5,
      status: "excellent",
    },
    {
      course: "ENG 102 - English Composition II",
      totalClasses: 18,
      attended: 17,
      percentage: 94.4,
      status: "excellent",
    },
  ]

  const attendanceHistory = [
    {
      date: "2024-01-15",
      course: "CS 201",
      status: "present",
      time: "10:00 AM",
      notes: "",
    },
    {
      date: "2024-01-15",
      course: "PHYS 101",
      status: "present",
      time: "1:00 PM",
      notes: "",
    },
    {
      date: "2024-01-14",
      course: "MATH 152",
      status: "present",
      time: "2:00 PM",
      notes: "",
    },
    {
      date: "2024-01-14",
      course: "ENG 102",
      status: "present",
      time: "11:00 AM",
      notes: "",
    },
    {
      date: "2024-01-12",
      course: "CS 201",
      status: "absent",
      time: "10:00 AM",
      notes: "Medical appointment",
    },
    {
      date: "2024-01-12",
      course: "PHYS 101",
      status: "late",
      time: "1:00 PM",
      notes: "Arrived 15 minutes late",
    },
    {
      date: "2024-01-11",
      course: "MATH 152",
      status: "present",
      time: "2:00 PM",
      notes: "",
    },
    {
      date: "2024-01-11",
      course: "ENG 102",
      status: "present",
      time: "11:00 AM",
      notes: "",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "excellent":
        return "text-green-600"
      case "good":
        return "text-blue-600"
      case "warning":
        return "text-yellow-600"
      case "critical":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  const getAttendanceStatusBadge = (status: string) => {
    switch (status) {
      case "present":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Present
          </Badge>
        )
      case "absent":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Absent
          </Badge>
        )
      case "late":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Late
          </Badge>
        )
      case "excused":
        return (
          <Badge variant="outline">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Excused
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getProgressColor = (percentage: number) => {
    if (percentage >= 95) return "bg-green-500"
    if (percentage >= 85) return "bg-blue-500"
    if (percentage >= 75) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <ERPLayout userRole="student" userName="John Doe" userEmail="john.doe@university.edu" pageTitle="Attendance">
      <div className="space-y-6">
        {/* Overall Attendance Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overall Attendance</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">94.2%</div>
              <p className="text-xs text-muted-foreground">Excellent performance</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Classes Attended</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">79</div>
              <p className="text-xs text-muted-foreground">Out of 84 total classes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Late Arrivals</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">3</div>
              <p className="text-xs text-muted-foreground">This semester</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Absences</CardTitle>
              <XCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">2</div>
              <p className="text-xs text-muted-foreground">This semester</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Course Overview</TabsTrigger>
            <TabsTrigger value="history">Attendance History</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Attendance by Course</h3>
                <p className="text-sm text-muted-foreground">Your attendance record for each enrolled course</p>
              </div>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download Report
              </Button>
            </div>

            <div className="grid gap-4">
              {attendanceOverview.map((course, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{course.course}</CardTitle>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getStatusColor(course.status)}`}>
                          {course.percentage}%
                        </div>
                        <p className="text-sm text-muted-foreground capitalize">{course.status}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span>
                        {course.attended} out of {course.totalClasses} classes attended
                      </span>
                      <span>{course.totalClasses - course.attended} absences</span>
                    </div>
                    <div className="space-y-2">
                      <Progress value={course.percentage} className="h-3" />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>0%</span>
                        <span>100%</span>
                      </div>
                    </div>
                    {course.percentage < 75 && (
                      <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <p className="text-sm text-red-600">Warning: Attendance below minimum requirement (75%)</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Recent Attendance History</h3>
                <p className="text-sm text-muted-foreground">Detailed record of your class attendance</p>
              </div>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export History
              </Button>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="space-y-0">
                  {attendanceHistory.map((record, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border-b last:border-b-0">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{record.course}</p>
                          {getAttendanceStatusBadge(record.status)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {record.date}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {record.time}
                          </div>
                        </div>
                        {record.notes && <p className="text-sm text-muted-foreground italic">Note: {record.notes}</p>}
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
