"use client"

import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Target, TrendingUp, Users, Eye, BarChart3, DollarSign } from "lucide-react"

export default function MarketingCampaigns() {
  const campaigns = [
    {
      id: 1,
      name: "Spring 2024 Enrollment Drive",
      status: "active",
      startDate: "2024-01-01",
      endDate: "2024-03-15",
      budget: 25000,
      spent: 18500,
      impressions: 125000,
      clicks: 3420,
      leads: 342,
      conversions: 89,
      revenue: 222500,
      roi: 245,
      ctr: 2.74,
      cpc: 5.41,
      cpl: 54.09,
      channels: ["Google Ads", "Facebook", "Instagram", "Email"],
    },
    {
      id: 2,
      name: "Graduate Program Promotion",
      status: "active",
      startDate: "2024-01-15",
      endDate: "2024-04-30",
      budget: 15000,
      spent: 12300,
      impressions: 89000,
      clicks: 2156,
      leads: 156,
      conversions: 34,
      revenue: 85000,
      roi: 189,
      ctr: 2.42,
      cpc: 5.71,
      cpl: 78.85,
      channels: ["LinkedIn", "Google Ads", "Email"],
    },
    {
      id: 3,
      name: "Summer Course Campaign",
      status: "paused",
      startDate: "2023-12-01",
      endDate: "2024-02-28",
      budget: 8000,
      spent: 5200,
      impressions: 45000,
      clicks: 890,
      leads: 78,
      conversions: 12,
      revenue: 18000,
      roi: 98,
      ctr: 1.98,
      cpc: 5.84,
      cpl: 66.67,
      channels: ["Facebook", "Instagram"],
    },
    {
      id: 4,
      name: "Alumni Referral Program",
      status: "completed",
      startDate: "2023-11-01",
      endDate: "2023-12-31",
      budget: 5000,
      spent: 4800,
      impressions: 25000,
      clicks: 567,
      leads: 45,
      conversions: 23,
      revenue: 57500,
      roi: 398,
      ctr: 2.27,
      cpc: 8.47,
      cpl: 106.67,
      channels: ["Email", "Social Media"],
    },
  ]

  const leadSources = [
    { source: "Google Ads", leads: 156, conversions: 42, rate: 26.9, cost: 8420 },
    { source: "Facebook Ads", leads: 134, conversions: 28, rate: 20.9, cost: 6780 },
    { source: "Instagram Ads", leads: 89, conversions: 18, rate: 20.2, cost: 4560 },
    { source: "LinkedIn Ads", leads: 67, conversions: 19, rate: 28.4, cost: 5890 },
    { source: "Email Marketing", leads: 78, conversions: 15, rate: 19.2, cost: 1200 },
    { source: "Organic Search", leads: 45, conversions: 12, rate: 26.7, cost: 0 },
  ]

  const getStatusColor = (status: string) => {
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

  const getChannelColor = (index: number) => {
    const colors = ["bg-blue-500", "bg-green-500", "bg-purple-500", "bg-orange-500", "bg-pink-500", "bg-cyan-500"]
    return colors[index % colors.length]
  }

  return (
    <ERPLayout
      userRole="finance"
      userName="Jennifer Martinez"
      userEmail="jennifer.martinez@university.edu"
      pageTitle="Marketing Campaigns"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Marketing Campaigns</h2>
            <p className="text-muted-foreground">Monitor campaign performance and ROI analytics</p>
          </div>
          <Button>
            <Target className="h-4 w-4 mr-2" />
            Create Campaign
          </Button>
        </div>

        {/* Summary Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">569</div>
              <p className="text-xs text-muted-foreground">+23% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversions</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">134</div>
              <p className="text-xs text-muted-foreground">23.5% conversion rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Marketing ROI</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">245%</div>
              <p className="text-xs text-muted-foreground">Average across campaigns</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Spend</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">20,400,000 FCFA</div>
              <p className="text-xs text-muted-foreground">This quarter</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="campaigns" className="space-y-6">
          <TabsList>
            <TabsTrigger value="campaigns">Active Campaigns</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="leads">Lead Sources</TabsTrigger>
          </TabsList>

          <TabsContent value="campaigns" className="space-y-6">
            <div className="space-y-6">
              {campaigns.map((campaign) => (
                <Card key={campaign.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{campaign.name}</CardTitle>
                        <CardDescription>
                          {campaign.startDate} - {campaign.endDate}
                        </CardDescription>
                      </div>
                      <Badge variant={getStatusColor(campaign.status)} className="capitalize">
                        {campaign.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Budget Utilization</p>
                        <div className="flex justify-between text-sm">
                          <span>${campaign.spent.toLocaleString()}</span>
                          <span>${campaign.budget.toLocaleString()}</span>
                        </div>
                        <Progress value={(campaign.spent / campaign.budget) * 100} className="h-2" />
                        <p className="text-xs text-muted-foreground">
                          {((campaign.spent / campaign.budget) * 100).toFixed(1)}% used
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-primary">{campaign.leads}</p>
                        <p className="text-xs text-muted-foreground">Total Leads</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-green-600">{campaign.conversions}</p>
                        <p className="text-xs text-muted-foreground">Conversions</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-blue-600">{campaign.roi}%</p>
                        <p className="text-xs text-muted-foreground">ROI</p>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <div className="text-center">
                        <p className="text-lg font-semibold">{campaign.impressions.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Impressions</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-semibold">{campaign.clicks.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Clicks</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-semibold">{campaign.ctr}%</p>
                        <p className="text-xs text-muted-foreground">CTR</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-semibold">${campaign.cpc}</p>
                        <p className="text-xs text-muted-foreground">CPC</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Channels</p>
                      <div className="flex flex-wrap gap-2">
                        {campaign.channels.map((channel, index) => (
                          <Badge key={index} variant="outline">
                            {channel}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                      <Button size="sm" variant="outline">
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Analytics
                      </Button>
                      <Button size="sm" variant="outline">
                        Edit Campaign
                      </Button>
                      {campaign.status === "active" && (
                        <Button size="sm" variant="outline">
                          Pause
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Conversion Funnel</CardTitle>
                  <CardDescription>Campaign performance breakdown</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Impressions</span>
                      <span className="font-semibold">284,000</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3">
                      <div className="bg-blue-500 h-3 rounded-full" style={{ width: "100%" }}></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Clicks</span>
                      <span className="font-semibold">7,033 (2.48%)</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3">
                      <div className="bg-green-500 h-3 rounded-full" style={{ width: "85%" }}></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Leads</span>
                      <span className="font-semibold">569 (8.09%)</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3">
                      <div className="bg-yellow-500 h-3 rounded-full" style={{ width: "65%" }}></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Conversions</span>
                      <span className="font-semibold">134 (23.55%)</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3">
                      <div className="bg-purple-500 h-3 rounded-full" style={{ width: "45%" }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Revenue Attribution</CardTitle>
                  <CardDescription>Revenue generated by channel</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Google Ads</span>
                      <span className="font-semibold">52,500,000 FCFA</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: "45%" }}></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Facebook Ads</span>
                      <span className="font-semibold">35,000,000 FCFA</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: "30%" }}></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">LinkedIn Ads</span>
                      <span className="font-semibold">23,750,000 FCFA</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: "20%" }}></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Email Marketing</span>
                      <span className="font-semibold">18,750,000 FCFA</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-orange-500 h-2 rounded-full" style={{ width: "16%" }}></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Organic Search</span>
                      <span className="font-semibold">15,000,000 FCFA</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-cyan-500 h-2 rounded-full" style={{ width: "13%" }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="leads" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Lead Source Performance</CardTitle>
                <CardDescription>Breakdown of leads and conversions by source</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leadSources.map((source, index) => (
                    <div key={index} className="p-4 rounded-lg border space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${getChannelColor(index)}`}></div>
                          <h4 className="font-semibold">{source.source}</h4>
                        </div>
                        <Badge variant="outline">{source.rate.toFixed(1)}% conversion rate</Badge>
                      </div>

                      <div className="grid gap-4 md:grid-cols-4">
                        <div className="text-center">
                          <p className="text-lg font-bold text-primary">{source.leads}</p>
                          <p className="text-xs text-muted-foreground">Leads</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-green-600">{source.conversions}</p>
                          <p className="text-xs text-muted-foreground">Conversions</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-blue-600">{source.rate.toFixed(1)}%</p>
                          <p className="text-xs text-muted-foreground">Conv. Rate</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold">${source.cost.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">Cost</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Conversion Progress</span>
                          <span>
                            {source.conversions}/{source.leads}
                          </span>
                        </div>
                        <Progress value={source.rate} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ERPLayout>
  )
}
