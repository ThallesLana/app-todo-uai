import { apiFetch } from "@/api/http"

export type dataUser = {
  data: {
    user: {
      createdAt: string
      email: string
      lastLogin: string
      name: string
      role: string
      _id: string
      picture?: string
    }
  }
  statusCode: number
  success: boolean
}

type LoginRequest = {
  email: string
  password: string
}

type RegisterRequest = {
  name: string
  email: string
  password: string
}

export async function loginWithEmailAndPassword(body: LoginRequest): Promise<void> {
  await apiFetch<void>("/api/auth/login", {
    method: "POST",
    body,
  })
}

export async function registerWithEmailAndPassword(body: RegisterRequest): Promise<void> {
  await apiFetch<void>("/api/auth/register", {
    method: "POST",
    body,
  })
}

export async function logoutRequest(): Promise<void> {
  await apiFetch<void>("/api/auth/logout", {
    method: "POST",
  })
}

export async function getMe(): Promise<dataUser> {
  return apiFetch<dataUser>("/api/auth/me", {
    method: "GET",
  })
}

export function getGoogleLoginUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:2444"
  return `${apiUrl}/api/auth/google`
}
