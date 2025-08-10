import { auth } from "@/auth"
import { getUserById } from "@/lib/api"
import { redirect } from "next/navigation"
import { ArrowLeft, User, Mail, MapPin, Calendar, Star } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface UserDetailsPageProps {
  params: Promise<{ uid: string }>
}

export default async function UserDetailsPage({ params }: UserDetailsPageProps) {
  console.log("[UserDetailsPage] server rendering user details page")

  const { uid } = await params
  console.log("[UserDetailsPage] user ID from params:", uid)

  const session = await auth()
  console.log("[UserDetailsPage] session:", JSON.stringify({ hasSession: !!session }))

  if (!session) {
    console.log("[UserDetailsPage] no session -> redirect to /login")
    redirect("/login")
  }

  const userRole = (session.user as any)?.role || "USER"
  const token = (session as any)?.accessToken as string | undefined

  console.log("[UserDetailsPage] user role:", userRole)

  // Only admins can view user details
  if (userRole !== "ADMIN") {
    console.log("[UserDetailsPage] non-admin user trying to access user details")
    redirect("/dashboard")
  }

  if (!token) {
    console.log("[UserDetailsPage] no access token")
    redirect("/login")
  }

  let user
  try {
    console.log("[UserDetailsPage] fetching user details for ID:", uid)
    user = await getUserById(uid, token)
    console.log("[UserDetailsPage] user details fetched:", JSON.stringify(user))
  } catch (error) {
    console.log("[UserDetailsPage] error fetching user:", JSON.stringify({ message: (error as Error)?.message }))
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

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "default"
      case "OWNER":
      case "STORE_OWNER":
        return "secondary"
      default:
        return "outline"
    }
  }

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "System Administrator"
      case "OWNER":
      case "STORE_OWNER":
        return "Store Owner"
      default:
        return "User"
    }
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
            <h2 className="text-3xl font-bold tracking-tight">User Details</h2>
            <p className="text-muted-foreground">Detailed information about {user.name}</p>
          </div>
        </div>

        {/* Main User Information Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center">
                <User className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-2xl">{user.name}</CardTitle>
                <CardDescription className="text-base">{user.email}</CardDescription>
              </div>
              <div className="ml-auto">
                <Badge variant={getRoleBadgeVariant(user.role)} className="text-sm">
                  {getRoleDisplayName(user.role)}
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
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Full Name</p>
                    <p className="text-sm text-muted-foreground">{user.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-xs text-primary-foreground font-bold">{user.role.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">User Role</p>
                    <p className="text-sm text-muted-foreground">{getRoleDisplayName(user.role)}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Address</p>
                    <p className="text-sm text-muted-foreground">{user.address || "Not provided"}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Member Since</p>
                    <p className="text-sm text-muted-foreground">{formatDate(user.createdAt)}</p>
                  </div>
                </div>

                {(user.role === "OWNER" || user.role === "STORE_OWNER") && user.rating && (
                  <div className="flex items-center gap-3">
                    <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                    <div>
                      <p className="text-sm font-medium">Store Rating</p>
                      <p className="text-sm text-muted-foreground">{user.rating.toFixed(1)}/5.0</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium">User ID</p>
                <p className="text-sm text-muted-foreground font-mono">#{user.id}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" disabled>
                  Edit User
                  <span className="ml-2 text-xs text-muted-foreground">(Coming Soon)</span>
                </Button>
                <Button variant="outline" disabled>
                  Send Message
                  <span className="ml-2 text-xs text-muted-foreground">(Coming Soon)</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Information Card */}
        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Additional details about this user account</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center p-4 border rounded-lg">
                <p className="text-2xl font-bold text-primary">{user.role === "ADMIN" ? "∞" : "0"}</p>
                <p className="text-sm text-muted-foreground">Permissions</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-2xl font-bold text-primary">
                  {user.role === "USER" ? "0" : user.role === "OWNER" ? "1" : "∞"}
                </p>
                <p className="text-sm text-muted-foreground">Stores Owned</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-2xl font-bold text-primary">0</p>
                <p className="text-sm text-muted-foreground">Ratings Given</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
