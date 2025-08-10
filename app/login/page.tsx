import { redirect } from "next/navigation"
import { auth, signIn } from "@/auth"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type LoginActionState = {
  ok?: boolean
  error?: string
}

async function loginAction(_: LoginActionState, formData: FormData): Promise<LoginActionState> {
  "use server"
  console.log("[loginAction] start")
  try {
    const email = String(formData.get("email") || "")
    const password = String(formData.get("password") || "")
    console.log("[loginAction] form values received")

    if (!email || !password) {
      console.log("[loginAction] missing email or password")
      return { ok: false, error: "Email and password are required." }
    }

    console.log("[loginAction] calling signIn(credentials)")
    await signIn("credentials", {
      redirectTo: "/dashboard",
      email,
      password,
    })

    console.log("[loginAction] signIn returned without redirect (unexpected)")
    return { ok: true }
  } catch (err) {
    console.log("[loginAction] error:", JSON.stringify({ message: (err as Error)?.message }))
    // NextAuth throws for redirects and some failures; we surface a generic error
    return { ok: false, error: "Invalid email or password." }
  }
}

export default async function Page() {
  console.log("[/login] server rendering page")
  const session = await auth()
  console.log("[/login] current session:", JSON.stringify({ hasSession: !!session }))

  if (session) {
    console.log("[/login] already authenticated -> redirect to /dashboard")
    redirect("/dashboard")
  }

  return (
    <main className="mx-auto mt-16 max-w-sm px-4">
      <Card>
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>{"Enter your credentials to access your dashboard."}</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={loginAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="m@example.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required />
            </div>
            <Button type="submit" className="w-full">
              Login
            </Button>
          </form>
        </CardContent>
      </Card>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {"Don't have an account? "}
        <a href="/sign-up" className="underline">
          {"Sign up"}
        </a>
      </p>
    </main>
  )
}
