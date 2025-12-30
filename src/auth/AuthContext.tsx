import { createContext } from "react"

import type { dataUser } from "@/auth/authApi"

export type AuthStatus = "loading" | "authenticated" | "unauthenticated"

export type AuthContextValue = {
  status: AuthStatus
  authenticated: boolean
  user: dataUser | null
  login: (params: { email: string; password: string }) => Promise<void>
  logout: () => Promise<void>
  refreshMe: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)