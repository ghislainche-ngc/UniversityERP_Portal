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
  Package, 
  AlertTriangle, 
  TrendingUp, 
  ShoppingCart,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  Edit,
  MoreHorizontal,
  Warehouse,
  Truck,
  BarChart3
} from "lucide-react"

export default function AdminInventoryPage() {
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
        pageTitle="Inventory Management"
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </ERPLayout>
    )
  }

  const inventoryMetrics = [
    {
      title: "Total Items",
      value: "1,247",
      change: "+23",
      icon: Package,
      trend: "up"
    },
    {
      title: "Low Stock Alerts",
      value: "18",
      change: "+5",
      icon: AlertTriangle,
      trend: "up"
    },
    {
      title: "Total Value",
      value: "171,290,000 FCFA",
      change: "+8.2%",
      icon: TrendingUp,
      trend: "up"
    },
    {
      title: "Pending Orders",
      value: "12",
      change: "-3",
      icon: ShoppingCart,
      trend: "down"
    }
  ]

  const inventoryItems = [
    {
      id: "INV001",
      name: "Office Chairs - Ergonomic",
      category: "Furniture",
      sku: "CHAIR-ERG-001",
      quantity: 45,
      minStock: 10,
      unitPrice: "149,995 FCFA",
    totalValue: "6,749,775 FCFA",
      location: "Warehouse A",
      status: "In Stock"
    },
    {
      id: "INV002",
      name: "Laptops - Dell Latitude 5520",
      category: "Electronics",
      sku: "LAPTOP-DELL-5520",
      quantity: 8,
      minStock: 15,
      unitPrice: "649,995 FCFA",
    totalValue: "5,199,960 FCFA",
      location: "IT Storage",
      status: "Low Stock"
    },
    {
      id: "INV003",
      name: "Projectors - Epson PowerLite",
      category: "Electronics",
      sku: "PROJ-EPSON-PL",
      quantity: 22,
      minStock: 5,
      unitPrice: "449,995 FCFA",
    totalValue: "9,899,890 FCFA",
      location: "AV Equipment",
      status: "In Stock"
    },
    {
      id: "INV004",
      name: "Whiteboards - Interactive Smart",
      category: "Classroom Equipment",
      sku: "WB-SMART-001",
      quantity: 3,
      minStock: 8,
      unitPrice: "1,249,995 FCFA",
    totalValue: "3,749,985 FCFA",
      location: "Classroom Storage",
      status: "Critical"
    },
    {
      id: "INV005",
      name: "Desks - Student Study",
      category: "Furniture",
      sku: "DESK-STUDY-001",
      quantity: 156,
      minStock: 20,
      unitPrice: "99,995 FCFA",
    totalValue: "15,599,220 FCFA",
      location: "Warehouse B",
      status: "In Stock"
    }
  ]

  const purchaseOrders = [
    {
      id: "PO001",
      supplier: "Office Depot",
      items: "Office Supplies Bundle",
      quantity: 50,
      totalAmount: "1,225,000 FCFA",
      orderDate: "2024-01-15",
      expectedDelivery: "2024-01-22",
      status: "Pending"
    },
    {
      id: "PO002",
      supplier: "Dell Technologies",
      items: "Laptops - Dell Latitude 5520",
      quantity: 20,
      totalAmount: "12,999,900 FCFA",
      orderDate: "2024-01-18",
      expectedDelivery: "2024-01-25",
      status: "Approved"
    },
    {
      id: "PO003",
      supplier: "Smart Board Inc.",
      items: "Interactive Whiteboards",
      quantity: 10,
      totalAmount: "12,499,950 FCFA",
      orderDate: "2024-01-20",
      expectedDelivery: "2024-02-05",
      status: "In Transit"
    }
  ]

  const stockMovements = [
    {
      id: "SM001",
      item: "Office Chairs - Ergonomic",
      type: "Inbound",
      quantity: 25,
      date: "2024-01-20",
      reference: "PO-2024-001",
      location: "Warehouse A"
    },
    {
      id: "SM002",
      item: "Laptops - Dell Latitude 5520",
      type: "Outbound",
      quantity: 5,
      date: "2024-01-19",
      reference: "REQ-CS-001",
      location: "Computer Science Dept"
    },
    {
      id: "SM003",
      item: "Projectors - Epson PowerLite",
      type: "Transfer",
      quantity: 3,
      date: "2024-01-18",
      reference: "TRF-001",
      location: "Lecture Hall B"
    }
  ]

  return (
    <ERPLayout
      userRole="admin"
      userName={adminData?.full_name || user?.email?.split("@")[0] || "Admin"}
      userEmail={user?.email || ""}
      pageTitle="Inventory Management"
    >
      <div className="space-y-6">
        {/* Inventory Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {inventoryMetrics.map((metric, index) => {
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

        <Tabs defaultValue="inventory" className="space-y-4">
          <TabsList>
            <TabsTrigger value="inventory">Inventory Items</TabsTrigger>
            <TabsTrigger value="orders">Purchase Orders</TabsTrigger>
            <TabsTrigger value="movements">Stock Movements</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="inventory" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Inventory Items</CardTitle>
                    <CardDescription>Manage all university inventory and assets</CardDescription>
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
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Item
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search inventory items..." className="pl-10" />
                  </div>
                  <div className="space-y-2">
                    {inventoryItems.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <div>
                              <p className="font-medium">{item.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {item.sku} • {item.category}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-medium">Qty: {item.quantity}</p>
                            <p className="text-sm text-muted-foreground">Min: {item.minStock}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{item.unitPrice}</p>
                            <p className="text-sm text-muted-foreground">{item.totalValue}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm">{item.location}</p>
                          </div>
                          <Badge variant={
                            item.status === 'In Stock' ? 'default' :
                            item.status === 'Low Stock' ? 'secondary' : 'destructive'
                          }>
                            {item.status}
                          </Badge>
                          <div className="flex gap-1">
                            <Button size="sm" variant="outline">
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <MoreHorizontal className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Purchase Orders</CardTitle>
                    <CardDescription>Track and manage purchase orders</CardDescription>
                  </div>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Purchase Order
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {purchaseOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-4">
                          <div>
                            <p className="font-medium">{order.supplier}</p>
                            <p className="text-sm text-muted-foreground">
                              {order.id} • {order.items}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-medium">Qty: {order.quantity}</p>
                          <p className="text-sm text-muted-foreground">{order.totalAmount}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">Ordered: {order.orderDate}</p>
                          <p className="text-sm text-muted-foreground">Expected: {order.expectedDelivery}</p>
                        </div>
                        <Badge variant={
                          order.status === 'Approved' ? 'default' :
                          order.status === 'In Transit' ? 'secondary' : 'outline'
                        }>
                          {order.status}
                        </Badge>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Edit className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="movements" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Stock Movements</CardTitle>
                    <CardDescription>Track all inventory movements and transfers</CardDescription>
                  </div>
                  <Button>
                    <Truck className="h-4 w-4 mr-2" />
                    Record Movement
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stockMovements.map((movement) => (
                    <div key={movement.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-4">
                          <div>
                            <p className="font-medium">{movement.item}</p>
                            <p className="text-sm text-muted-foreground">
                              {movement.id} • {movement.reference}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-medium">Qty: {movement.quantity}</p>
                          <p className="text-sm text-muted-foreground">{movement.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm">{movement.location}</p>
                        </div>
                        <Badge variant={
                          movement.type === 'Inbound' ? 'default' :
                          movement.type === 'Outbound' ? 'secondary' : 'outline'
                        }>
                          {movement.type}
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
                  <CardTitle>Inventory Reports</CardTitle>
                  <CardDescription>Generate comprehensive inventory reports</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button className="w-full justify-start">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Stock Level Report
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Inventory Valuation
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Low Stock Alert Report
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Warehouse className="h-4 w-4 mr-2" />
                    Location-wise Inventory
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Stats</CardTitle>
                  <CardDescription>Key inventory statistics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total Categories:</span>
                      <span className="font-medium">12</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Suppliers:</span>
                      <span className="font-medium">28</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Storage Locations:</span>
                      <span className="font-medium">8</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Items Below Min Stock:</span>
                      <span className="font-medium text-red-600">18</span>
                    </div>
                    <hr />
                    <div className="flex justify-between font-semibold">
                      <span>Total Inventory Value:</span>
                      <span>171,290,000 FCFA</span>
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