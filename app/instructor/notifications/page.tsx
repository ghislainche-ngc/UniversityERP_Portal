"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, CheckCircle, AlertTriangle, Calendar, BookOpen, Users, Settings } from "lucide-react"

export default function InstructorNotifications() {
  const notifications = [
    {
      id: "1",
      type: "academic",
      title: "Grade Submission Deadline",
      message: "Final grades for CS 201 are due by January 20, 2024 at 5:00 PM.",
      course: "CS 201",
      timestamp: "2024-01-14 3:00 PM",
      read: false,
      priority: "high",
    },
    {
      id: "2",
      type: "system",
      title: "New Student Enrolled",
      message: "Emma Thompson has been enrolled in your CS 301 Database Systems course.",
      course: "CS 301",
      timestamp: "2024-01-14 1:30 PM",
      read: false,
      priority: "medium",
    },
    {
      id: "3",
      type: "academic",
      title: "Assignment Submissions",
      message: "5 students have submitted Assignment 3 for CS 201. 3 submissions pending review.",
      course: "CS 201",
      timestamp: "2024-01-14 11:00 AM",
      read: true,
      priority: "medium",
    },
    {
      id: "4",
      type: "system",
      title: "Classroom Change",
      message: "Your CS 401 class on January 16 has been moved to CS Building 305.",
      course: "CS 401",
      timestamp: "2024-01-13 4:45 PM",
      read: false,
      priority: "high",
    },
    {
      id: "5",
      type: "academic",
      title: "Student Performance Alert",
      message: "David Wilson in CS 201 has missed 3 consecutive classes and has a failing grade.",
      course: "CS 201",
      timestamp: "2024-01-13 2:15 PM",
      read: true,
      priority: "high",
    },
    {
      id: "6",
      type: "system",
      title: "Faculty Meeting Reminder",
      message: "Department faculty meeting scheduled for January 18, 2024 at 2:00 PM in Conference Room A.",
      timestamp: "2024-01-12 9:00 AM",
      read: true,
      priority: "medium",
    },
    {
      id: "7",
      type: "academic",
      title: "Exam Schedule Approved",
      message: "Your midterm exam schedule for CS 201 has been approved and published to students.",
      course: "CS 201",
      timestamp: "2024-01-11 3:30 PM",
      read: true,
      priority: "low",
    },
    {
      id: "8",
      type: "system",
      title: "System Maintenance",
      message: "The grading system will be unavailable for maintenance on January 19 from 12-2 AM.",
      timestamp: "2024-01-10 5:00 PM",
      read: true,
      priority: "low",
    },
  ]

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "academic":
        return <BookOpen className="h-4 w-4" />
      case "system":
        return <Settings className="h-4 w-4" />
      case "student":
        return <Users className="h-4 w-4" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "academic":
        return "text-blue-600"
      case "system":
        return "text-purple-600"
      case "student":
        return "text-green-600"
      default:
        return "text-gray-600"
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge variant="destructive">High</Badge>
      case "medium":
        return <Badge variant="secondary">Medium</Badge>
      case "low":
        return <Badge variant="outline">Low</Badge>
      default:
        return null
    }
  }

  const unreadNotifications = notifications.filter((n) => !n.read)
  const academicNotifications = notifications.filter((n) => n.type === "academic")
  const systemNotifications = notifications.filter((n) => n.type === "system")
  const studentNotifications = notifications.filter((n) => n.type === "student")

  const markAsRead = (id: string) => {
    console.log(`Marking notification ${id} as read`)
  }

  const markAllAsRead = () => {
    console.log("Marking all notifications as read")
  }

  return (
    <ERPLayout
      userRole="instructor"
      userName="Dr. Sarah Smith"
      userEmail="sarah.smith@university.edu"
      pageTitle="Notifications"
    >
      <div className="space-y-6">
        {/* Notification Summary */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Notifications</CardTitle>
              <Bell className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{notifications.length}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unread</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{unreadNotifications.length}</div>
              <p className="text-xs text-muted-foreground">Require attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Academic</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{academicNotifications.length}</div>
              <p className="text-xs text-muted-foreground">Course related</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{systemNotifications.length}</div>
              <p className="text-xs text-muted-foreground">System updates</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="all">
                All Notifications
                {unreadNotifications.length > 0 && (
                  <Badge variant="destructive" className="ml-2">
                    {unreadNotifications.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="academic">Academic</TabsTrigger>
              <TabsTrigger value="system">System</TabsTrigger>
              <TabsTrigger value="student">Student</TabsTrigger>
            </TabsList>
            <Button variant="outline" onClick={markAllAsRead}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Mark All as Read
            </Button>
          </div>

          <TabsContent value="all" className="space-y-4">
            {notifications.map((notification) => (
              <Card key={notification.id} className={`${!notification.read ? "border-l-4 border-l-primary" : ""}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <div className={getNotificationColor(notification.type)}>
                          {getNotificationIcon(notification.type)}
                        </div>
                        <h4 className="font-semibold">{notification.title}</h4>
                        {getPriorityBadge(notification.priority)}
                        {!notification.read && <Badge variant="secondary">New</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground">{notification.message}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {notification.timestamp}
                        </div>
                        {notification.course && <span>Course: {notification.course}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!notification.read && (
                        <Button size="sm" variant="outline" onClick={() => markAsRead(notification.id)}>
                          Mark as Read
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="academic" className="space-y-4">
            {academicNotifications.map((notification) => (
              <Card key={notification.id} className={`${!notification.read ? "border-l-4 border-l-primary" : ""}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="text-blue-600">
                          <BookOpen className="h-4 w-4" />
                        </div>
                        <h4 className="font-semibold">{notification.title}</h4>
                        {getPriorityBadge(notification.priority)}
                        {!notification.read && <Badge variant="secondary">New</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground">{notification.message}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {notification.timestamp}
                        </div>
                        {notification.course && <span>Course: {notification.course}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!notification.read && (
                        <Button size="sm" variant="outline" onClick={() => markAsRead(notification.id)}>
                          Mark as Read
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="system" className="space-y-4">
            {systemNotifications.map((notification) => (
              <Card key={notification.id} className={`${!notification.read ? "border-l-4 border-l-primary" : ""}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="text-purple-600">
                          <Settings className="h-4 w-4" />
                        </div>
                        <h4 className="font-semibold">{notification.title}</h4>
                        {getPriorityBadge(notification.priority)}
                        {!notification.read && <Badge variant="secondary">New</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground">{notification.message}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {notification.timestamp}
                        </div>
                        {notification.course && <span>Course: {notification.course}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!notification.read && (
                        <Button size="sm" variant="outline" onClick={() => markAsRead(notification.id)}>
                          Mark as Read
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="student" className="space-y-4">
            {studentNotifications.length > 0 ? (
              studentNotifications.map((notification) => (
                <Card key={notification.id} className={`${!notification.read ? "border-l-4 border-l-primary" : ""}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <div className="text-green-600">
                            <Users className="h-4 w-4" />
                          </div>
                          <h4 className="font-semibold">{notification.title}</h4>
                          {getPriorityBadge(notification.priority)}
                          {!notification.read && <Badge variant="secondary">New</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{notification.message}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {notification.timestamp}
                          </div>
                          {notification.course && <span>Course: {notification.course}</span>}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {!notification.read && (
                          <Button size="sm" variant="outline" onClick={() => markAsRead(notification.id)}>
                            Mark as Read
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Student Notifications</h3>
                  <p className="text-muted-foreground">
                    You don't have any student-related notifications at the moment.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}
