"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CreditCard, DollarSign, Calendar, Download, AlertCircle, CheckCircle, Clock } from "lucide-react"

export default function StudentPayments() {
  const paymentSummary = {
    totalDue: 8750,
    totalPaid: 5000,
    balance: 3750,
    nextDueDate: "2024-02-15",
  }

  const outstandingFees = [
    {
      id: "1",
      type: "Tuition Fee",
      description: "Spring 2024 Semester Tuition",
      amount: 5000,
      dueDate: "2024-02-15",
      status: "pending",
      semester: "Spring 2024",
    },
    {
      id: "2",
      type: "Lab Fee",
      description: "Physics Lab Fee",
      amount: 200,
      dueDate: "2024-02-15",
      status: "pending",
      semester: "Spring 2024",
    },
    {
      id: "3",
      type: "Library Fee",
      description: "Library Access and Services",
      amount: 100,
      dueDate: "2024-02-15",
      status: "pending",
      semester: "Spring 2024",
    },
    {
      id: "4",
      type: "Late Payment Fee",
      description: "Late payment penalty",
      amount: 25,
      dueDate: "2024-01-20",
      status: "overdue",
      semester: "Spring 2024",
    },
  ]

  const paymentHistory = [
    {
      id: "p1",
      date: "2024-01-15",
      description: "Tuition Fee - Spring 2024",
      amount: 2500,
      method: "Credit Card",
      status: "completed",
      transactionId: "TXN-2024-001",
    },
    {
      id: "p2",
      date: "2024-01-10",
      description: "Registration Fee",
      amount: 50,
      method: "Bank Transfer",
      status: "completed",
      transactionId: "TXN-2024-002",
    },
    {
      id: "p3",
      date: "2023-12-20",
      description: "Tuition Fee - Fall 2023",
      amount: 2500,
      method: "Credit Card",
      status: "completed",
      transactionId: "TXN-2023-045",
    },
    {
      id: "p4",
      date: "2023-12-15",
      description: "Lab Fee - Fall 2023",
      amount: 200,
      method: "Online Payment",
      status: "completed",
      transactionId: "TXN-2023-044",
    },
  ]

  const paymentPlans = [
    {
      id: "plan1",
      name: "Full Payment",
      description: "Pay the entire balance at once",
      discount: "5% discount",
      amount: 3562.5,
      dueDate: "2024-02-15",
    },
    {
      id: "plan2",
      name: "Two Installments",
      description: "Split payment into 2 equal parts",
      discount: "2% discount",
      amount: 1837.5,
      dueDate: "2024-02-15, 2024-03-15",
    },
    {
      id: "plan3",
      name: "Monthly Plan",
      description: "Pay in 4 monthly installments",
      discount: "No discount",
      amount: 937.5,
      dueDate: "Monthly until May 2024",
    },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        )
      case "overdue":
        return (
          <Badge variant="destructive">
            <AlertCircle className="h-3 w-3 mr-1" />
            Overdue
          </Badge>
        )
      case "paid":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Paid
          </Badge>
        )
      case "completed":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const paymentProgress = (paymentSummary.totalPaid / paymentSummary.totalDue) * 100

  return (
    <ERPLayout userRole="student" userName="John Doe" userEmail="john.doe@university.edu" pageTitle="Fees & Payments">
      <div className="space-y-6">
        {/* Payment Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Due</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${paymentSummary.totalDue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Spring 2024 semester</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Amount Paid</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">${paymentSummary.totalPaid.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">{paymentProgress.toFixed(1)}% completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Outstanding Balance</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">${paymentSummary.balance.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Due by {paymentSummary.nextDueDate}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Next Due Date</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{paymentSummary.nextDueDate}</div>
              <p className="text-xs text-muted-foreground">15 days remaining</p>
            </CardContent>
          </Card>
        </div>

        {/* Payment Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Progress</CardTitle>
            <CardDescription>Your payment status for Spring 2024 semester</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Payment Progress</span>
                <span>{paymentProgress.toFixed(1)}%</span>
              </div>
              <Progress value={paymentProgress} className="h-3" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>${paymentSummary.totalPaid.toLocaleString()} paid</span>
                <span>${paymentSummary.balance.toLocaleString()} remaining</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="outstanding" className="space-y-6">
          <TabsList>
            <TabsTrigger value="outstanding">Outstanding Fees</TabsTrigger>
            <TabsTrigger value="history">Payment History</TabsTrigger>
            <TabsTrigger value="plans">Payment Plans</TabsTrigger>
          </TabsList>

          <TabsContent value="outstanding" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Outstanding Fees</h3>
                <p className="text-sm text-muted-foreground">Fees that require payment</p>
              </div>
              <Button>
                <CreditCard className="h-4 w-4 mr-2" />
                Pay All Fees
              </Button>
            </div>

            <div className="grid gap-4">
              {outstandingFees.map((fee) => (
                <Card key={fee.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{fee.type}</h4>
                          {getStatusBadge(fee.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">{fee.description}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            Due: {fee.dueDate}
                          </div>
                          <span>Semester: {fee.semester}</span>
                        </div>
                      </div>
                      <div className="text-right space-y-2">
                        <div className="text-2xl font-bold">${fee.amount.toLocaleString()}</div>
                        <Button size="sm">
                          <CreditCard className="h-4 w-4 mr-2" />
                          Pay Now
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Payment History</h3>
                <p className="text-sm text-muted-foreground">Your completed payment transactions</p>
              </div>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download Statement
              </Button>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="space-y-0">
                  {paymentHistory.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-6 border-b last:border-b-0">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{payment.description}</h4>
                          {getStatusBadge(payment.status)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {payment.date}
                          </div>
                          <span>Method: {payment.method}</span>
                          <span>ID: {payment.transactionId}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">${payment.amount.toLocaleString()}</div>
                        <Button size="sm" variant="outline">
                          <Download className="h-4 w-4 mr-2" />
                          Receipt
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="plans" className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold">Payment Plans</h3>
              <p className="text-sm text-muted-foreground">Choose a payment plan that works for you</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {paymentPlans.map((plan) => (
                <Card key={plan.id} className="relative">
                  <CardHeader>
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Amount per payment:</span>
                        <span className="font-bold">${plan.amount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Due dates:</span>
                        <span className="text-sm">{plan.dueDate}</span>
                      </div>
                      {plan.discount !== "No discount" && (
                        <div className="flex justify-between text-green-600">
                          <span>Savings:</span>
                          <span className="font-medium">{plan.discount}</span>
                        </div>
                      )}
                    </div>
                    <Button className="w-full">Select Plan</Button>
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
