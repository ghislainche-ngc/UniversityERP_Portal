"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, CheckCircle, AlertCircle, Calendar, BookOpen, CreditCard, Settings } from "lucide-react"

export default function StudentNotifications() {
  const notifications = [
    {
      id: "1",
      type: "academic",
      title: "Assignment Due Reminder",
      message: "Your Data Structures Assignment 3 is due tomorrow at 11:59 PM.",
      course: "CS 201",
      timestamp: "2024-01-14 2:00 PM",
      read: false,
      priority: "high",
    },
    {
      id: "2",
      type: "financial",
      title: "Payment Due Soon",
      message: "Your tuition payment of 1,875,000 FCFA is due on February 15, 2024.",
      timestamp: "2024-01-14 10:00 AM",
      read: false,
      priority: "high",
    },
    {
      id: "3",
      type: "academic",
      title: "Grade Posted",
      message: "Your grade for Physics Lab Report 2 has been posted: 95/100 (A)",
      course: "PHYS 101",
      timestamp: "2024-01-13 4:30 PM",
      read: true,
      priority: "medium",
    },
    {
      id: "4",
      type: "system",
      title: "Course Registration Opens",
      message: "Registration for Fall 2024 courses opens on March 8, 2024.",
      timestamp: "2024-01-13 9:00 AM",
      read: false,
      priority: "medium",
    },
    {
      id: "5",
      type: "academic",
      title: "Class Cancelled",
      message: "Calculus II class on January 16 has been cancelled due to instructor illness.",
      course: "MATH 152",
      timestamp: "2024-01-12 8:00 AM",
      read: true,
      priority: "medium",
    },
    {
      id: "6",
      type: "system",
      title: "System Maintenance",
      message: "The student portal will be unavailable for maintenance on January 20 from 2-4 AM.",
      timestamp: "2024-01-11 6:00 PM",
      read: true,
      priority: "low",
    },
    {
      id: "7",
      type: "financial",
      title: "Scholarship Application Available",
      message: "Applications for the Merit Scholarship are now open. Deadline: April 30, 2024.",
      timestamp: "2024-01-10 12:00 PM",
      read: false,
      priority: "medium",
    },
    {
      id: "8",
      type: "academic",
      title: "Exam Schedule Released",
      message: "The midterm exam schedule for Spring 2024 has been published.",
      timestamp: "2024-01-09 3:00 PM",
      read: true,
      priority: "medium",
    },
  ]

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "academic":
        return <BookOpen className="h-4 w-4" />
      case "financial":
        return <CreditCard className="h-4 w-4" />
      case "system":
        return <Settings className="h-4 w-4" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "academic":
        return "text-blue-600"
      case "financial":
        return "text-green-600"
      case "system":
        return "text-purple-600"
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
  const financialNotifications = notifications.filter((n) => n.type === "financial")
  const systemNotifications = notifications.filter((n) => n.type === "system")

  const markAsRead = (id: string) => {
    // In a real app, this would update the notification status
    console.log(`Marking notification ${id} as read`)
  }

  const markAllAsRead = () => {
    // In a real app, this would mark all notifications as read
    console.log("Marking all notifications as read")
  }

  return (
    <ERPLayout userRole="student" userName="John Doe" userEmail="john.doe@university.edu" pageTitle="Notifications">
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
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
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
              <CardTitle className="text-sm font-medium">Financial</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{financialNotifications.length}</div>
              <p className="text-xs text-muted-foreground">Payment related</p>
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
              <TabsTrigger value="financial">Financial</TabsTrigger>
              <TabsTrigger value="system">System</TabsTrigger>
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

          <TabsContent value="financial" className="space-y-4">
            {financialNotifications.map((notification) => (
              <Card key={notification.id} className={`${!notification.read ? "border-l-4 border-l-primary" : ""}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="text-green-600">
                          <CreditCard className="h-4 w-4" />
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
        </Tabs>
      </div>
    </ERPLayout>
  )
}
