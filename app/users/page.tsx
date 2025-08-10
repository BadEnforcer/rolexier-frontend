import { auth } from "@/auth"
import { getAllUsers, type User } from "@/lib/api"
import { redirect } from "next/navigation"
import { Users, UserPlus } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { UsersDataTable } from "@/components/users-data-table"
import { AddUserDialog } from "@/components/add-user-dialog"

async function getUsersData(token: string): Promise<User[]> {
  console.log("[getUsersData] fetching users data")
  try {
    const users = await getAllUsers(token)
    console.log("[getUsersData] fetched", users.length, "users")
    return users
  } catch (error) {
    console.log("[getUsersData] error fetching users:", JSON.stringify({ message: (error as Error)?.message }))
    return []
  }
}

export default async function ManageUsersPage() {
  console.log("[ManageUsersPage] server rendering manage users page")

  const session = await auth()
  console.log("[ManageUsersPage] session:", JSON.stringify({ hasSession: !!session }))

  if (!session) {
    console.log("[ManageUsersPage] no session -> redirect to /login")
    redirect("/login")
  }

  const userRole = (session.user as any)?.role || "USER"
  const token = (session as any)?.accessToken as string | undefined

  console.log("[ManageUsersPage] user role:", userRole)

  // Only admins can access this page
  if (userRole !== "ADMIN") {
    console.log("[ManageUsersPage] non-admin user trying to access manage users")
    redirect("/dashboard")
  }

  if (!token) {
    console.log("[ManageUsersPage] no access token")
    redirect("/login")
  }

  // Fetch users data
  const users = await getUsersData(token)

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-7xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center">
              <Users className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Manage Users</h2>
              <p className="text-muted-foreground">Add new users and manage existing user accounts</p>
            </div>
          </div>
          <AddUserDialog />
        </div>

        {/* Users Statistics Card */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
              <p className="text-xs text-muted-foreground">Registered users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Administrators</CardTitle>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.filter((user) => user.role === "ADMIN").length}</div>
              <p className="text-xs text-muted-foreground">Admin accounts</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Store Owners</CardTitle>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter((user) => user.role === "STORE_OWNER" || user.role === "OWNER").length}
              </div>
              <p className="text-xs text-muted-foreground">Store owner accounts</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Regular Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.filter((user) => user.role === "USER").length}</div>
              <p className="text-xs text-muted-foreground">Regular user accounts</p>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Users</CardTitle>
            <CardDescription>
              Manage and view all registered users on the platform. Click on any row to view user details or use the
              "Add New User" button above to create a new account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <UsersDataTable data={users} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
