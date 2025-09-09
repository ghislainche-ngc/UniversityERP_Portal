"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Download, Send, Eye, DollarSign, Calendar, AlertTriangle } from "lucide-react"
import { useState } from "react"

export default function TuitionFees() {
  const [selectedSemester, setSelectedSemester] = useState("spring-2024")
  const [searchTerm, setSearchTerm] = useState("")

  const invoices = [
    {
      id: "INV-2024-001",
      student: "Alice Johnson",
      studentId: "STU001",
      email: "alice.johnson@student.edu",
      amount: 2500,
      dueDate: "2024-01-15",
      status: "paid",
      paidDate: "2024-01-10",
      type: "Tuition",
      semester: "Spring 2024",
    },
    {
      id: "INV-2024-002",
      student: "Bob Smith",
      studentId: "STU002",
      email: "bob.smith@student.edu",
      amount: 2500,
      dueDate: "2024-01-15",
      status: "overdue",
      paidDate: null,
      type: "Tuition",
      semester: "Spring 2024",
    },
    {
      id: "INV-2024-003",
      student: "Carol Davis",
      studentId: "STU003",
      email: "carol.davis@student.edu",
      amount: 1200,
      dueDate: "2024-01-20",
      status: "pending",
      paidDate: null,
      type: "Housing",
      semester: "Spring 2024",
    },
    {
      id: "INV-2024-004",
      student: "David Wilson",
      studentId: "STU004",
      email: "david.wilson@student.edu",
      amount: 800,
      dueDate: "2024-01-25",
      status: "pending",
      paidDate: null,
      type: "Lab Fee",
      semester: "Spring 2024",
    },
    {
      id: "INV-2024-005",
      student: "Emma Brown",
      studentId: "STU005",
      email: "emma.brown@student.edu",
      amount: 2500,
      dueDate: "2024-01-15",
      status: "paid",
      paidDate: "2024-01-12",
      type: "Tuition",
      semester: "Spring 2024",
    },
  ]

  const paymentPlans = [
    {
      student: "Michael Johnson",
      studentId: "STU006",
      totalAmount: 7500,
      paidAmount: 2500,
      remainingAmount: 5000,
      nextPayment: "2024-02-15",
      nextAmount: 2500,
      status: "active",
    },
    {
      student: "Sarah Wilson",
      studentId: "STU007",
      totalAmount: 6000,
      paidAmount: 4000,
      remainingAmount: 2000,
      nextPayment: "2024-02-01",
      nextAmount: 2000,
      status: "active",
    },
    {
      student: "James Davis",
      studentId: "STU008",
      totalAmount: 5000,
      paidAmount: 1000,
      remainingAmount: 4000,
      nextPayment: "2024-01-20",
      nextAmount: 2000,
      status: "overdue",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "default"
      case "pending":
        return "secondary"
      case "overdue":
        return "destructive"
      default:
        return "outline"
    }
  }

  const getPlanStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "default"
      case "overdue":
        return "destructive"
      case "completed":
        return "outline"
      default:
        return "secondary"
    }
  }

  const filteredInvoices = invoices.filter(
    (invoice) =>
      invoice.student.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.id.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <ERPLayout
      userRole="finance"
      userName="Jennifer Martinez"
      userEmail="jennifer.martinez@university.edu"
      pageTitle="Tuition & Fees"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Tuition & Fees Management</h2>
            <p className="text-muted-foreground">Manage student invoices, payments, and payment plans</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
            <Button>
              <Send className="h-4 w-4 mr-2" />
              Send Reminders
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">78,400,000 FCFA</div>
              <p className="text-xs text-muted-foreground">Across 89 students</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Collected This Month</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">1,423,750,000 FCFA</div>
              <p className="text-xs text-muted-foreground">+12.5% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue Payments</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">23</div>
              <p className="text-xs text-muted-foreground">Requiring immediate attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Payment Plans</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">45</div>
              <p className="text-xs text-muted-foreground">Active payment plans</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="invoices" className="space-y-6">
          <TabsList>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="payment-plans">Payment Plans</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="invoices" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Student Invoices</CardTitle>
                    <CardDescription>Manage tuition and fee invoices</CardDescription>
                  </div>
                  <div className="flex items-center gap-4">
                    <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Select semester" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="spring-2024">Spring 2024</SelectItem>
                        <SelectItem value="fall-2023">Fall 2023</SelectItem>
                        <SelectItem value="summer-2023">Summer 2023</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Search invoices..."
                        className="w-64 pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Invoice ID</TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInvoices.map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell className="font-medium">{invoice.id}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{invoice.student}</p>
                              <p className="text-xs text-muted-foreground">{invoice.studentId}</p>
                            </div>
                          </TableCell>
                          <TableCell>{invoice.type}</TableCell>
                          <TableCell className="font-semibold">${invoice.amount.toLocaleString()}</TableCell>
                          <TableCell>{invoice.dueDate}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusColor(invoice.status)} className="capitalize">
                              {invoice.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button size="sm" variant="outline">
                                <Eye className="h-3 w-3" />
                              </Button>
                              <Button size="sm" variant="outline">
                                <Download className="h-3 w-3" />
                              </Button>
                              <Button size="sm" variant="outline">
                                <Send className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payment-plans" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment Plans</CardTitle>
                <CardDescription>Monitor student payment plan progress</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {paymentPlans.map((plan, index) => (
                    <div key={index} className="p-4 rounded-lg border space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">{plan.student}</h4>
                          <p className="text-sm text-muted-foreground">{plan.studentId}</p>
                        </div>
                        <Badge variant={getPlanStatusColor(plan.status)} className="capitalize">
                          {plan.status}
                        </Badge>
                      </div>

                      <div className="grid gap-4 md:grid-cols-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Total Amount</p>
                          <p className="font-semibold">${plan.totalAmount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Paid</p>
                          <p className="font-semibold text-green-600">${plan.paidAmount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Remaining</p>
                          <p className="font-semibold text-red-600">${plan.remainingAmount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Next Payment</p>
                          <p className="font-semibold">{plan.nextPayment}</p>
                          <p className="text-xs text-muted-foreground">${plan.nextAmount.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Payment Progress</span>
                          <span>{((plan.paidAmount / plan.totalAmount) * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{ width: `${(plan.paidAmount / plan.totalAmount) * 100}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          View Details
                        </Button>
                        <Button size="sm" variant="outline">
                          Send Reminder
                        </Button>
                        <Button size="sm" variant="outline">
                          Modify Plan
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Reports</CardTitle>
                  <CardDescription>Financial performance analytics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Download className="h-4 w-4 mr-2" />
                    Monthly Revenue Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Download className="h-4 w-4 mr-2" />
                    Outstanding Balances Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Download className="h-4 w-4 mr-2" />
                    Payment Plan Status Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Download className="h-4 w-4 mr-2" />
                    Collection Rate Analysis
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Analytics</CardTitle>
                  <CardDescription>Payment trends and insights</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">On-time Payments</span>
                      <span className="font-semibold">94.2%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: "94.2%" }}></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Late Payments</span>
                      <span className="font-semibold">4.1%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-yellow-500 h-2 rounded-full" style={{ width: "4.1%" }}></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Defaults</span>
                      <span className="font-semibold">1.7%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-red-500 h-2 rounded-full" style={{ width: "1.7%" }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}
