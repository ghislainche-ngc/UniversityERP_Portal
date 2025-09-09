"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Clock, MapPin, BookOpen, AlertCircle, Download } from "lucide-react"

export default function StudentTimetable() {
  const weeklySchedule = [
    {
      day: "Monday",
      classes: [
        {
          time: "10:00 - 11:00 AM",
          course: "CS 201",
          title: "Data Structures",
          instructor: "Dr. Sarah Smith",
          room: "CS Building 201",
          type: "Lecture",
        },
        {
          time: "1:00 - 2:00 PM",
          course: "PHYS 101",
          title: "General Physics I",
          instructor: "Dr. Emily Brown",
          room: "Physics Lab 301",
          type: "Lab",
        },
      ],
    },
    {
      day: "Tuesday",
      classes: [
        {
          time: "11:00 - 12:30 PM",
          course: "ENG 102",
          title: "English Composition II",
          instructor: "Prof. Lisa Davis",
          room: "Humanities 210",
          type: "Lecture",
        },
        {
          time: "2:00 - 3:30 PM",
          course: "MATH 152",
          title: "Calculus II",
          instructor: "Prof. Michael Johnson",
          room: "Math Building 105",
          type: "Lecture",
        },
      ],
    },
    {
      day: "Wednesday",
      classes: [
        {
          time: "10:00 - 11:00 AM",
          course: "CS 201",
          title: "Data Structures",
          instructor: "Dr. Sarah Smith",
          room: "CS Building 201",
          type: "Lecture",
        },
        {
          time: "1:00 - 2:00 PM",
          course: "PHYS 101",
          title: "General Physics I",
          instructor: "Dr. Emily Brown",
          room: "Physics Lab 301",
          type: "Lab",
        },
      ],
    },
    {
      day: "Thursday",
      classes: [
        {
          time: "11:00 - 12:30 PM",
          course: "ENG 102",
          title: "English Composition II",
          instructor: "Prof. Lisa Davis",
          room: "Humanities 210",
          type: "Lecture",
        },
        {
          time: "2:00 - 3:30 PM",
          course: "MATH 152",
          title: "Calculus II",
          instructor: "Prof. Michael Johnson",
          room: "Math Building 105",
          type: "Lecture",
        },
      ],
    },
    {
      day: "Friday",
      classes: [
        {
          time: "10:00 - 11:00 AM",
          course: "CS 201",
          title: "Data Structures",
          instructor: "Dr. Sarah Smith",
          room: "CS Building 201",
          type: "Lecture",
        },
        {
          time: "1:00 - 2:00 PM",
          course: "PHYS 101",
          title: "General Physics I",
          instructor: "Dr. Emily Brown",
          room: "Physics Lab 301",
          type: "Lab",
        },
      ],
    },
  ]

  const upcomingExams = [
    {
      course: "MATH 152",
      title: "Calculus II Midterm",
      date: "2024-01-18",
      time: "2:00 - 4:00 PM",
      room: "Math Building 105",
      type: "Midterm",
      status: "upcoming",
    },
    {
      course: "CS 201",
      title: "Data Structures Final Project",
      date: "2024-02-15",
      time: "11:59 PM",
      room: "Online Submission",
      type: "Project",
      status: "scheduled",
    },
    {
      course: "PHYS 101",
      title: "Physics Lab Practical",
      date: "2024-02-08",
      time: "1:00 - 3:00 PM",
      room: "Physics Lab 301",
      type: "Practical",
      status: "scheduled",
    },
    {
      course: "ENG 102",
      title: "Final Research Paper",
      date: "2024-02-20",
      time: "11:59 PM",
      room: "Online Submission",
      type: "Assignment",
      status: "scheduled",
    },
  ]

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Lecture":
        return "bg-blue-100 text-blue-800"
      case "Lab":
        return "bg-green-100 text-green-800"
      case "Tutorial":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getExamStatusColor = (status: string) => {
    switch (status) {
      case "upcoming":
        return "destructive"
      case "scheduled":
        return "secondary"
      default:
        return "outline"
    }
  }

  return (
    <ERPLayout userRole="student" userName="John Doe" userEmail="john.doe@university.edu" pageTitle="Timetable & Exams">
      <div className="space-y-6">
        <Tabs defaultValue="timetable" className="space-y-6">
          <TabsList>
            <TabsTrigger value="timetable">Weekly Timetable</TabsTrigger>
            <TabsTrigger value="exams">Upcoming Exams</TabsTrigger>
          </TabsList>

          <TabsContent value="timetable" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Spring 2024 Schedule</h3>
                <p className="text-sm text-muted-foreground">Your weekly class timetable</p>
              </div>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Schedule
              </Button>
            </div>

            <div className="grid gap-4">
              {weeklySchedule.map((day, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      {day.day}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {day.classes.length === 0 ? (
                      <p className="text-muted-foreground text-center py-4">No classes scheduled</p>
                    ) : (
                      <div className="space-y-3">
                        {day.classes.map((classItem, idx) => (
                          <div key={idx} className="flex items-center justify-between p-4 rounded-lg border">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold">
                                  {classItem.course} - {classItem.title}
                                </h4>
                                <Badge className={getTypeColor(classItem.type)}>{classItem.type}</Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{classItem.instructor}</p>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  {classItem.time}
                                </div>
                                <div className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {classItem.room}
                                </div>
                              </div>
                            </div>
                            <Button size="sm" variant="outline">
                              Join Class
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="exams" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Upcoming Exams & Assessments</h3>
                <p className="text-sm text-muted-foreground">Important dates and deadlines</p>
              </div>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Calendar
              </Button>
            </div>

            <div className="grid gap-4">
              {upcomingExams.map((exam, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{exam.title}</h4>
                          <Badge variant={getExamStatusColor(exam.status)}>{exam.status}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{exam.course}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {exam.date}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {exam.time}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {exam.room}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <BookOpen className="h-4 w-4 mr-2" />
                          Study Materials
                        </Button>
                        {exam.status === "upcoming" && (
                          <Button size="sm">
                            <AlertCircle className="h-4 w-4 mr-2" />
                            Set Reminder
                          </Button>
                        )}
                      </div>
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
