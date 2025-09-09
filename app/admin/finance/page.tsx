"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  CreditCard, 
  BarChart3, 
  PieChart,
  Search,
  Filter,
  Download,
  Plus
} from "lucide-react"

export default function AdminFinancePage() {
  const [user, setUser] = useState<any>(null)
  const [adminData, setAdminData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/auth/login')
        return
      }

      setUser(user)

      try {
        const response = await fetch('/api/auth/profile')
        if (response.ok) {
          const profile = await response.json()
          if (profile.role !== 'admin') {
            router.push('/dashboard')
            return
          }
          setAdminData(profile)
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
        router.push('/auth/login')
        return
      }

      setLoading(false)
    }

    getUser()
  }, [router, supabase.auth])

  if (loading) {
    return (
      <ERPLayout
        userRole="admin"
        userName="Loading..."
        userEmail=""
        pageTitle="Finance & Marketing Management"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </ERPLayout>
    )
  }

  const financialMetrics = [
    {
      title: "Total Revenue",
      value: "1,423,825,000 FCFA",
      change: "+12.5%",
      icon: DollarSign,
      trend: "up"
    },
    {
      title: "Outstanding Fees",
      value: "92,160,000 FCFA",
      change: "-8.2%",
      icon: CreditCard,
      trend: "down"
    },
    {
      title: "Active Students",
      value: "3,247",
      change: "+5.1%",
      icon: Users,
      trend: "up"
    },
    {
      title: "Collection Rate",
      value: "94.2%",
      change: "+2.1%",
      icon: TrendingUp,
      trend: "up"
    }
  ]

  const recentTransactions = [
    { id: "TXN001", student: "John Smith", amount: "1,250,000 FCFA", type: "Tuition", status: "Completed", date: "2024-01-15" },
  { id: "TXN002", student: "Sarah Johnson", amount: "600,000 FCFA", type: "Lab Fee", status: "Pending", date: "2024-01-14" },
  { id: "TXN003", student: "Mike Davis", amount: "1,500,000 FCFA", type: "Semester Fee", status: "Completed", date: "2024-01-14" },
  { id: "TXN004", student: "Emily Brown", amount: "400,000 FCFA", type: "Library Fee", status: "Failed", date: "2024-01-13" },
  { id: "TXN005", student: "David Wilson", amount: "1,100,000 FCFA", type: "Tuition", status: "Completed", date: "2024-01-13" }
  ]

  const marketingCampaigns = [
    { name: "Spring Enrollment Drive", budget: "7,500,000 FCFA", spent: "4,250,000 FCFA", leads: 245, status: "Active" },
  { name: "Graduate Program Promotion", budget: "6,000,000 FCFA", spent: "6,000,000 FCFA", leads: 89, status: "Completed" },
  { name: "Online Course Marketing", budget: "4,000,000 FCFA", spent: "1,600,000 FCFA", leads: 156, status: "Active" },
  { name: "Alumni Referral Program", budget: "2,500,000 FCFA", spent: "900,000 FCFA", leads: 67, status: "Active" }
  ]

  return (
    <ERPLayout
      userRole="admin"
      userName={adminData?.full_name || user?.email?.split("@")[0] || "Admin"}
      userEmail={user?.email || ""}
      pageTitle="Finance & Marketing Management"
    >
      <div className="space-y-6">
        {/* Financial Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {financialMetrics.map((metric, index) => {
            const Icon = metric.icon
            return (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metric.value}</div>
                  <p className={`text-xs ${
                    metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {metric.change} from last month
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Tabs defaultValue="transactions" className="space-y-4">
          <TabsList>
            <TabsTrigger value="transactions">Financial Transactions</TabsTrigger>
            <TabsTrigger value="marketing">Marketing Campaigns</TabsTrigger>
            <TabsTrigger value="reports">Financial Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="transactions" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recent Transactions</CardTitle>
                    <CardDescription>Latest financial transactions and payments</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-2" />
                      Filter
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search transactions..." className="pl-10" />
                  </div>
                  <div className="space-y-2">
                    {recentTransactions.map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <div>
                              <p className="font-medium">{transaction.student}</p>
                              <p className="text-sm text-muted-foreground">{transaction.id} • {transaction.date}</p>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-medium">{transaction.amount}</p>
                            <p className="text-sm text-muted-foreground">{transaction.type}</p>
                          </div>
                          <Badge variant={
                            transaction.status === 'Completed' ? 'default' :
                            transaction.status === 'Pending' ? 'secondary' : 'destructive'
                          }>
                            {transaction.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="marketing" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Marketing Campaigns</CardTitle>
                    <CardDescription>Active and completed marketing initiatives</CardDescription>
                  </div>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Campaign
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {marketingCampaigns.map((campaign, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-4">
                          <div>
                            <p className="font-medium">{campaign.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Budget: {campaign.budget} • Spent: {campaign.spent}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-medium">{campaign.leads} leads</p>
                          <p className="text-sm text-muted-foreground">
                            {Math.round((parseInt(campaign.spent.replace('$', '').replace(',', '')) / 
                            parseInt(campaign.budget.replace('$', '').replace(',', ''))) * 100)}% spent
                          </p>
                        </div>
                        <Badge variant={campaign.status === 'Active' ? 'default' : 'secondary'}>
                          {campaign.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Financial Reports</CardTitle>
                  <CardDescription>Generate comprehensive financial reports</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button className="w-full justify-start">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Revenue Analysis Report
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <PieChart className="h-4 w-4 mr-2" />
                    Department Wise Collection
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Outstanding Fees Report
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Payment Trends Analysis
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Marketing Analytics</CardTitle>
                  <CardDescription>Campaign performance and ROI analysis</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button className="w-full justify-start">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Campaign ROI Report
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    Lead Generation Analysis
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Enrollment Conversion
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <PieChart className="h-4 w-4 mr-2" />
                    Marketing Budget Analysis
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