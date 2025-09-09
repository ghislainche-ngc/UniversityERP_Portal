import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { GraduationCap, Users, BookOpen, TrendingUp, Shield, Clock } from "lucide-react"
import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-university-blue/5 via-background to-university-accent/5">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-university-blue rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-university-blue">UniERP</h1>
              <p className="text-xs text-muted-foreground">University Management System</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/auth/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center space-y-8">
          <Badge variant="secondary" className="mb-4">
            Trusted by 500+ Universities Worldwide
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-balance leading-tight">
            Modern University
            <span className="text-university-blue block">Management System</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-balance">
            Streamline your institution's operations with our comprehensive ERP solution. From student enrollment to
            financial management, we've got you covered.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/auth/sign-up">
              <Button size="lg" className="px-8 py-6 text-lg">
                Start Free Trial
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button variant="outline" size="lg" className="px-8 py-6 text-lg bg-transparent">
                Sign In to Your Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl md:text-4xl font-bold">Everything Your University Needs</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive modules designed for modern educational institutions
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-university-blue/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-university-blue" />
                </div>
                <CardTitle>Student Management</CardTitle>
                <CardDescription>Complete student lifecycle management from admission to graduation</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Enrollment & Registration</li>
                  <li>• Academic Records</li>
                  <li>• Grade Management</li>
                  <li>• Attendance Tracking</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-university-blue/10 rounded-lg flex items-center justify-center mb-4">
                  <BookOpen className="w-6 h-6 text-university-blue" />
                </div>
                <CardTitle>Academic Management</CardTitle>
                <CardDescription>Streamlined course and curriculum management for faculty</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Course Planning</li>
                  <li>• Timetable Management</li>
                  <li>• Exam Scheduling</li>
                  <li>• Faculty Assignment</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-university-blue/10 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-university-blue" />
                </div>
                <CardTitle>Financial Management</CardTitle>
                <CardDescription>Complete financial oversight and revenue management</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Tuition Management</li>
                  <li>• Payment Processing</li>
                  <li>• Financial Reporting</li>
                  <li>• Budget Planning</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-university-blue/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-university-blue" />
                </div>
                <CardTitle>Role-Based Access</CardTitle>
                <CardDescription>Secure, role-based permissions for all user types</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Student Portal</li>
                  <li>• Faculty Dashboard</li>
                  <li>• Admin Controls</li>
                  <li>• HR Management</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-university-blue/10 rounded-lg flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-university-blue" />
                </div>
                <CardTitle>Real-Time Analytics</CardTitle>
                <CardDescription>Comprehensive reporting and analytics dashboard</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Performance Metrics</li>
                  <li>• Enrollment Trends</li>
                  <li>• Financial Reports</li>
                  <li>• Custom Dashboards</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-university-blue/10 rounded-lg flex items-center justify-center mb-4">
                  <GraduationCap className="w-6 h-6 text-university-blue" />
                </div>
                <CardTitle>Modern Interface</CardTitle>
                <CardDescription>Intuitive, responsive design for all devices</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Mobile Responsive</li>
                  <li>• Dark/Light Mode</li>
                  <li>• Accessibility First</li>
                  <li>• Fast Performance</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center space-y-8">
          <h2 className="text-3xl md:text-4xl font-bold text-balance">Ready to Transform Your University?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join hundreds of institutions already using UniERP to streamline their operations
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/auth/sign-up">
              <Button size="lg" className="px-8 py-6 text-lg">
                Get Started Today
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button variant="outline" size="lg" className="px-8 py-6 text-lg bg-transparent">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-12 px-4">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-university-blue rounded-lg flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-university-blue">UniERP</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 UniERP. All rights reserved. Empowering universities worldwide.
          </p>
        </div>
      </footer>
    </div>
  )
}
