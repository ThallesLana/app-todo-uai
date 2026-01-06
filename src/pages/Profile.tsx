import { useEffect, useMemo, useState } from "react"

import { apiFetch } from "@/api/http"
import { useAuth } from "@/auth/useAuth"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { buildDateAndTime } from "@/lib/utils"
import type { IResponse, IUserModel } from "@/models/user"
import { toast } from "@/components/ui/use-toast"
import { Save } from "lucide-react"

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase()
}

function Profile() {
  const { user: authUser, status } = useAuth()

  const userId = authUser?.data.user._id

  const [user, setUser] = useState<IUserModel | null>(null)
  const [name, setName] = useState("")

  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const initials = useMemo(() => getInitials(user?.name ?? authUser?.data.user.name ?? ""), [authUser, user])

  useEffect(() => {
    const run = async () => {
      setError(null)
      setSuccessMessage(null)

      if (status === "loading") return
      if (!userId) {
        setError("Não foi possível identificar seu usuário.")
        return
      }

      setIsLoading(true)
      try {
        const response = await apiFetch<IResponse>(`/api/users/${userId}`, {
          method: "GET",
        })

        setUser(response.data)
        setName(response.data.name)
      } catch {
        setError("Não foi possível carregar seus dados.")
      } finally {
        setIsLoading(false)
      }
    }

    void run()
  }, [status, userId])

  const onSaveName = async () => {
    setError(null)
    setSuccessMessage(null)

    if (!userId) {
      setError("Não foi possível identificar seu usuário.")
      toast({
        variant: "error",
        title: "Erro",
        description: "Não foi possível identificar seu usuário.",
      })
      return
    }

    const trimmedName = name.trim()
    if (!trimmedName) {
      setError("O nome não pode ficar vazio.")
      toast({
        variant: "error",
        title: "Nome inválido",
        description: "O nome não pode ficar vazio.",
      })
      return
    }

    setIsSaving(true)
    try {
      await apiFetch<void>(`/api/users/${userId}`, {
        method: "PATCH",
        body: {
          name: trimmedName,
        },
      })

      setUser((prev) => (prev ? { ...prev, name: trimmedName } : prev))
      setSuccessMessage("Nome atualizado com sucesso.")
      toast({
        variant: "success",
        title: "Perfil atualizado",
        description: "Seu nome foi atualizado com sucesso.",
      })
    } catch {
      setError("Não foi possível salvar seu nome.")
      toast({
        variant: "error",
        title: "Erro ao salvar",
        description: "Não foi possível salvar seu nome. Tente novamente.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen flex items-start justify-center p-4 bg-card/50">
      <Card className="w-full max-w-2xl border-primary bg-coffee-surface">
        <CardHeader className="gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="size-14">
              <AvatarImage src={user?.picture} alt={user?.name ?? "Usuário"} />
              <AvatarFallback className="font-semibold">{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <CardTitle className="text-2xl">Seu perfil</CardTitle>
              <CardDescription>Visualize seus dados e edite apenas o nome.</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {error && <p className="text-sm text-racing-red-500 mb-4">{error}</p>}
          {successMessage && <p className="text-sm text-coffee-success mb-4">{successMessage}</p>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" htmlFor="name">
                Nome
              </label>
              <input
                id="name"
                className="h-9 rounded-md border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading || isSaving}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                className="h-9 rounded-md border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                value={user?.email ?? ""}
                disabled
                readOnly
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" htmlFor="createdAt">
                Conta criada em
              </label>
              <input
                id="createdAt"
                className="h-9 rounded-md border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                value={user?.createdAt ? buildDateAndTime(user.createdAt) : ""}
                disabled
                readOnly
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" htmlFor="lastLogin">
                Último login
              </label>
              <input
                id="lastLogin"
                className="h-9 rounded-md border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                value={user?.lastLogin ? buildDateAndTime(user.lastLogin) : ""}
                disabled
                readOnly
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end">
            <Button
              type="button"
              className="bg-coffee-success text-white hover:bg-coffee-success/80 cursor-pointer hover:translate-y-1 transition-all"
              onClick={onSaveName}
              disabled={isLoading || isSaving}
            >
              {isSaving ? "Salvando..." : <Save />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Profile