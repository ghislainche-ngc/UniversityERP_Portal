"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, CheckCircle, AlertTriangle, Calendar, TrendingUp, CreditCard } from "lucide-react"

export default function FinanceNotifications() {
  const notifications = [
    {
      id: "1",
      type: "payment",
      title: "Large Payment Received",
      message: "Payment of 12,500,000 FCFA received from Engineering Department for lab equipment fees.",
      timestamp: "2024-01-14 3:30 PM",
      read: false,
      priority: "medium",
    },
    {
      id: "2",
      type: "overdue",
      title: "Payment Overdue Alert",
      message: "Student John Anderson has an overdue payment of 1,250,000 FCFA for tuition (15 days overdue).",
      timestamp: "2024-01-14 2:15 PM",
      read: false,
      priority: "high",
    },
    {
      id: "3",
      type: "marketing",
      title: "Campaign Budget Alert",
      message: "Spring 2024 Enrollment campaign has reached 80% of allocated budget (10,000,000 FCFA of 12,500,000 FCFA).",
      timestamp: "2024-01-14 11:45 AM",
      read: true,
      priority: "medium",
    },
    {
      id: "4",
      type: "system",
      title: "Monthly Report Generated",
      message: "December 2023 financial report has been generated and is ready for review.",
      timestamp: "2024-01-13 9:00 AM",
      read: true,
      priority: "low",
    },
    {
      id: "5",
      type: "payment",
      title: "Payment Plan Setup",
      message: "New payment plan created for Sarah Wilson - 3,000,000 FCFA total, 3 installments.",
      timestamp: "2024-01-13 4:20 PM",
      read: false,
      priority: "low",
    },
    {
      id: "6",
      type: "marketing",
      title: "Campaign Performance Update",
      message: "Graduate Program Promotion campaign achieved 189% ROI with 34 conversions this week.",
      timestamp: "2024-01-12 2:30 PM",
      read: true,
      priority: "medium",
    },
    {
      id: "7",
      type: "overdue",
      title: "Multiple Overdue Payments",
      message: "23 students have overdue payments totaling 22,800,000 FCFA. Automated reminders sent.",
      timestamp: "2024-01-12 10:00 AM",
      read: true,
      priority: "high",
    },
    {
      id: "8",
      type: "system",
      title: "Integration Update",
      message: "Payment gateway integration updated successfully. All transactions processing normally.",
      timestamp: "2024-01-11 6:00 PM",
      read: true,
      priority: "low",
    },
  ]

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "payment":
        return <CreditCard className="h-4 w-4" />
      case "overdue":
        return <AlertTriangle className="h-4 w-4" />
      case "marketing":
        return <TrendingUp className="h-4 w-4" />
      case "system":
        return <Bell className="h-4 w-4" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "payment":
        return "text-green-600"
      case "overdue":
        return "text-red-600"
      case "marketing":
        return "text-blue-600"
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
  const paymentNotifications = notifications.filter((n) => n.type === "payment")
  const overdueNotifications = notifications.filter((n) => n.type === "overdue")
  const marketingNotifications = notifications.filter((n) => n.type === "marketing")
  const systemNotifications = notifications.filter((n) => n.type === "system")

  const markAsRead = (id: string) => {
    console.log(`Marking notification ${id} as read`)
  }

  const markAllAsRead = () => {
    console.log("Marking all notifications as read")
  }

  return (
    <ERPLayout
      userRole="finance"
      userName="Jennifer Martinez"
      userEmail="jennifer.martinez@university.edu"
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
              <CardTitle className="text-sm font-medium">Payment Alerts</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{paymentNotifications.length}</div>
              <p className="text-xs text-muted-foreground">Payment related</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{overdueNotifications.length}</div>
              <p className="text-xs text-muted-foreground">Overdue payments</p>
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
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="overdue">Overdue</TabsTrigger>
              <TabsTrigger value="marketing">Marketing</TabsTrigger>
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

          <TabsContent value="payments" className="space-y-4">
            {paymentNotifications.map((notification) => (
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

          <TabsContent value="overdue" className="space-y-4">
            {overdueNotifications.map((notification) => (
              <Card key={notification.id} className={`${!notification.read ? "border-l-4 border-l-primary" : ""}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="text-red-600">
                          <AlertTriangle className="h-4 w-4" />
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

          <TabsContent value="marketing" className="space-y-4">
            {marketingNotifications.map((notification) => (
              <Card key={notification.id} className={`${!notification.read ? "border-l-4 border-l-primary" : ""}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="text-blue-600">
                          <TrendingUp className="h-4 w-4" />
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
                          <Bell className="h-4 w-4" />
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
