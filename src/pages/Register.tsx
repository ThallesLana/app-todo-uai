import { useState } from "react"
import { useNavigate } from "react-router"

import { useAuth } from "@/auth/useAuth"
import { registerWithEmailAndPassword } from "@/auth/authApi"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "@/components/ui/use-toast"

type RegisterForm = {
  name: string
  email: string
  password: string
}

function Register() {
  const navigate = useNavigate()
  const { refreshMe } = useAuth()

  const [form, setForm] = useState<RegisterForm>({ name: "", email: "", password: "" })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      await registerWithEmailAndPassword(form)
      await refreshMe()
      toast({
        variant: "success",
        title: "Conta criada",
        description: "Sua conta foi criada com sucesso.",
      })
      navigate("/", { replace: true })
    } catch {
      setError("Não foi possível criar sua conta. Verifique os dados e tente novamente.")
      toast({
        variant: "error",
        title: "Erro ao criar conta",
        description: "Não foi possível criar sua conta. Verifique os dados e tente novamente.",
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
          <CardTitle>Criar conta</CardTitle>
          <CardDescription>Crie sua conta pra organizar seus trem com mais facilidade.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={onSubmit}>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" htmlFor="name">
                Nome
              </label>
              <input
                id="name"
                className="h-9 rounded-md border bg-background px-3 text-sm"
                type="text"
                autoComplete="name"
                value={form.name}
                placeholder="seu nome"
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                minLength={3}
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                className="h-9 rounded-md border bg-background px-3 text-sm"
                type="email"
                autoComplete="email"
                value={form.email}
                placeholder="seuemail@email.com"
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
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
                autoComplete="new-password"
                value={form.password}
                placeholder="sua senha"
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                minLength={6}
                required
              />
            </div>

            {error && <p className="text-sm text-racing-red-500">{error}</p>}

            <Button
              type="submit"
              variant="default"
              className="bg-coffee-success text-white hover:bg-coffee-success/80 cursor-pointer"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Criando..." : "Criar conta"}
            </Button>

            <Button
              type="button"
              className="hover:bg-racing-red-400 hover:text-white cursor-pointer"
              variant="outline"
              onClick={() => navigate("/login")}
            >
              Já tenho conta
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default Register
