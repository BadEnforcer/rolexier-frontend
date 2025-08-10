import { auth } from "@/auth"
import { getStoreById } from "@/lib/api"
import { redirect } from "next/navigation"
import { ArrowLeft, Store, Mail, MapPin, Calendar, Star, User } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface StoreDetailsPageProps {
  params: Promise<{ store_id: string }>
}

export default async function StoreDetailsPage({ params }: StoreDetailsPageProps) {
  console.log("[StoreDetailsPage] server rendering store details page")

  const { store_id } = await params
  console.log("[StoreDetailsPage] store ID from params:", store_id)

  const session = await auth()
  console.log("[StoreDetailsPage] session:", JSON.stringify({ hasSession: !!session }))

  if (!session) {
    console.log("[StoreDetailsPage] no session -> redirect to /login")
    redirect("/login")
  }

  const userRole = (session.user as any)?.role || "USER"
  const token = (session as any)?.accessToken as string | undefined

  console.log("[StoreDetailsPage] user role:", userRole)

  let store
  try {
    console.log("[StoreDetailsPage] fetching store details for ID:", store_id)
    store = await getStoreById(store_id, token)
    console.log("[StoreDetailsPage] store details fetched:", JSON.stringify(store))
  } catch (error) {
    console.log("[StoreDetailsPage] error fetching store:", JSON.stringify({ message: (error as Error)?.message }))
    redirect("/dashboard")
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not available"
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const getRatingColor = (rating?: number) => {
    if (!rating) return "text-muted-foreground"
    if (rating >= 4.5) return "text-green-600"
    if (rating >= 3.5) return "text-yellow-600"
    if (rating >= 2.5) return "text-orange-600"
    return "text-red-600"
  }

  const getRatingBadge = (rating?: number) => {
    if (!rating) return "No Rating"
    if (rating >= 4.5) return "Excellent"
    if (rating >= 3.5) return "Good"
    if (rating >= 2.5) return "Average"
    return "Poor"
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-4xl space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Link>
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Store Details</h2>
            <p className="text-muted-foreground">Detailed information about {store.name}</p>
          </div>
        </div>

        {/* Main Store Information Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center">
                <Store className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-2xl">{store.name}</CardTitle>
                <CardDescription className="text-base">{store.email}</CardDescription>
              </div>
              <div className="ml-auto flex items-center gap-2">
                {store.rating && (
                  <div className="flex items-center gap-1">
                    <Star className={`h-5 w-5 fill-current ${getRatingColor(store.rating)}`} />
                    <span className={`font-semibold ${getRatingColor(store.rating)}`}>{store.rating.toFixed(1)}</span>
                  </div>
                )}
                <Badge variant={store.rating && store.rating >= 4 ? "default" : "secondary"}>
                  {getRatingBadge(store.rating)}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Email Address</p>
                    <p className="text-sm text-muted-foreground">{store.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Store className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Store Name</p>
                    <p className="text-sm text-muted-foreground">{store.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Address</p>
                    <p className="text-sm text-muted-foreground">{store.address || "Not provided"}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Star className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Overall Rating</p>
                    <p className={`text-sm font-semibold ${getRatingColor(store.rating)}`}>
                      {store.rating ? `${store.rating.toFixed(1)}/5.0` : "No ratings yet"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Registered Since</p>
                    <p className="text-sm text-muted-foreground">{formatDate(store.createdAt)}</p>
                  </div>
                </div>

                {store.ownerId && (
                  <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Owner ID</p>
                      <p className="text-sm text-muted-foreground">#{store.ownerId}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium">Store ID</p>
                <p className="text-sm text-muted-foreground font-mono">#{store.id}</p>
              </div>
              <div className="flex gap-2">
                {userRole === "USER" && (
                  <Button variant="default" disabled>
                    Rate Store
                    <span className="ml-2 text-xs">(Coming Soon)</span>
                  </Button>
                )}
                <Button variant="outline" disabled>
                  Contact Store
                  <span className="ml-2 text-xs text-muted-foreground">(Coming Soon)</span>
                </Button>
                {userRole === "ADMIN" && (
                  <Button variant="outline" disabled>
                    Edit Store
                    <span className="ml-2 text-xs text-muted-foreground">(Coming Soon)</span>
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Store Statistics Card */}
        <Card>
          <CardHeader>
            <CardTitle>Store Statistics</CardTitle>
            <CardDescription>Performance metrics and customer feedback</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="text-center p-4 border rounded-lg">
                <p className={`text-2xl font-bold ${getRatingColor(store.rating)}`}>
                  {store.rating ? store.rating.toFixed(1) : "N/A"}
                </p>
                <p className="text-sm text-muted-foreground">Average Rating</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-2xl font-bold text-primary">0</p>
                <p className="text-sm text-muted-foreground">Total Reviews</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-2xl font-bold text-primary">0</p>
                <p className="text-sm text-muted-foreground">This Month</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-2xl font-bold text-primary">
                  {store.rating && store.rating >= 4 ? "🏆" : store.rating && store.rating >= 3 ? "⭐" : "📈"}
                </p>
                <p className="text-sm text-muted-foreground">Status</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rating Breakdown Card */}
        <Card>
          <CardHeader>
            <CardTitle>Rating Breakdown</CardTitle>
            <CardDescription>Detailed analysis of customer ratings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-8">{rating}★</span>
                  <div className="flex-1 bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{ width: `${rating === 5 ? 60 : rating === 4 ? 30 : rating === 3 ? 10 : 0}%` }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground w-8">
                    {rating === 5 ? "60%" : rating === 4 ? "30%" : rating === 3 ? "10%" : "0%"}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
