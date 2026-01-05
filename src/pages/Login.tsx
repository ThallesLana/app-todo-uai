import { useState } from "react"
import { useLocation, useNavigate } from "react-router"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getGoogleLoginUrl } from "@/auth/authApi"
import { useAuth } from "@/auth/useAuth"
import { toast } from "@/components/ui/use-toast"

const AUTH_REDIRECT_KEY = "todo-uai:auth:redirect"

type LocationState = {
  from?: {
    pathname?: string
  }
}

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const state = location.state as LocationState | null
  const redirectTo = state?.from?.pathname ?? "/"

  const startGoogleLogin = () => {
    sessionStorage.setItem(AUTH_REDIRECT_KEY, redirectTo)
    window.location.href = getGoogleLoginUrl()
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      await login({ email, password })
      toast({
        variant: "success",
        title: "Login realizado",
        description: "Você entrou com sucesso.",
      })
      navigate(redirectTo, { replace: true })
    } catch {
      setError("Não foi possível autenticar. Verifique suas credenciais.")
      toast({
        variant: "error",
        title: "Erro no login",
        description: "Não foi possível autenticar. Verifique suas credenciais.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-coffee-surface">
      <Card className="w-full max-w-md">
        <CardHeader>
          <img src="/assets/todo_uai.svg" alt="Todo UAI" className="h-16 mx-auto block" />
          <CardTitle>Entrar</CardTitle>
          <CardDescription>Acesse sua conta para gerenciar seus trem pra fazer.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={onSubmit}>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                className="h-9 rounded-md border bg-background px-3 text-sm"
                type="email"
                autoComplete="email"
                placeholder="seuemail@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" htmlFor="password">
                Senha
              </label>
              <input
                id="password"
                className="h-9 rounded-md border bg-background px-3 text-sm"
                type="password"
                autoComplete="current-password"
                placeholder="sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && <p className="text-sm text-racing-red-500">{error}</p>}

            <div className="text-sm font-medium">
              Cê ainda não tem uma conta com nois? <br></br>
              <span onClick={() => navigate("/register")} className="cursor-pointer text-racing-red-500 hover:underline">Crie uma conta ai meu fih!</span>
            </div>
            <Button type="submit" variant="default" className="bg-coffee-success text-white hover:bg-coffee-success/80 cursor-pointer" disabled={isSubmitting}>
              {isSubmitting ? "Entrando..." : "Entrar"}
            </Button>

            <Button type="button" className="hover:bg-racing-red-400 hover:text-white cursor-pointer" variant="outline" onClick={startGoogleLogin}>
              Entrar com Google
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default Login
