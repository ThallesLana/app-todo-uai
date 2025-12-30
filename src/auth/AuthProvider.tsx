import { useCallback, useEffect, useMemo, useState } from "react"

import { AuthContext, type AuthContextValue, type AuthStatus } from "@/auth/AuthContext"
import type { dataUser } from "@/auth/authApi"
import { getMe, loginWithEmailAndPassword, logoutRequest } from "@/auth/authApi"

type AuthProviderProps = {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [status, setStatus] = useState<AuthStatus>("loading")
  const [user, setUser] = useState<dataUser | null>(null)

  const refreshMe = useCallback(async () => {
    try {
      const me = await getMe()
      setUser(me)
      setStatus("authenticated")
    } catch {
      setUser(null)
      setStatus("unauthenticated")
    }
  }, [])

  useEffect(() => {
    void refreshMe()
  }, [refreshMe])

  const login = useCallback(
    async (params: { email: string; password: string }) => {
      await loginWithEmailAndPassword(params)
      await refreshMe()
    },
    [refreshMe]
  )

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } finally {
      setUser(null)
      setStatus("unauthenticated")
    }
  }, [])

  const value = useMemo<AuthContextValue>(() => {
    return {
      status,
      authenticated: status === "authenticated",
      user,
      login,
      logout,
      refreshMe,
    }
  }, [login, logout, refreshMe, status, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
