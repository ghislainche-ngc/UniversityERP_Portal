"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { ERPLayout } from "@/components/erp-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, Users, Settings } from "lucide-react"

export default function ProtectedPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      setUser(user)

      // Fetch user profile
      try {
        const response = await fetch("/api/auth/profile")
        if (response.ok) {
          const profileData = await response.json()
          setProfile(profileData)

          switch (profileData.role) {
            case "student":
              router.push("/student")
              break
            case "instructor":
              router.push("/instructor")
              break
            case "finance":
              router.push("/finance")
              break
            case "admin":
              router.push("/admin")
              break
            case "hr":
              router.push("/hr")
              break
            default:
              // Stay on this page if role is not recognized
              break
          }
        }
      } catch (error) {
        console.error("Error fetching profile:", error)
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router, supabase.auth])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-university-blue/5 via-background to-university-accent/5 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <ERPLayout
      userRole={profile?.role || "user"}
      userName={profile?.full_name || user?.email?.split("@")[0] || "User"}
      userEmail={user?.email || ""}
      pageTitle="Dashboard"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Welcome to UniERP</h2>
            <p className="text-muted-foreground">Your university management system</p>
          </div>
          <Button onClick={handleSignOut} variant="outline">
            Sign Out
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                System Status
              </CardTitle>
              <CardDescription>All systems operational</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                University ERP system is running smoothly with all services available.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-500" />
                Your Profile
              </CardTitle>
              <CardDescription>Account information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm">
                <span className="font-medium">Role:</span> {profile?.role || "Unknown"}
              </p>
              <p className="text-sm">
                <span className="font-medium">Email:</span> {user?.email}
              </p>
              {profile?.student_id && (
                <p className="text-sm">
                  <span className="font-medium">Student ID:</span> {profile.student_id}
                </p>
              )}
              {profile?.employee_id && (
                <p className="text-sm">
                  <span className="font-medium">Employee ID:</span> {profile.employee_id}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-purple-500" />
                Quick Actions
              </CardTitle>
              <CardDescription>Common tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                  Update Profile
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                  View Notifications
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                  Help & Support
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
            <CardDescription>Welcome to your university management system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                You have successfully logged into the University ERP system. Based on your role ({profile?.role}), you
                should be automatically redirected to your appropriate dashboard.
              </p>
              <div className="flex gap-2">
                <Button onClick={() => router.push(`/${profile?.role || "dashboard"}`)}>Go to My Dashboard</Button>
                <Button variant="outline" onClick={() => router.push("/")}>
                  Back to Homepage
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ERPLayout>
  )
}
