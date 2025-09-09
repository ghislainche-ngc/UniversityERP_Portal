import { redirect } from "next/navigation"
import { getUserProfile } from "@/lib/auth"

export default async function DashboardPage() {
  const profile = await getUserProfile()

  if (!profile) {
    redirect("/auth/login")
  }

  // Redirect to role-specific dashboard
  switch (profile.role) {
    case "student":
      redirect("/student")
    case "instructor":
      redirect("/instructor")
    case "finance":
      redirect("/finance")
    case "admin":
      redirect("/admin")
    case "hr":
      redirect("/hr")
    default:
      redirect("/auth/login")
  }
}
