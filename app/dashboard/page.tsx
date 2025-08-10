import { auth } from "@/auth"
import { BACKEND_URL } from "@/lib/constants"
import { redirect } from "next/navigation"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type DashboardData = unknown

async function getAnalytics(token: string | undefined): Promise<DashboardData | null> {
  console.log("[getAnalytics] start")
  if (!token) {
    console.log("[getAnalytics] missing token")
    return null
  }
  try {
    console.log("[getAnalytics] GET /api/admin/dashboard with Bearer token", BACKEND_URL)
    const res = await fetch(`${BACKEND_URL}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${token}` },
      // Ensure this runs on the server
      cache: "no-store",
    })
    console.log("[getAnalytics] status:", res.status)
    if (!res.ok) {
      const text = await res.text()
      console.log("[getAnalytics] failed body:", text)
      return null
    }
    const data = await res.json()
    console.log("[getAnalytics] success:", JSON.stringify(data))
    return data
  } catch (err) {
    console.log("[getAnalytics] error:", JSON.stringify({ message: (err as Error)?.message }))
    return null
  }
}

export default async function Page() {
  console.log("[/dashboard] server rendering page")
  const session = await auth()
  console.log("[/dashboard] session:", JSON.stringify({ hasSession: !!session }))

  if (!session) {
    console.log("[/dashboard] no session -> redirect to /login")
    redirect("/login")
  }



  const token = (session as any)?.accessToken as string | undefined
  const analytics = await getAnalytics(token)

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Dashboard Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="rounded bg-muted p-4 text-sm overflow-x-auto">
            {JSON.stringify(analytics ?? { message: "No analytics available." }, null, 2)}
          </pre>
          {JSON.stringify(session.user)}
        </CardContent>
      </Card>
    </main>
  )
}
