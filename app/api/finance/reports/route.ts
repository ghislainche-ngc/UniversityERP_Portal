import { createClient } from "@/lib/supabase/server"
import { getUser } from "@/lib/auth"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const user = await getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Check if user has finance access
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()

    if (!profile || !['admin', 'finance'].includes(profile.role)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const reportType = searchParams.get("type") || "overview"
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const departmentId = searchParams.get("departmentId")

    let dateFilter = ""
    if (startDate && endDate) {
      dateFilter = `AND created_at >= '${startDate}' AND created_at <= '${endDate}'`
    } else if (startDate) {
      dateFilter = `AND created_at >= '${startDate}'`
    } else if (endDate) {
      dateFilter = `AND created_at <= '${endDate}'`
    }

    switch (reportType) {
      case "overview":
        return await generateOverviewReport(supabase, dateFilter)
      case "revenue":
        return await generateRevenueReport(supabase, dateFilter, departmentId || undefined)
      case "outstanding":
        return await generateOutstandingReport(supabase, dateFilter)
      case "collections":
        return await generateCollectionsReport(supabase, dateFilter)
      case "departmental":
        return await generateDepartmentalReport(supabase, dateFilter, departmentId || undefined)
      default:
        return NextResponse.json({ error: "Invalid report type" }, { status: 400 })
    }
  } catch (error) {
    console.error("Reports fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function generateOverviewReport(supabase: any, dateFilter: string): Promise<NextResponse> {
  try {
    // Total revenue
    const { data: revenueData } = await supabase
      .from("transactions")
      .select("amount")
      .eq("type", "payment")
      .eq("status", "completed")

    const totalRevenue = revenueData?.reduce((sum: number, t: any) => sum + t.amount, 0) || 0

    // Outstanding fees
    const { data: outstandingData } = await supabase
      .from("fees")
      .select("amount")
      .eq("status", "pending")

    const outstandingFees = outstandingData?.reduce((sum: number, f: any) => sum + f.amount, 0) || 0

    // Monthly revenue trend (last 12 months)
    const monthlyRevenue = await supabase.rpc('get_monthly_revenue', {
      months_back: 12
    })

    // Transaction summary
    const { data: transactionSummary } = await supabase
      .from("transactions")
      .select("type, status, amount")

    const summary = transactionSummary?.reduce((acc: any, t: any) => {
      if (!acc[t.type]) acc[t.type] = { total: 0, completed: 0, pending: 0, failed: 0 }
      acc[t.type].total += t.amount
      acc[t.type][t.status] += t.amount
      return acc
    }, {}) || {}

    // Student payment status
    const { data: studentStats } = await supabase
      .from("students")
      .select(`
        student_id,
        user_profiles (full_name),
        fees (amount, status)
      `)

    const paymentStatus = {
      totalStudents: studentStats?.length || 0,
      paidInFull: 0,
      partialPayment: 0,
      nothingPaid: 0
    }

    studentStats?.forEach((student: any) => {
      const totalFees = student.fees?.reduce((sum: number, f: any) => sum + f.amount, 0) || 0
      const paidFees = student.fees?.filter((f: any) => f.status === 'paid').reduce((sum: number, f: any) => sum + f.amount, 0) || 0
      
      if (paidFees === totalFees && totalFees > 0) {
        paymentStatus.paidInFull++
      } else if (paidFees > 0) {
        paymentStatus.partialPayment++
      } else {
        paymentStatus.nothingPaid++
      }
    })

    return NextResponse.json({
      reportType: "overview",
      data: {
        totalRevenue,
        outstandingFees,
        monthlyRevenue: monthlyRevenue.data || [],
        transactionSummary: summary,
        paymentStatus
      },
      generatedAt: new Date().toISOString()
    })
  } catch (error) {
    console.error("Overview report error:", error)
    return NextResponse.json({ error: "Failed to generate overview report" }, { status: 500 })
  }
}

async function generateRevenueReport(supabase: any, dateFilter: string, departmentId?: string): Promise<NextResponse> {
  try {
    let query = supabase
      .from("transactions")
      .select(`
        *,
        students (
          student_id,
          user_profiles (full_name),
          enrollments (
            courses (
              department_id,
              departments (name)
            )
          )
        )
      `)
      .eq("type", "payment")
      .eq("status", "completed")

    const { data: revenueData, error } = await query

    if (error) throw error

    // Group by department if specified
    const departmentRevenue = revenueData?.reduce((acc: any, transaction: any) => {
      const departments = transaction.students?.enrollments?.map((e: any) => e.courses?.departments?.name) || ['Unknown']
      departments.forEach((dept: string) => {
        if (!acc[dept]) acc[dept] = 0
        acc[dept] += transaction.amount
      })
      return acc
    }, {}) || {}

    // Monthly breakdown
    const monthlyBreakdown = revenueData?.reduce((acc: any, transaction: any) => {
      const month = new Date(transaction.created_at).toISOString().substring(0, 7)
      if (!acc[month]) acc[month] = 0
      acc[month] += transaction.amount
      return acc
    }, {}) || {}

    return NextResponse.json({
      reportType: "revenue",
      data: {
        totalRevenue: revenueData?.reduce((sum: number, t: any) => sum + t.amount, 0) || 0,
        transactionCount: revenueData?.length || 0,
        departmentRevenue,
        monthlyBreakdown,
        transactions: revenueData || []
      },
      generatedAt: new Date().toISOString()
    })
  } catch (error) {
    console.error("Revenue report error:", error)
    return NextResponse.json({ error: "Failed to generate revenue report" }, { status: 500 })
  }
}

async function generateOutstandingReport(supabase: any, dateFilter: string): Promise<NextResponse> {
  try {
    const { data: outstandingData, error } = await supabase
      .from("fees")
      .select(`
        *,
        students (
          student_id,
          user_profiles (full_name, email)
        )
      `)
      .eq("status", "pending")
      .order("due_date", { ascending: true })

    if (error) throw error

    // Categorize by overdue status
    const now = new Date()
    const categorized = {
      overdue: [] as any[],
      dueSoon: [] as any[], // Due within 7 days
      future: [] as any[]
    }

    outstandingData?.forEach((fee: any) => {
      const dueDate = new Date(fee.due_date)
      const daysDiff = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      
      if (daysDiff < 0) {
        categorized.overdue.push({ ...fee, daysOverdue: Math.abs(daysDiff) })
      } else if (daysDiff <= 7) {
        categorized.dueSoon.push({ ...fee, daysToDue: daysDiff })
      } else {
        categorized.future.push(fee)
      }
    })

    const totalOutstanding = outstandingData?.reduce((sum: number, f: any) => sum + f.amount, 0) || 0

    return NextResponse.json({
      reportType: "outstanding",
      data: {
        totalOutstanding,
        totalCount: outstandingData?.length || 0,
        overdue: {
          count: categorized.overdue.length,
          amount: categorized.overdue.reduce((sum: number, f: any) => sum + f.amount, 0),
          items: categorized.overdue
        },
        dueSoon: {
          count: categorized.dueSoon.length,
          amount: categorized.dueSoon.reduce((sum: number, f: any) => sum + f.amount, 0),
          items: categorized.dueSoon
        },
        future: {
          count: categorized.future.length,
          amount: categorized.future.reduce((sum: number, f: any) => sum + f.amount, 0),
          items: categorized.future
        }
      },
      generatedAt: new Date().toISOString()
    })
  } catch (error) {
    console.error("Outstanding report error:", error)
    return NextResponse.json({ error: "Failed to generate outstanding report" }, { status: 500 })
  }
}

async function generateCollectionsReport(supabase: any, dateFilter: string): Promise<NextResponse> {
  try {
    const { data: collectionsData, error } = await supabase
      .from("transactions")
      .select(`
        *,
        students (
          student_id,
          user_profiles (full_name)
        )
      `)
      .eq("type", "payment")
      .order("created_at", { ascending: false })

    if (error) throw error

    // Group by payment method
    const paymentMethods = collectionsData?.reduce((acc: any, transaction: any) => {
      const method = transaction.payment_method || 'Unknown'
      if (!acc[method]) acc[method] = { count: 0, amount: 0 }
      acc[method].count++
      acc[method].amount += transaction.amount
      return acc
    }, {}) || {}

    // Daily collections for the period
    const dailyCollections = collectionsData?.reduce((acc: any, transaction: any) => {
      const date = transaction.created_at.split('T')[0]
      if (!acc[date]) acc[date] = 0
      acc[date] += transaction.amount
      return acc
    }, {}) || {}

    return NextResponse.json({
      reportType: "collections",
      data: {
        totalCollected: collectionsData?.reduce((sum: number, t: any) => sum + t.amount, 0) || 0,
        transactionCount: collectionsData?.length || 0,
        paymentMethods,
        dailyCollections,
        recentTransactions: collectionsData?.slice(0, 50) || []
      },
      generatedAt: new Date().toISOString()
    })
  } catch (error) {
    console.error("Collections report error:", error)
    return NextResponse.json({ error: "Failed to generate collections report" }, { status: 500 })
  }
}

async function generateDepartmentalReport(supabase: any, dateFilter: string, departmentId?: string): Promise<NextResponse> {
  try {
    let query = supabase
      .from("departments")
      .select(`
        *,
        courses (
          id,
          course_name,
          enrollments (
            student_id,
            students (
              fees (amount, status),
              transactions!inner (amount, type, status)
            )
          )
        )
      `)

    if (departmentId) {
      query = query.eq("id", departmentId)
    }

    const { data: departmentData, error } = await query

    if (error) throw error

    const departmentReport = departmentData?.map((dept: any) => {
      const students = new Set()
      let totalRevenue = 0
      let totalFees = 0
      let paidFees = 0

      dept.courses?.forEach((course: any) => {
        course.enrollments?.forEach((enrollment: any) => {
          students.add(enrollment.student_id)
          
          enrollment.students?.fees?.forEach((fee: any) => {
            totalFees += fee.amount
            if (fee.status === 'paid') paidFees += fee.amount
          })
          
          enrollment.students?.transactions?.forEach((transaction: any) => {
            if (transaction.type === 'payment' && transaction.status === 'completed') {
              totalRevenue += transaction.amount
            }
          })
        })
      })

      return {
        departmentId: dept.id,
        departmentName: dept.name,
        studentCount: students.size,
        courseCount: dept.courses?.length || 0,
        totalRevenue,
        totalFees,
        paidFees,
        outstandingFees: totalFees - paidFees,
        collectionRate: totalFees > 0 ? (paidFees / totalFees) * 100 : 0
      }
    }) || []

    return NextResponse.json({
      reportType: "departmental",
      data: {
        departments: departmentReport,
        summary: {
          totalDepartments: departmentReport.length,
          totalStudents: departmentReport.reduce((sum: number, d: any) => sum + d.studentCount, 0),
          totalRevenue: departmentReport.reduce((sum: number, d: any) => sum + d.totalRevenue, 0),
          totalOutstanding: departmentReport.reduce((sum: number, d: any) => sum + d.outstandingFees, 0)
        }
      },
      generatedAt: new Date().toISOString()
    })
  } catch (error) {
    console.error("Departmental report error:", error)
    return NextResponse.json({ error: "Failed to generate departmental report" }, { status: 500 })
  }
}