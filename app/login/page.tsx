"use client"

import { useTransition } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { loginSchema, type LoginFormData } from "@/lib/schemas"
import { loginUser } from "@/lib/api"

export default function LoginPage() {
  console.log("[LoginPage] rendering login page")
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  async function onSubmit(data: LoginFormData) {
    console.log("[onSubmit] form submitted with data:", JSON.stringify(data))

    startTransition(async () => {
      try {
        console.log("[onSubmit] calling loginUser API")
        await loginUser(data)

        console.log("[onSubmit] login successful, calling NextAuth signIn")
        const result = await signIn("credentials", {
          email: data.email,
          password: data.password,
          redirect: false,
        })

        if (result?.error) {
          console.log("[onSubmit] NextAuth signIn error:", result.error)
          toast.error("Authentication failed")
          return
        }

        console.log("[onSubmit] login successful, showing toast and redirecting")
        toast.success("Login successful! Redirecting to dashboard...")
        router.push("/dashboard")
      } catch (error) {
        console.log("[onSubmit] error:", JSON.stringify({ message: (error as Error).message }))
        const errorMessage = error instanceof Error ? error.message : "Login failed"
        toast.error(errorMessage)
      }
    })
  }

  return (
    <main className="mx-auto mt-16 max-w-sm px-4">
      <Card>
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="m@example.com" {...field} disabled={isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} disabled={isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Logging in..." : "Login"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {"Don't have an account? "}
        <a href="/sign-up" className="underline">
          Sign up
        </a>
      </p>
    </main>
  )
}
