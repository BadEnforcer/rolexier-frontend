import { auth } from "@/auth"
import { BACKEND_URL } from "@/lib/constants"
import { redirect } from "next/navigation"
import { Users, Store, Star, TrendingUp } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type DashboardAnalytics = {
  totalUsers?: number
  totalStores?: number
  totalRatings?: number
  averageRating?: number
}

async function getDashboardAnalytics(token: string | undefined): Promise<DashboardAnalytics | null> {
  console.log("[getDashboardAnalytics] start")
  if (!token) {
    console.log("[getDashboardAnalytics] missing token")
    return null
  }

  try {
    console.log("[getDashboardAnalytics] GET /api/admin/dashboard with Bearer token", BACKEND_URL)
    const res = await fetch(`${BACKEND_URL}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    })

    console.log("[getDashboardAnalytics] status:", res.status)
    if (!res.ok) {
      const text = await res.text()
      console.log("[getDashboardAnalytics] failed body:", text)
      return null
    }

    const data = await res.json()
    console.log("[getDashboardAnalytics] success:", JSON.stringify(data))
    return data
  } catch (err) {
    console.log("[getDashboardAnalytics] error:", JSON.stringify({ message: (err as Error)?.message }))
    return null
  }
}

export default async function DashboardPage() {
  console.log("[DashboardPage] server rendering dashboard")
  const session = await auth()
  console.log("[DashboardPage] session:", JSON.stringify({ hasSession: !!session }))

  if (!session) {
    console.log("[DashboardPage] no session -> redirect to /login")
    redirect("/login")
  }

  const userRole = (session.user as any)?.role || "USER"
  const token = (session as any)?.accessToken as string | undefined

  console.log("[DashboardPage] user role:", userRole)

  // Get analytics data (mainly for admin users)
  const analytics = await getDashboardAnalytics(token)

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">Welcome back, {session.user?.email}</span>
        </div>
      </div>

      {/* Role-specific welcome message */}
      <div className="mb-6">
        {userRole === "ADMIN" && (
          <p className="text-muted-foreground">
            System administrator dashboard - manage users, stores, and view analytics.
          </p>
        )}
        {(userRole === "OWNER" || userRole === "STORE_OWNER") && (
          <p className="text-muted-foreground">
            Store owner dashboard - view your store performance and customer ratings.
          </p>
        )}
        {userRole === "USER" && (
          <p className="text-muted-foreground">User dashboard - browse stores and manage your ratings.</p>
        )}
      </div>

      {/* Analytics Cards - Mainly for Admin */}
      {userRole === "ADMIN" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.totalUsers ?? "N/A"}</div>
              <p className="text-xs text-muted-foreground">Registered users on platform</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Stores</CardTitle>
              <Store className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.totalStores ?? "N/A"}</div>
              <p className="text-xs text-muted-foreground">Registered stores</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Ratings</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.totalRatings ?? "N/A"}</div>
              <p className="text-xs text-muted-foreground">Submitted ratings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics?.averageRating ? `${analytics.averageRating.toFixed(1)}/5` : "N/A"}
              </div>
              <p className="text-xs text-muted-foreground">Platform average</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Store Owner Cards */}
      {(userRole === "OWNER" || userRole === "STORE_OWNER") && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Store Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">4.2/5</div>
              <p className="text-xs text-muted-foreground">Average customer rating</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">127</div>
              <p className="text-xs text-muted-foreground">Customer reviews received</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+12</div>
              <p className="text-xs text-muted-foreground">New ratings this month</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* User Cards */}
      {userRole === "USER" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Ratings</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">23</div>
              <p className="text-xs text-muted-foreground">Stores you've rated</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Stores</CardTitle>
              <Store className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">156</div>
              <p className="text-xs text-muted-foreground">Stores to explore</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Given</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3.8/5</div>
              <p className="text-xs text-muted-foreground">Your average rating</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Raw Analytics Data (for debugging) */}
      {analytics && userRole === "ADMIN" && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Raw Analytics Data</CardTitle>
            <CardDescription>Debug information from backend API</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="rounded bg-muted p-4 text-sm overflow-x-auto">{JSON.stringify(analytics, null, 2)}</pre>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
