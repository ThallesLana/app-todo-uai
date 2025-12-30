import { useEffect } from "react"
import { useNavigate } from "react-router"

import { useAuth } from "@/auth/useAuth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const AUTH_REDIRECT_KEY = "todo-uai:auth:redirect"

function AuthCallback() {
  const navigate = useNavigate()
  const { refreshMe } = useAuth()

  useEffect(() => {
    const run = async () => {
      const redirectTo = sessionStorage.getItem(AUTH_REDIRECT_KEY) || "/"
      sessionStorage.removeItem(AUTH_REDIRECT_KEY)

      try {
        await refreshMe()
        navigate(redirectTo, { replace: true })
      } catch {
        navigate("/login", { replace: true })
      }
    }

    void run()
  }, [navigate, refreshMe])

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-coffee-surface">
      <Card className="w-full max-w-md">
        <CardHeader>
          <img src="/assets/todo_uai.svg" alt="Todo UAI" className="h-16 mx-auto block" />
          <CardTitle>Entrando...</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm">Só um instantim, uai.</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default AuthCallback
