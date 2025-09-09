"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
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
import { TrendingUp, TrendingDown, Users, Award, AlertTriangle, Search, Download, Filter } from "lucide-react"
import { useState } from "react"

export default function InstructorPerformance() {
  const [selectedCourse, setSelectedCourse] = useState("CS 201")
  const [selectedMetric, setSelectedMetric] = useState("grades")

  const courses = [
    { code: "CS 201", name: "Data Structures", students: 28 },
    { code: "CS 301", name: "Database Systems", students: 22 },
    { code: "CS 401", name: "Software Engineering", students: 18 },
  ]

  const studentPerformance = [
    {
      id: "STU-001",
      name: "Alice Johnson",
      email: "alice.johnson@student.edu",
      currentGrade: 92.5,
      trend: "up",
      attendance: 96.7,
      assignments: { completed: 8, total: 8, avgScore: 94.2 },
      exams: { completed: 2, total: 2, avgScore: 90.5 },
      participation: 85,
      riskLevel: "low",
    },
    {
      id: "STU-002",
      name: "Bob Smith",
      email: "bob.smith@student.edu",
      currentGrade: 78.3,
      trend: "down",
      attendance: 82.1,
      assignments: { completed: 7, total: 8, avgScore: 76.8 },
      exams: { completed: 2, total: 2, avgScore: 81.0 },
      participation: 70,
      riskLevel: "medium",
    },
    {
      id: "STU-003",
      name: "Carol Davis",
      email: "carol.davis@student.edu",
      currentGrade: 85.7,
      trend: "up",
      attendance: 93.3,
      assignments: { completed: 8, total: 8, avgScore: 87.5 },
      exams: { completed: 2, total: 2, avgScore: 83.5 },
      participation: 90,
      riskLevel: "low",
    },
    {
      id: "STU-004",
      name: "David Wilson",
      email: "david.wilson@student.edu",
      currentGrade: 65.2,
      trend: "down",
      attendance: 71.4,
      assignments: { completed: 6, total: 8, avgScore: 68.3 },
      exams: { completed: 1, total: 2, avgScore: 62.0 },
      participation: 45,
      riskLevel: "high",
    },
  ]

  const gradeDistribution = [
    { grade: "A (90-100)", count: 8, percentage: 28.6 },
    { grade: "B (80-89)", count: 12, percentage: 42.9 },
    { grade: "C (70-79)", count: 6, percentage: 21.4 },
    { grade: "D (60-69)", count: 2, percentage: 7.1 },
    { grade: "F (0-59)", count: 0, percentage: 0 },
  ]

  const performanceTrend = [
    { week: "Week 1", average: 82.5, attendance: 95.2 },
    { week: "Week 2", average: 84.1, attendance: 93.8 },
    { week: "Week 3", average: 81.7, attendance: 91.4 },
    { week: "Week 4", average: 85.3, attendance: 89.7 },
    { week: "Week 5", average: 87.2, attendance: 92.1 },
    { week: "Week 6", average: 86.8, attendance: 88.9 },
  ]

  const riskColors = ["#ef4444", "#f59e0b", "#10b981"]
  const riskData = [
    { name: "High Risk", value: 2, color: "#ef4444" },
    { name: "Medium Risk", value: 4, color: "#f59e0b" },
    { name: "Low Risk", value: 22, color: "#10b981" },
  ]

  const getTrendIcon = (trend: string) => {
    return trend === "up" ? (
      <TrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-600" />
    )
  }

  const getRiskBadge = (riskLevel: string) => {
    switch (riskLevel) {
      case "high":
        return <Badge variant="destructive">High Risk</Badge>
      case "medium":
        return (
          <Badge variant="secondary" className="bg-yellow-500 text-white">
            Medium Risk
          </Badge>
        )
      case "low":
        return (
          <Badge variant="default" className="bg-green-500">
            Low Risk
          </Badge>
        )
      default:
        return <Badge variant="outline">{riskLevel}</Badge>
    }
  }

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return "text-green-600"
    if (grade >= 80) return "text-blue-600"
    if (grade >= 70) return "text-yellow-600"
    return "text-red-600"
  }

  return (
    <ERPLayout
      userRole="instructor"
      userName="Dr. Sarah Smith"
      userEmail="sarah.smith@university.edu"
      pageTitle="Student Performance"
    >
      <div className="space-y-6">
        {/* Header */}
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
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Performance Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Class Average</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">82.7%</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-green-600" />
                +2.3% from last week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Students at Risk</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">2</div>
              <p className="text-xs text-muted-foreground">7.1% of class</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">89.2%</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <TrendingDown className="h-3 w-3 text-red-600" />
                -1.8% from last week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assignment Completion</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">92.9%</div>
              <p className="text-xs text-muted-foreground">26/28 students on track</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="individual" className="space-y-6">
          <TabsList>
            <TabsTrigger value="individual">Individual Performance</TabsTrigger>
            <TabsTrigger value="analytics">Class Analytics</TabsTrigger>
            <TabsTrigger value="trends">Performance Trends</TabsTrigger>
            <TabsTrigger value="risk">Risk Assessment</TabsTrigger>
          </TabsList>

          <TabsContent value="individual" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Student Performance - {selectedCourse}</CardTitle>
                    <CardDescription>Individual student metrics and progress tracking</CardDescription>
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
                        <TableHead className="text-center">Current Grade</TableHead>
                        <TableHead className="text-center">Trend</TableHead>
                        <TableHead className="text-center">Attendance</TableHead>
                        <TableHead className="text-center">Assignments</TableHead>
                        <TableHead className="text-center">Participation</TableHead>
                        <TableHead className="text-center">Risk Level</TableHead>
                        <TableHead className="text-center">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {studentPerformance.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{student.name}</p>
                              <p className="text-xs text-muted-foreground">{student.id}</p>
                            </div>
                          </TableCell>
                          <TableCell className={`text-center font-semibold ${getGradeColor(student.currentGrade)}`}>
                            {student.currentGrade.toFixed(1)}%
                          </TableCell>
                          <TableCell className="text-center">{getTrendIcon(student.trend)}</TableCell>
                          <TableCell className="text-center">
                            <div className="space-y-1">
                              <div className="text-sm font-medium">{student.attendance.toFixed(1)}%</div>
                              <Progress value={student.attendance} className="h-1" />
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="text-sm">
                              <div>
                                {student.assignments.completed}/{student.assignments.total}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Avg: {student.assignments.avgScore.toFixed(1)}%
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="space-y-1">
                              <div className="text-sm font-medium">{student.participation}%</div>
                              <Progress value={student.participation} className="h-1" />
                            </div>
                          </TableCell>
                          <TableCell className="text-center">{getRiskBadge(student.riskLevel)}</TableCell>
                          <TableCell className="text-center">
                            <Button size="sm" variant="outline">
                              View Details
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Grade Distribution</CardTitle>
                  <CardDescription>Current grade breakdown for {selectedCourse}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={gradeDistribution}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="grade" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Risk Assessment</CardTitle>
                  <CardDescription>Student risk level distribution</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={riskData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {riskData.map((entry, index) => (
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
                <CardTitle>Performance Metrics Summary</CardTitle>
                <CardDescription>Key performance indicators for {selectedCourse}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Highest Performer</p>
                    <p className="text-lg font-bold text-green-600">Alice Johnson (92.5%)</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Most Improved</p>
                    <p className="text-lg font-bold text-blue-600">Carol Davis (+8.2%)</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Perfect Attendance</p>
                    <p className="text-lg font-bold text-purple-600">3 Students</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Assignment Leaders</p>
                    <p className="text-lg font-bold text-orange-600">26 Students (100%)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Trends</CardTitle>
                <CardDescription>Class performance and attendance over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={performanceTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="average" stroke="#3b82f6" strokeWidth={2} name="Average Grade" />
                    <Line type="monotone" dataKey="attendance" stroke="#10b981" strokeWidth={2} name="Attendance %" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Improvement Opportunities</CardTitle>
                  <CardDescription>Areas where students can improve</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Assignment Submission Rate</span>
                    <div className="flex items-center gap-2">
                      <Progress value={85} className="w-20" />
                      <span className="text-sm font-medium">85%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Class Participation</span>
                    <div className="flex items-center gap-2">
                      <Progress value={72} className="w-20" />
                      <span className="text-sm font-medium">72%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Quiz Performance</span>
                    <div className="flex items-center gap-2">
                      <Progress value={78} className="w-20" />
                      <span className="text-sm font-medium">78%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Attendance Consistency</span>
                    <div className="flex items-center gap-2">
                      <Progress value={89} className="w-20" />
                      <span className="text-sm font-medium">89%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                  <CardDescription>Suggested actions to improve class performance</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                    <p className="text-sm font-medium text-blue-900">Increase Engagement</p>
                    <p className="text-xs text-blue-700">Consider more interactive activities to boost participation</p>
                  </div>
                  <div className="p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                    <p className="text-sm font-medium text-yellow-900">Early Intervention</p>
                    <p className="text-xs text-yellow-700">Schedule meetings with at-risk students</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                    <p className="text-sm font-medium text-green-900">Peer Support</p>
                    <p className="text-xs text-green-700">Pair high performers with struggling students</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="risk" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>At-Risk Students</CardTitle>
                <CardDescription>Students requiring immediate attention and intervention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {studentPerformance
                    .filter((student) => student.riskLevel === "high" || student.riskLevel === "medium")
                    .map((student) => (
                      <div key={student.id} className="p-4 rounded-lg border border-red-200 bg-red-50">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{student.name}</h4>
                              {getRiskBadge(student.riskLevel)}
                            </div>
                            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4 text-sm">
                              <div>
                                <span className="text-muted-foreground">Current Grade: </span>
                                <span className={`font-medium ${getGradeColor(student.currentGrade)}`}>
                                  {student.currentGrade.toFixed(1)}%
                                </span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Attendance: </span>
                                <span className="font-medium">{student.attendance.toFixed(1)}%</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Assignments: </span>
                                <span className="font-medium">
                                  {student.assignments.completed}/{student.assignments.total}
                                </span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Participation: </span>
                                <span className="font-medium">{student.participation}%</span>
                              </div>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              <strong>Risk Factors:</strong>{" "}
                              {student.riskLevel === "high"
                                ? "Low attendance, missing assignments, poor exam performance"
                                : "Declining grades, inconsistent attendance"}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              Schedule Meeting
                            </Button>
                            <Button size="sm" variant="outline">
                              Send Alert
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Intervention Strategies</CardTitle>
                <CardDescription>Recommended actions for different risk levels</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="p-4 rounded-lg border border-red-200 bg-red-50">
                    <h4 className="font-medium text-red-900 mb-2">High Risk Students</h4>
                    <ul className="text-sm text-red-700 space-y-1">
                      <li>• Immediate one-on-one meeting</li>
                      <li>• Academic support referral</li>
                      <li>• Weekly check-ins</li>
                      <li>• Parent/guardian notification</li>
                    </ul>
                  </div>
                  <div className="p-4 rounded-lg border border-yellow-200 bg-yellow-50">
                    <h4 className="font-medium text-yellow-900 mb-2">Medium Risk Students</h4>
                    <ul className="text-sm text-yellow-700 space-y-1">
                      <li>• Schedule advisory meeting</li>
                      <li>• Provide additional resources</li>
                      <li>• Monitor progress closely</li>
                      <li>• Peer tutoring assignment</li>
                    </ul>
                  </div>
                  <div className="p-4 rounded-lg border border-green-200 bg-green-50">
                    <h4 className="font-medium text-green-900 mb-2">Low Risk Students</h4>
                    <ul className="text-sm text-green-700 space-y-1">
                      <li>• Continue current support</li>
                      <li>• Encourage peer mentoring</li>
                      <li>• Provide enrichment opportunities</li>
                      <li>• Regular progress updates</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}
