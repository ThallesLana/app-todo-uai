import type { ReactNode } from "react"
import { Navigate } from "react-router"

import { useAuth } from "@/auth/useAuth"

type PublicOnlyRouteProps = {
  children: ReactNode
}

export function PublicOnlyRoute({ children }: PublicOnlyRouteProps) {
  const { status } = useAuth()

  if (status === "loading") {
    return null
  }

  if (status === "authenticated") {
    return <Navigate to="/" replace />
  }

  return children
}
