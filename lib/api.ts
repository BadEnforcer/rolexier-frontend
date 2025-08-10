import { BACKEND_URL } from "./constants"

export type LoginRequest = {
  email: string
  password: string
}

export type RegisterRequest = {
  name: string
  email: string
  password: string
  role: string
}

export type LoginResponse = {
  token: string
  user?: {
    id: number
    email: string
    name: string
    role: string
  }
}

export type RegisterResponse = {
  message: string
  user?: {
    id: number
    email: string
    name: string
    role: string
  }
}

export async function loginUser(data: LoginRequest): Promise<LoginResponse> {
  console.log("[loginUser] POST /api/auth/login to backend", BACKEND_URL)
  console.log("[loginUser] payload:", JSON.stringify(data))

  const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  console.log("[loginUser] response status:", response.status)

  if (!response.ok) {
    const errorText = await response.text()
    console.log("[loginUser] error response:", errorText)
    throw new Error("Invalid email or password")
  }

  const result = await response.json()
  console.log("[loginUser] success response:", JSON.stringify(result))
  return result
}

export async function registerUser(data: RegisterRequest): Promise<RegisterResponse> {
  console.log("[registerUser] POST /api/auth/register to backend", BACKEND_URL)
  console.log("[registerUser] payload:", JSON.stringify(data))

  const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  console.log("[registerUser] response status:", response.status)

  if (!response.ok) {
    const errorText = await response.text()
    console.log("[registerUser] error response:", errorText)
    throw new Error("Registration failed. Please try again.")
  }

  const result = await response.json()
  console.log("[registerUser] success response:", JSON.stringify(result))
  return result
}
