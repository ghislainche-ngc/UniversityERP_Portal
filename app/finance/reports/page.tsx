"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Download, DollarSign, TrendingUp, Users, FileText, Filter } from "lucide-react"
import { useState } from "react"

export default function FinancialReports() {
  const [selectedPeriod, setSelectedPeriod] = useState("current-year")
  const [selectedReport, setSelectedReport] = useState("revenue")

  const revenueData = [
    { month: "Jan", revenue: 245000, expenses: 180000, profit: 65000 },
    { month: "Feb", revenue: 267000, expenses: 195000, profit: 72000 },
    { month: "Mar", revenue: 289000, expenses: 210000, profit: 79000 },
    { month: "Apr", revenue: 312000, expenses: 225000, profit: 87000 },
    { month: "May", revenue: 298000, expenses: 215000, profit: 83000 },
    { month: "Jun", revenue: 334000, expenses: 240000, profit: 94000 },
  ]

  const departmentRevenue = [
    { department: "Computer Science", revenue: 850000, students: 456, avgFee: 1864 },
    { department: "Engineering", revenue: 1200000, students: 567, avgFee: 2116 },
    { department: "Business", revenue: 720000, students: 678, avgFee: 1062 },
    { department: "Mathematics", revenue: 620000, students: 389, avgFee: 1594 },
    { department: "Physics", revenue: 580000, students: 234, avgFee: 2479 },
  ]

  const paymentMethods = [
    { name: "Credit Card", value: 45, color: "#3b82f6" },
    { name: "Bank Transfer", value: 30, color: "#10b981" },
    { name: "Payment Plan", value: 20, color: "#f59e0b" },
    { name: "Cash", value: 5, color: "#ef4444" },
  ]

  const outstandingBalances = [
    { category: "Tuition", amount: 125000, count: 45, avgAmount: 2778 },
    { category: "Housing", amount: 18500, count: 23, avgAmount: 804 },
    { category: "Lab Fees", amount: 8900, count: 34, avgAmount: 262 },
    { category: "Parking", amount: 3200, count: 16, avgAmount: 200 },
    { category: "Library Fines", amount: 1200, count: 48, avgAmount: 25 },
  ]

  const scholarshipData = [
    { type: "Merit-based", amount: 450000, recipients: 89, avgAmount: 5056 },
    { type: "Need-based", amount: 320000, recipients: 156, avgAmount: 2051 },
    { type: "Athletic", amount: 180000, students: 34, avgAmount: 5294 },
    { type: "Departmental", amount: 125000, recipients: 67, avgAmount: 1866 },
  ]

  return (
    <ERPLayout
      userRole="finance"
      userName="Jennifer Martinez"
      userEmail="jennifer.martinez@university.edu"
      pageTitle="Financial Reports"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Financial Reports & Analytics</h2>
            <p className="text-muted-foreground">Comprehensive financial performance and insights</p>
          </div>
          <div className="flex gap-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current-year">Current Year</SelectItem>
                <SelectItem value="last-year">Last Year</SelectItem>
                <SelectItem value="current-quarter">Current Quarter</SelectItem>
                <SelectItem value="last-quarter">Last Quarter</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Export All
            </Button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">1,600,000,000 FCFA</div>
              <p className="text-xs text-muted-foreground">+15.2% from last period</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">240,000,000 FCFA</div>
              <p className="text-xs text-muted-foreground">15% profit margin</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">78,400,000 FCFA</div>
              <p className="text-xs text-muted-foreground">4.9% of total revenue</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">95.1%</div>
              <p className="text-xs text-muted-foreground">+2.3% improvement</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="revenue" className="space-y-6">
          <TabsList>
            <TabsTrigger value="revenue">Revenue Analysis</TabsTrigger>
            <TabsTrigger value="departments">Department Performance</TabsTrigger>
            <TabsTrigger value="outstanding">Outstanding Balances</TabsTrigger>
            <TabsTrigger value="scholarships">Scholarships & Aid</TabsTrigger>
          </TabsList>

          <TabsContent value="revenue" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue vs Expenses Trend</CardTitle>
                  <CardDescription>Monthly financial performance over the past 6 months</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                      <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} name="Revenue" />
                      <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} name="Expenses" />
                      <Line type="monotone" dataKey="profit" stroke="#3b82f6" strokeWidth={2} name="Profit" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods Distribution</CardTitle>
                  <CardDescription>How students prefer to pay their fees</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={paymentMethods}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}%`}
                      >
                        {paymentMethods.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Revenue Breakdown</CardTitle>
                <CardDescription>Detailed revenue analysis by month</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                    <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
                    <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="departments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Department Revenue Performance</CardTitle>
                <CardDescription>Revenue generation by academic department</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {departmentRevenue.map((dept, index) => (
                    <div key={index} className="p-4 rounded-lg border space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold">{dept.department}</h4>
                        <Badge variant="outline">{dept.revenue.toLocaleString()} FCFA</Badge>
                      </div>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="text-center">
                          <p className="text-lg font-bold text-green-600">{dept.revenue.toLocaleString()} FCFA</p>
                          <p className="text-xs text-muted-foreground">Total Revenue</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-blue-600">{dept.students}</p>
                          <p className="text-xs text-muted-foreground">Students</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-purple-600">{dept.avgFee} FCFA</p>
                          <p className="text-xs text-muted-foreground">Avg Fee per Student</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Revenue Contribution</span>
                          <span>{((dept.revenue / 3970000) * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{ width: `${(dept.revenue / 3970000) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="outstanding" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Outstanding Balances by Category</CardTitle>
                <CardDescription>Breakdown of unpaid fees and balances</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {outstandingBalances.map((balance, index) => (
                    <div key={index} className="p-4 rounded-lg border border-red-100 bg-red-50 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-red-900">{balance.category}</h4>
                        <Badge variant="destructive">${balance.amount.toLocaleString()}</Badge>
                      </div>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="text-center">
                          <p className="text-lg font-bold text-red-600">${balance.amount.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">Total Outstanding</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-orange-600">{balance.count}</p>
                          <p className="text-xs text-muted-foreground">Students Affected</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-yellow-600">${balance.avgAmount}</p>
                          <p className="text-xs text-muted-foreground">Average Amount</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          Send Reminders
                        </Button>
                        <Button size="sm" variant="outline">
                          View Details
                        </Button>
                        <Button size="sm" variant="outline">
                          Export List
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="scholarships" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Scholarship & Financial Aid Distribution</CardTitle>
                <CardDescription>Analysis of financial aid programs and their impact</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {scholarshipData.map((scholarship, index) => (
                    <div key={index} className="p-4 rounded-lg border border-green-100 bg-green-50 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-green-900">{scholarship.type}</h4>
                        <Badge variant="default" className="bg-green-500">
                          ${scholarship.amount.toLocaleString()}
                        </Badge>
                      </div>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="text-center">
                          <p className="text-lg font-bold text-green-600">${scholarship.amount.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">Total Awarded</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-blue-600">{scholarship.recipients}</p>
                          <p className="text-xs text-muted-foreground">Recipients</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-purple-600">${scholarship.avgAmount}</p>
                          <p className="text-xs text-muted-foreground">Average Award</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Aid Distribution</span>
                          <span>{((scholarship.amount / 1075000) * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${(scholarship.amount / 1075000) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Financial Aid Impact</CardTitle>
                  <CardDescription>How aid affects student enrollment and retention</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Students Receiving Aid</span>
                      <span className="font-semibold">346 (12.2%)</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: "12.2%" }}></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Aid Recipients Retention Rate</span>
                      <span className="font-semibold">96.8%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: "96.8%" }}></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Average GPA of Recipients</span>
                      <span className="font-semibold">3.7/4.0</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: "92.5%" }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Generate specific financial reports</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Download className="h-4 w-4 mr-2" />
                    Revenue Summary Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Download className="h-4 w-4 mr-2" />
                    Department Performance Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Download className="h-4 w-4 mr-2" />
                    Outstanding Balances Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Download className="h-4 w-4 mr-2" />
                    Scholarship Distribution Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Download className="h-4 w-4 mr-2" />
                    Payment Methods Analysis
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}
