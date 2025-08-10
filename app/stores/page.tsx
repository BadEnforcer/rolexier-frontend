import { auth } from "@/auth"
import { getAllStores, type Store } from "@/lib/api"
import { redirect } from "next/navigation"
import { StoreIcon, Building2, Star, TrendingUp } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { StoresDataTable } from "@/components/stores-data-table"
import { AddStoreDialog } from "@/components/add-store-dialog"

async function getStoresData(token?: string): Promise<Store[]> {
  console.log("[getStoresData] fetching stores data")
  try {
    const stores = await getAllStores(token)
    console.log("[getStoresData] fetched", stores.length, "stores")
    return stores
  } catch (error) {
    console.log("[getStoresData] error fetching stores:", JSON.stringify({ message: (error as Error)?.message }))
    return []
  }
}

export default async function StoresPage() {
  console.log("[StoresPage] server rendering stores page")

  const session = await auth()
  console.log("[StoresPage] session:", JSON.stringify({ hasSession: !!session }))

  if (!session) {
    console.log("[StoresPage] no session -> redirect to /login")
    redirect("/login")
  }

  const userRole = (session.user as any)?.role || "USER"
  const token = (session as any)?.accessToken as string | undefined

  console.log("[StoresPage] user role:", userRole)

  // Fetch stores data
  const stores = await getStoresData(token)

  // Calculate statistics
  const averageRating =
    stores.length > 0
      ? stores.reduce((sum, store) => sum + (store.rating || 0), 0) / stores.filter((store) => store.rating).length
      : 0

  const highRatedStores = stores.filter((store) => store.rating && store.rating >= 4).length
  const newStores = stores.filter((store) => {
    if (!store.createdAt) return false
    const createdDate = new Date(store.createdAt)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    return createdDate > thirtyDaysAgo
  }).length

  // Check if user can add stores (admin or store owner)
  const canAddStores = userRole === "ADMIN" || userRole === "STORE_OWNER" || userRole === "OWNER"

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-7xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center">
              <StoreIcon className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">All Stores</h2>
              <p className="text-muted-foreground">
                {userRole === "USER"
                  ? "Browse and rate stores on the platform"
                  : "Manage stores and add new ones to the platform"}
              </p>
            </div>
          </div>
          {canAddStores && <AddStoreDialog />}
        </div>

        {/* Store Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Stores</CardTitle>
              <StoreIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stores.length}</div>
              <p className="text-xs text-muted-foreground">Registered stores</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{averageRating > 0 ? `${averageRating.toFixed(1)}/5` : "N/A"}</div>
              <p className="text-xs text-muted-foreground">Platform average</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">High Rated</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{highRatedStores}</div>
              <p className="text-xs text-muted-foreground">4+ star stores</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New This Month</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{newStores}</div>
              <p className="text-xs text-muted-foreground">Recently added</p>
            </CardContent>
          </Card>
        </div>

        {/* Role-specific information */}
        {userRole === "USER" && (
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-blue-900">Browse & Rate Stores</CardTitle>
              <CardDescription className="text-blue-700">
                Explore stores, read reviews, and share your experience by rating stores you've visited.
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {(userRole === "STORE_OWNER" || userRole === "OWNER") && (
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="text-green-900">Manage Your Stores</CardTitle>
              <CardDescription className="text-green-700">
                You can add multiple stores to your account. Each store will be linked to your profile and you can
                manage them independently.
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {userRole === "ADMIN" && (
          <Card className="border-purple-200 bg-purple-50">
            <CardHeader>
              <CardTitle className="text-purple-900">Store Administration</CardTitle>
              <CardDescription className="text-purple-700">
                As an administrator, you can add stores and assign them to any store owner. You can also manage all
                stores on the platform.
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* Stores Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Stores</CardTitle>
            <CardDescription>
              {userRole === "USER"
                ? "Browse all stores on the platform. Click on any row to view store details and ratings."
                : `Browse and manage all stores on the platform. ${canAddStores ? 'Use the "Add New Store" button above to create new stores.' : ""}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StoresDataTable data={stores} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
