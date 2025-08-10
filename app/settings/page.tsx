"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { User, Mail, MapPin, Lock, ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export default function ProfileSettingsPage() {
  console.log("[ProfileSettingsPage] rendering profile settings page")
  const router = useRouter()
  const session = useSession()

  // Redirect if not authenticated
  if (!session) {
    router.push("/login")
    return null
  }

  const user = session?.data?.user
  const userRole = (user as any)?.role || "USER"

  console.log("[ProfileSettingsPage] user data:", JSON.stringify({ email: user?.email, role: userRole }))

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Profile Settings</h2>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Profile Information Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile Information
            </CardTitle>
            <CardDescription>Your account details and personal information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">{user?.email || "Not provided"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Name</p>
                  <p className="text-sm text-muted-foreground">{user?.name || "Not provided"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-4 w-4 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-xs text-primary-foreground font-bold">{userRole.charAt(0)}</span>
                </div>
                <div>
                  <p className="text-sm font-medium">Role</p>
                  <p className="text-sm text-muted-foreground">
                    {userRole === "ADMIN"
                      ? "System Administrator"
                      : userRole === "OWNER" || userRole === "STORE_OWNER"
                        ? "Store Owner"
                        : "User"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Address</p>
                  <p className="text-sm text-muted-foreground">Not provided</p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="flex justify-end">
              <Button variant="outline" disabled>
                Edit Profile
                <span className="ml-2 text-xs text-muted-foreground">(Coming Soon)</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Security Settings
            </CardTitle>
            <CardDescription>Manage your account security and password.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Password</p>
                <p className="text-sm text-muted-foreground">Last changed: Unknown</p>
              </div>
              <Button onClick={() => router.push("/settings/password")}>
                Change Password
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Account Actions Card */}
        <Card>
          <CardHeader>
            <CardTitle>Account Actions</CardTitle>
            <CardDescription>Quick actions for your account.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Dashboard</p>
                <p className="text-sm text-muted-foreground">Return to your main dashboard</p>
              </div>
              <Button variant="outline" onClick={() => router.push("/dashboard")}>
                Go to Dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>

            {userRole === "USER" && (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Browse Stores</p>
                  <p className="text-sm text-muted-foreground">Explore and rate stores</p>
                </div>
                <Button variant="outline" onClick={() => router.push("/stores")}>
                  Browse Stores
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}

            {(userRole === "OWNER" || userRole === "STORE_OWNER") && (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Store Dashboard</p>
                  <p className="text-sm text-muted-foreground">Manage your store and view ratings</p>
                </div>
                <Button variant="outline" onClick={() => router.push("/store-dashboard")}>
                  Store Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}

            {userRole === "ADMIN" && (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">User Management</p>
                  <p className="text-sm text-muted-foreground">Manage users and stores</p>
                </div>
                <Button variant="outline" onClick={() => router.push("/dashboard/users")}>
                  Manage Users
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
