"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  BookOpen,
  Calendar,
  GraduationCap,
  UserCheck,
  CreditCard,
  Bell,
  Settings,
  Users,
  FileText,
  BarChart3,
  DollarSign,
  TrendingUp,
  UserCog,
  Building,
  ClipboardList,
  Award,
  PieChart,
} from "lucide-react"

export type UserRole = "student" | "instructor" | "finance" | "admin" | "hr"

interface NavigationItem {
  title: string
  icon: React.ComponentType<{ className?: string }>
  href: string
  badge?: number
  children?: NavigationItem[]
}

interface ERPSidebarProps {
  userRole: UserRole
  userName: string
  userEmail: string
  collapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}

const navigationConfig: Record<UserRole, NavigationItem[]> = {
  student: [
    { title: "Dashboard", icon: LayoutDashboard, href: "/student" },
    { title: "My Courses", icon: BookOpen, href: "/student/courses" },
    { title: "Timetable & Exams", icon: Calendar, href: "/student/timetable" },
    { title: "Grades & Transcripts", icon: GraduationCap, href: "/student/grades" },
    { title: "Attendance", icon: UserCheck, href: "/student/attendance" },
    { title: "Course Registration", icon: ClipboardList, href: "/student/registration" },
    { title: "Fees & Payments", icon: CreditCard, href: "/student/payments" },
    { title: "Notifications", icon: Bell, href: "/student/notifications", badge: 3 },
    { title: "Profile & Settings", icon: Settings, href: "/student/settings" },
  ],
  instructor: [
    { title: "Dashboard", icon: LayoutDashboard, href: "/instructor" },
    { title: "Assigned Courses", icon: BookOpen, href: "/instructor/courses" },
    { title: "Grade Management", icon: Award, href: "/instructor/grades" },
    { title: "Attendance Recording", icon: UserCheck, href: "/instructor/attendance" },
    { title: "Exam Management", icon: FileText, href: "/instructor/exams" },
    { title: "Student Performance", icon: BarChart3, href: "/instructor/performance" },
    { title: "Notifications", icon: Bell, href: "/instructor/notifications", badge: 2 },
    { title: "Profile & Settings", icon: Settings, href: "/instructor/settings" },
  ],
  finance: [
    { title: "Dashboard", icon: LayoutDashboard, href: "/finance" },
    { title: "Tuition & Fees", icon: DollarSign, href: "/finance/tuition" },
    { title: "Financial Reports", icon: PieChart, href: "/finance/reports" },
    { title: "Marketing Campaigns", icon: TrendingUp, href: "/finance/marketing" },
    { title: "Notifications", icon: Bell, href: "/finance/notifications", badge: 1 },
    { title: "Profile & Settings", icon: Settings, href: "/finance/settings" },
  ],
  admin: [
    { title: "Dashboard", icon: LayoutDashboard, href: "/admin" },
    {
      title: "User Management",
      icon: Users,
      href: "/admin/users",
      children: [
        { title: "Users", icon: Users, href: "/admin/users" },
        { title: "Roles & Permissions", icon: Settings, href: "/admin/users/roles" },
      ],
    },
    {
      title: "Academic Management",
      icon: GraduationCap,
      href: "/admin/academic",
      children: [
        { title: "Courses & Programs", icon: BookOpen, href: "/admin/academic/courses" },
        { title: "Instructor Assignment", icon: UserCheck, href: "/admin/academic/assignments" },
        { title: "Exams & Grades", icon: Award, href: "/admin/academic/exams" },
        { title: "Academic Records", icon: FileText, href: "/admin/academic/records" },
      ],
    },
    { title: "Finance & Marketing", icon: DollarSign, href: "/admin/finance" },
    {
      title: "HR & Administration",
      icon: Building,
      href: "/admin/hr",
      children: [
        { title: "Employee Records", icon: Users, href: "/admin/hr/employees" },
        { title: "Payroll", icon: CreditCard, href: "/admin/hr/payroll" },
        { title: "Leave Management", icon: Calendar, href: "/admin/hr/leave" },
        { title: "Assets & Inventory", icon: ClipboardList, href: "/admin/hr/assets" },
      ],
    },
    { title: "Reports & Analytics", icon: BarChart3, href: "/admin/reports" },
    { title: "Notifications", icon: Bell, href: "/admin/notifications", badge: 5 },
    { title: "System Settings", icon: Settings, href: "/admin/settings" },
  ],
  hr: [
    { title: "Dashboard", icon: LayoutDashboard, href: "/hr" },
    {
      title: "HR & Administration",
      icon: Building,
      href: "/hr/admin",
      children: [
        { title: "Employee Records", icon: Users, href: "/hr/employees" },
        { title: "Payroll", icon: CreditCard, href: "/hr/payroll" },
        { title: "Leave Management", icon: Calendar, href: "/hr/leave" },
        { title: "Assets & Inventory", icon: ClipboardList, href: "/hr/assets" },
      ],
    },
    { title: "Notifications", icon: Bell, href: "/hr/notifications", badge: 2 },
    { title: "Profile & Settings", icon: Settings, href: "/hr/settings" },
  ],
}

export function ERPSidebar({ userRole, userName, userEmail, collapsed = false, onCollapsedChange }: ERPSidebarProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const router = useRouter()
  const navigationItems = navigationConfig[userRole]

  const toggleExpanded = (title: string) => {
    setExpandedItems((prev) => (prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]))
  }

  const renderNavigationItem = (item: NavigationItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0
    const isExpanded = expandedItems.includes(item.title)
    const Icon = item.icon

    return (
      <div key={item.title}>
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3 h-10 px-3",
            level > 0 && "ml-4 w-[calc(100%-1rem)]",
            "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            "text-sidebar-foreground",
          )}
          onClick={() => {
            if (hasChildren) {
              toggleExpanded(item.title)
            } else {
              router.push(item.href)
            }
          }}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left text-sm">{item.title}</span>
              {item.badge && (
                <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                  {item.badge}
                </Badge>
              )}
              {hasChildren && (
                <ChevronRight className={cn("h-4 w-4 transition-transform", isExpanded && "rotate-90")} />
              )}
            </>
          )}
        </Button>

        {hasChildren && isExpanded && !collapsed && (
          <div className="mt-1 space-y-1">{item.children?.map((child) => renderNavigationItem(child, level + 1))}</div>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn(
        "flex h-screen flex-col border-r bg-sidebar transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b px-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="font-semibold text-sidebar-foreground">University ERP</span>
          </div>
        )}
        <Button variant="ghost" size="icon" onClick={() => onCollapsedChange?.(!collapsed)} className="h-8 w-8">
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">{navigationItems.map((item) => renderNavigationItem(item))}</nav>
      </ScrollArea>

      {/* User Info - Moved to Bottom */}
      {!collapsed && (
        <div className="border-t p-4 mt-auto">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
              {userName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">{userName || 'User'}</p>
              <p className="text-xs text-muted-foreground truncate">{userEmail || 'user@example.com'}</p>
              <p className="text-xs text-primary font-medium capitalize">{userRole === "hr" ? "HR Admin" : userRole}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
