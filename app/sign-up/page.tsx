import { redirect } from "next/navigation"
import { auth, signIn } from "@/auth"
import { BACKEND_URL } from "@/lib/constants"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type SignUpActionState = {
  ok?: boolean
  error?: string
}

async function signUpAction(_: SignUpActionState, formData: FormData): Promise<SignUpActionState> {
  "use server"
  console.log("[signUpAction] start")
  try {
    const name = String(formData.get("name") || "")
    const email = String(formData.get("email") || "")
    const password = String(formData.get("password") || "")
    const role = String(formData.get("role") || "USER")
    console.log("[signUpAction] collected form values")

    if (!name || !email || !password) {
      console.log("[signUpAction] missing required fields")
      return { ok: false, error: "All fields are required." }
    }

    const body = { name, email, password, role }
    console.log("[signUpAction] POST /api/auth/register", BACKEND_URL)
    const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    console.log("[signUpAction] backend status:", res.status)
    if (!res.ok) {
      const text = await res.text()
      console.log("[signUpAction] register failed body:", text)
      return { ok: false, error: "Sign up failed. Please try again." }
    }

    console.log("[signUpAction] register success -> auto login")
    await signIn("credentials", {
      redirectTo: "/dashboard",
      email,
      password,
    })

    console.log("[signUpAction] signIn returned without redirect (unexpected)")
    return { ok: true }
  } catch (err) {
    console.log("[signUpAction] error:", JSON.stringify({ message: (err as Error)?.message }))
    return { ok: false, error: "Unexpected error. Please try again." }
  }
}

export default async function Page() {
  console.log("[/sign-up] server rendering page")
  const session = await auth()
  console.log("[/sign-up] current session:", JSON.stringify({ hasSession: !!session }))
  if (session) {
    console.log("[/sign-up] already authenticated -> redirect to /dashboard")
    redirect("/dashboard")
  }

  return (
    <main className="mx-auto mt-16 max-w-sm px-4">
      <Card>
        <CardHeader>
          <CardTitle>Sign Up</CardTitle>
          <CardDescription>{"Create an account with your preferred role."}</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={signUpAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" placeholder="Jane Doe" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="m@example.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select name="role" defaultValue="USER">
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">USER</SelectItem>
                  <SelectItem value="OWNER">OWNER</SelectItem>
                  <SelectItem value="ADMIN">ADMIN</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full">
              Create account
            </Button>
          </form>
        </CardContent>
      </Card>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {"Already have an account? "}
        <a href="/login" className="underline">
          {"Login"}
        </a>
      </p>
    </main>
  )
}
