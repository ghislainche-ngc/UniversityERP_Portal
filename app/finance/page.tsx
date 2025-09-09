"use client"

import { useEffect, useState } from "react"
import { createClient } from '@/lib/supabase/client'
import { useRouter } from "next/navigation"
import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { DollarSign, TrendingUp, Users, CreditCard, AlertCircle, Target, BarChart3, User as UserIcon, Settings } from "lucide-react"
import { User } from "@supabase/supabase-js"

interface FinanceProfile {
  id: string
  user_id: string
  employee_id: string
  department: string
  position: string
}

interface FinanceDashboardData {
  fees: any[]
  payments: any[]
  scholarships: any[]
  budgets: any[]
  reports: any[]
}

export default function FinanceDashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [financeData, setFinanceData] = useState<FinanceProfile | null>(null)
  const [dashboardData, setDashboardData] = useState<FinanceDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const fetchUserAndProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          router.push('/auth/login')
          return
        }
        setUser(user)

        // Fetch finance staff profile
        const { data: financeProfile } = await supabase
          .from('finance_staff')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (!financeProfile) {
          router.push('/unauthorized')
          return
        }
        setFinanceData(financeProfile)

        // Fetch dashboard data
        await fetchDashboardData()
      } catch (error) {
        console.error('Error fetching user data:', error)
        router.push('/auth/login')
      } finally {
        setLoading(false)
      }
    }

    fetchUserAndProfile()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/finance/dashboard')
      if (response.ok) {
        const data = await response.json()
        setDashboardData(data)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    }
  }

  if (loading) {
    return (
      <ERPLayout
        userRole="finance"
        userName="Loading..."
        userEmail=""
        pageTitle="Finance & Marketing Dashboard"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading dashboard...</div>
        </div>
      </ERPLayout>
    )
  }
  const financialMetrics = dashboardData?.metrics ? [
    { label: "Total Revenue", value: `${dashboardData.metrics.total_revenue?.toLocaleString('en-US', { style: 'currency', currency: 'XAF' })}`, change: `${dashboardData.metrics.revenue_change > 0 ? '+' : ''}${dashboardData.metrics.revenue_change}%`, trend: dashboardData.metrics.revenue_change > 0 ? "up" : "down" },
    { label: "Outstanding Fees", value: `${dashboardData.metrics.outstanding_fees?.toLocaleString('en-US', { style: 'currency', currency: 'XAF' })}`, change: `${dashboardData.metrics.outstanding_change > 0 ? '+' : ''}${dashboardData.metrics.outstanding_change}%`, trend: dashboardData.metrics.outstanding_change < 0 ? "up" : "down" },
    { label: "Collection Rate", value: `${dashboardData.metrics.collection_rate}%`, change: `${dashboardData.metrics.collection_change > 0 ? '+' : ''}${dashboardData.metrics.collection_change}%`, trend: dashboardData.metrics.collection_change > 0 ? "up" : "down" },
    { label: "Active Students", value: dashboardData.metrics.active_students?.toString(), change: `${dashboardData.metrics.student_change > 0 ? '+' : ''}${dashboardData.metrics.student_change}`, trend: dashboardData.metrics.student_change > 0 ? "up" : "down" },
  ] : [
    { label: "Total Revenue", value: "1,423,750 FCFA", change: "+12.5%", trend: "up" },
    { label: "Outstanding Fees", value: "78,400 FCFA", change: "-8.2%", trend: "down" },
    { label: "Collection Rate", value: "94.2%", change: "+2.1%", trend: "up" },
    { label: "Active Students", value: "2,847", change: "+156", trend: "up" },
  ]

  const recentTransactions = dashboardData?.transactions?.map((transaction: any) => ({
    student: transaction.student_name,
    amount: transaction.amount,
    type: transaction.transaction_type,
    status: transaction.status,
    date: new Date(transaction.created_at).toISOString().split('T')[0]
  })) || [
    { student: "Alice Johnson", amount: 1250000, type: "Tuition Payment", status: "completed", date: "2024-01-15" },
    { student: "Bob Smith", amount: 600000, type: "Housing Fee", status: "completed", date: "2024-01-15" },
    { student: "Carol Davis", amount: 400000, type: "Lab Fee", status: "pending", date: "2024-01-14" },
    { student: "David Wilson", amount: 1250000, type: "Tuition Payment", status: "failed", date: "2024-01-14" },
    { student: "Emma Brown", amount: 225000, type: "Parking Fee", status: "completed", date: "2024-01-13" },
  ]

  const marketingCampaigns = dashboardData?.campaigns?.map((campaign: any) => ({
    name: campaign.name,
    status: campaign.status,
    budget: campaign.budget,
    spent: campaign.spent,
    leads: campaign.leads,
    conversions: campaign.conversions,
    roi: campaign.roi
  })) || [
    {
      name: "Spring 2024 Enrollment",
      status: "active",
      budget: 12500000,
      spent: 9250000,
      leads: 342,
      conversions: 89,
      roi: 245,
    },
    {
      name: "Graduate Program Promotion",
      status: "active",
      budget: 7500000,
      spent: 6150000,
      leads: 156,
      conversions: 34,
      roi: 189,
    },
    {
      name: "Summer Course Campaign",
      status: "paused",
      budget: 4000000,
      spent: 2600000,
      leads: 78,
      conversions: 12,
      roi: 98,
    },
  ]

  const overduePayments = dashboardData?.overdue_payments?.map((payment: any) => ({
    student: payment.student_name,
    amount: payment.amount,
    daysOverdue: payment.days_overdue,
    type: payment.payment_type
  })) || [
    { student: "John Anderson", amount: 1250000, daysOverdue: 15, type: "Tuition" },
    { student: "Sarah Wilson", amount: 400000, daysOverdue: 8, type: "Housing" },
    { student: "Mike Johnson", amount: 225000, daysOverdue: 22, type: "Lab Fee" },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "default"
      case "pending":
        return "secondary"
      case "failed":
        return "destructive"
      default:
        return "outline"
    }
  }

  const getCampaignStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "default"
      case "paused":
        return "secondary"
      case "completed":
        return "outline"
      default:
        return "outline"
    }
  }

  return (
    <ERPLayout
      userRole="finance"
      userName={financeData?.full_name || user?.email?.split("@")[0] || "Finance Staff"}
      userEmail={user?.email || ""}
      pageTitle="Finance & Marketing Dashboard"
    >
      <div className="space-y-6">
        {/* Welcome Section with Profile Overview */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Welcome back, {financeData?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "Finance Staff"}!</h2>
                <p className="text-muted-foreground">Here's your financial and marketing overview for today.</p>
                {financeData?.employee_id && (
                  <p className="text-sm text-muted-foreground mt-1">Employee ID: {financeData.employee_id}</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Current Period</p>
                <p className="font-semibold">Spring 2024</p>
              </div>
            </div>
          </div>
          
          {/* Profile Overview Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <UserIcon className="h-5 w-5" />
                Profile Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <UserIcon className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{financeData?.full_name || user?.email?.split("@")[0] || "Finance Staff"}</p>
                  <p className="text-xs text-muted-foreground">{financeData?.department || "Finance Department"}</p>
                  <p className="text-xs text-muted-foreground">{financeData?.position || "Finance Officer"}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Email:</span>
                  <span className="font-medium text-xs">{user?.email}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge variant="secondary" className="text-xs">Active</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Role:</span>
                  <span className="font-medium text-xs">Finance & Marketing</span>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => router.push("/finance/profile")}
              >
                <Settings className="h-4 w-4 mr-2" />
                Manage Profile
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Financial Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {financialMetrics.map((metric, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
                {index === 0 && <DollarSign className="h-4 w-4 text-muted-foreground" />}
                {index === 1 && <AlertCircle className="h-4 w-4 text-muted-foreground" />}
                {index === 2 && <TrendingUp className="h-4 w-4 text-muted-foreground" />}
                {index === 3 && <Users className="h-4 w-4 text-muted-foreground" />}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{metric.value}</div>
                <p
                  className={`text-xs ${
                    metric.trend === "up" ? "text-green-600" : "text-red-600"
                  } flex items-center gap-1`}
                >
                  {metric.change} from last period
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Recent Transactions
              </CardTitle>
              <CardDescription>Latest payment activities</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentTransactions.map((transaction, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{transaction.student}</p>
                    <p className="text-xs text-muted-foreground">
                      {transaction.type} • {transaction.date}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="font-semibold">${transaction.amount.toLocaleString()}</p>
                    <Badge variant={getStatusColor(transaction.status)} className="text-xs">
                      {transaction.status}
                    </Badge>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full bg-transparent">
                View All Transactions
              </Button>
            </CardContent>
          </Card>

          {/* Overdue Payments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Overdue Payments
              </CardTitle>
              <CardDescription>Payments requiring attention</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {overduePayments.map((payment, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-red-200">
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{payment.student}</p>
                    <p className="text-xs text-muted-foreground">
                      {payment.type} • {payment.daysOverdue} days overdue
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="font-semibold text-red-600">${payment.amount.toLocaleString()}</p>
                    <Button size="sm" variant="outline">
                      Send Reminder
                    </Button>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full bg-transparent">
                View All Overdue
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Marketing Campaigns */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Marketing Campaigns
            </CardTitle>
            <CardDescription>Active marketing initiatives and performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {marketingCampaigns.map((campaign, index) => (
                <div key={index} className="p-4 rounded-lg border space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">{campaign.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        Budget: ${campaign.budget.toLocaleString()} • Spent: ${campaign.spent.toLocaleString()}
                      </p>
                    </div>
                    <Badge variant={getCampaignStatusColor(campaign.status)} className="capitalize">
                      {campaign.status}
                    </Badge>
                  </div>

                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">{campaign.leads}</p>
                      <p className="text-xs text-muted-foreground">Leads</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">{campaign.conversions}</p>
                      <p className="text-xs text-muted-foreground">Conversions</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">{campaign.roi}%</p>
                      <p className="text-xs text-muted-foreground">ROI</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-purple-600">
                        {((campaign.conversions / campaign.leads) * 100).toFixed(1)}%
                      </p>
                      <p className="text-xs text-muted-foreground">Conversion Rate</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Budget Utilization</span>
                      <span>{((campaign.spent / campaign.budget) * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={(campaign.spent / campaign.budget) * 100} className="h-2" />
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                    <Button size="sm" variant="outline">
                      Edit Campaign
                    </Button>
                    <Button size="sm" variant="outline">
                      Analytics
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Frequently used financial and marketing tools</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <DollarSign className="h-5 w-5" />
                <span className="text-sm">Generate Invoice</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <BarChart3 className="h-5 w-5" />
                <span className="text-sm">Financial Reports</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <Target className="h-5 w-5" />
                <span className="text-sm">Create Campaign</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                <AlertCircle className="h-5 w-5" />
                <span className="text-sm">Payment Reminders</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2 bg-transparent"
                onClick={() => router.push("/finance/profile")}
              >
                <UserIcon className="h-5 w-5" />
                <span className="text-sm">My Profile</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </ERPLayout>
  )
}
