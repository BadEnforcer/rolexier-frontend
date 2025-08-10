import { auth } from "@/auth"
import { BACKEND_URL } from "@/lib/constants"
import { getAllUsers, getAllStores, type User, type Store } from "@/lib/api"
import { redirect } from "next/navigation"
import { Users, StoreIcon, Star, TrendingUp } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UsersDataTable } from "@/components/users-data-table"
import { StoresDataTable } from "@/components/stores-data-table"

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

  // Fetch users and stores data for admin users
  let users: User[] = []
  let stores: Store[] = []

  if (userRole === "ADMIN" && token) {
    try {
      console.log("[DashboardPage] fetching users and stores for admin")
      const [usersData, storesData] = await Promise.all([getAllUsers(token), getAllStores(token)])
      users = usersData
      stores = storesData
      console.log("[DashboardPage] fetched", users.length, "users and", stores.length, "stores")
    } catch (error) {
      console.log("[DashboardPage] error fetching data:", JSON.stringify({ message: (error as Error)?.message }))
    }
  } else {
    // For non-admin users, still fetch stores data for browsing
    try {
      console.log("[DashboardPage] fetching stores for non-admin user")
      stores = await getAllStores(token)
      console.log("[DashboardPage] fetched", stores.length, "stores")
    } catch (error) {
      console.log("[DashboardPage] error fetching stores:", JSON.stringify({ message: (error as Error)?.message }))
    }
  }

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
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.totalUsers ?? users.length}</div>
              <p className="text-xs text-muted-foreground">Registered users on platform</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Stores</CardTitle>
              <StoreIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.totalStores ?? stores.length}</div>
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

      {/* Admin Data Tables */}
      {userRole === "ADMIN" && (
        <Tabs defaultValue="users" className="space-y-4">
          <TabsList>
            <TabsTrigger value="users">Users ({users.length})</TabsTrigger>
            <TabsTrigger value="stores">Stores ({stores.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Users</CardTitle>
                <CardDescription>
                  Manage and view all registered users on the platform. Click on any row to view user details.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <UsersDataTable data={users} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="stores" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Stores</CardTitle>
                <CardDescription>
                  Manage and view all registered stores on the platform. Click on any row to view store details.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <StoresDataTable data={stores} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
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

      {/* User Cards and Store Browsing */}
      {userRole === "USER" && (
        <>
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
                <StoreIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stores.length}</div>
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

          {/* Stores browsing for users */}
          <Card>
            <CardHeader>
              <CardTitle>Browse Stores</CardTitle>
              <CardDescription>
                Explore all stores on the platform. Click on any row to view store details and rate your experience.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StoresDataTable data={stores} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
