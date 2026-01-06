import { useCallback, useEffect, useMemo, useState } from "react"

import { apiFetch } from "@/api/http"
import { useAuth } from "@/auth/useAuth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { buildDateAndTime } from "@/lib/utils"
import { ListColor, type ITasklist, type ITasklistCreate, type ITasklistUpdate } from "@/models/tasklist"
import { toast } from "@/components/ui/use-toast"
import { Ban, Edit, Plus, Save, Trash2 } from "lucide-react"

type TasklistListResponse =
  | ITasklist[]
  | { data: ITasklist[] }
  | { data: { tasklists: ITasklist[] } }

function parseTasklists(response: TasklistListResponse): ITasklist[] {
  if (Array.isArray(response)) return response
  const data = response.data as unknown
  if (Array.isArray(data)) return data
  if (data && typeof data === "object" && Array.isArray((data as Record<string, unknown>).tasklists)) {
    return (data as { tasklists: ITasklist[] }).tasklists
  }
  return []
}

function Tasklist() {
  const { user: authUser, status } = useAuth()
  const userId = authUser?.data.user._id

  const [tasklists, setTasklists] = useState<ITasklist[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [pageError, setPageError] = useState<string | null>(null)

  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{ name?: string }>({})

  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const [editing, setEditing] = useState<ITasklist | null>(null)
  const [deleting, setDeleting] = useState<ITasklist | null>(null)

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [color, setColor] = useState<string>("")

  const colorOptions = useMemo(
    () =>
      Object.entries(ListColor) as Array<[
        keyof typeof ListColor,
        (typeof ListColor)[keyof typeof ListColor],
      ]>,
    []
  )

  const colorLabels = useMemo(
    () =>
      ({
        blue_light: "Azul Claro",
        green_light: "Verde Claro",
        red_light: "Vermelho Claro",
        yellow: "Amarelo",
        orange: "Laranja",
        blue_dark: "Azul Escuro",
        green_dark: "Verde Escuro",
        red_dark: "Vermelho Escuro",
        gray: "Cinza",
        purple: "Roxo",
      }) satisfies Record<keyof typeof ListColor, string>,
    []
  )

  const getColorKeyFromUnknown = useCallback(
    (value: string | undefined): keyof typeof ListColor | "" => {
      if (!value) return ""
      if (value in ListColor) return value as keyof typeof ListColor
      const normalized = value.split(" ")[0] ?? value
      const found = colorOptions.find(([, v]) => {
        const token = String(v).split(" ")[0] ?? String(v)
        return token === normalized
      })
      return found ? found[0] : ""
    },
    [colorOptions]
  )

  const getColorClass = useCallback(
    (value: string | undefined): string => {
      const key = getColorKeyFromUnknown(value)
      return key ? ListColor[key] : ""
    },
    [getColorKeyFromUnknown]
  )

  const withBgAlpha = useCallback((classes: string, alpha: number): string => {
    const tokens = classes.split(/\s+/).filter(Boolean)
    const bgIndex = tokens.findIndex((t) => t.startsWith("bg-"))
    if (bgIndex === -1) return classes

    const bg = tokens[bgIndex]
    if (bg.includes("/")) return classes
    tokens[bgIndex] = `${bg}/${alpha}`
    return tokens.join(" ")
  }, [])

  const getColorClassWithAlpha = useCallback(
    (value: string | undefined, alpha?: number): string => {
      const classes = getColorClass(value)
      if (!classes) return ""
      if (typeof alpha !== "number") return classes
      return withBgAlpha(classes, alpha)
    },
    [getColorClass, withBgAlpha]
  )

  const clearFormFeedback = useCallback(() => {
    setFormError(null)
    setFieldErrors({})
  }, [])

  const resetForm = useCallback(() => {
    setName("")
    setDescription("")
    setColor("")
  }, [])

  const fetchTasklists = useCallback(async () => {
    setPageError(null)

    if (status === "loading") return
    if (!userId) {
      setPageError("Não foi possível identificar seu usuário.")
      return
    }

    setIsLoading(true)
    try {
      const response = await apiFetch<TasklistListResponse>(`/api/tasklist/${userId}`, { method: "GET" })
      setTasklists(parseTasklists(response))
    } catch {
      setPageError("Não foi possível carregar suas listas.")
    } finally {
      setIsLoading(false)
    }
  }, [status, userId])

  useEffect(() => {
    void fetchTasklists()
  }, [fetchTasklists])

  const openCreate = () => {
    resetForm()
    clearFormFeedback()
    setEditing(null)
    setCreateOpen(true)
  }

  const openEdit = (item: ITasklist) => {
    clearFormFeedback()
    setEditing(item)
    setName(item.name)
    setDescription(item.description ?? "")
    setColor(getColorKeyFromUnknown(item.color ?? ""))
    setEditOpen(true)
  }

  const onCreate = async () => {
    clearFormFeedback()
    if (!userId) {
      setFormError("Não foi possível identificar seu usuário.")
      toast({
        variant: "error",
        title: "Erro",
        description: "Não foi possível identificar seu usuário.",
      })
      return
    }

    const trimmedName = name.trim()
    if (!trimmedName) {
      setFieldErrors({ name: "O nome é obrigatório." })
      toast({
        variant: "warning",
        title: "Nome obrigatório",
        description: "Informe um nome para criar a lista.",
      })
      return
    }

    const body: ITasklistCreate = {
      name: trimmedName,
      description: description.trim() ? description.trim() : undefined,
      color: color.trim() ? color.trim() : undefined,
      userId,
    }

    setIsSubmitting(true)
    try {
      await apiFetch<void>("/api/tasklist", {
        method: "POST",
        body,
      })
      setCreateOpen(false)
      await fetchTasklists()
      toast({
        variant: "success",
        title: "Lista criada",
        description: "A tasklist foi criada com sucesso.",
      })
    } catch {
      setFormError("Não foi possível criar a lista.")
      toast({
        variant: "error",
        title: "Erro ao criar",
        description: "Não foi possível criar a tasklist. Tente novamente.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const onUpdate = async () => {
    clearFormFeedback()
    if (!editing) return

    const trimmedName = name.trim()
    if (!trimmedName) {
      setFieldErrors({ name: "O nome é obrigatório." })
      toast({
        variant: "warning",
        title: "Nome obrigatório",
        description: "Informe um nome para salvar a lista.",
      })
      return
    }

    const body: ITasklistUpdate = {
      name: trimmedName,
      description: description.trim() ? description.trim() : undefined,
      color: color.trim() ? color.trim() : undefined,
    }

    setIsSubmitting(true)
    try {
      await apiFetch<void>(`/api/tasklist/${editing._id}`, {
        method: "PATCH",
        body,
      })
      setEditOpen(false)
      setEditing(null)
      await fetchTasklists()
      toast({
        variant: "success",
        title: "Lista atualizada",
        description: "A tasklist foi atualizada com sucesso.",
      })
    } catch {
      setFormError("Não foi possível atualizar a lista.")
      toast({
        variant: "error",
        title: "Erro ao atualizar",
        description: "Não foi possível atualizar a tasklist. Tente novamente.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const openDelete = (item: ITasklist) => {
    setPageError(null)
    setDeleting(item)
    setDeleteOpen(true)
  }

  const confirmDelete = async () => {
    if (!deleting) return

    setPageError(null)
    setIsDeleting(true)
    try {
      await apiFetch<void>(`/api/tasklist/${deleting._id}`, { method: "DELETE" })
      setTasklists((prev) => prev.filter((t) => t._id !== deleting._id))
      setDeleteOpen(false)
      setDeleting(null)
      toast({
        variant: "success",
        title: "Lista excluída",
        description: "A tasklist foi excluída com sucesso.",
      })
    } catch {
      setPageError("Não foi possível excluir a lista.")
      toast({
        variant: "error",
        title: "Erro ao excluir",
        description: "Não foi possível excluir a tasklist. Tente novamente.",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const inputClass = "h-9 rounded-md border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
  const invalidClass = "border-racing-red-500 focus-visible:outline-racing-red-500"

  const validateNameOnBlur = () => {
    if (!fieldErrors.name) return
    if (name.trim().length > 0) {
      setFieldErrors((prev) => ({ ...prev, name: undefined }))
    }
  }

  return (
    <div className="min-h-screen p-4 bg-card/50">
      <Card className="max-w-6xl mx-auto bg-coffee-surface">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle className="text-2xl">Tasklists</CardTitle>

          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button
                type="button"
                className="bg-coffee-success text-white hover:bg-coffee-success/80 cursor-pointer"
                onClick={openCreate}
                title="Criar lista"
              >
                <Plus />
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white border-gray-200">
              <DialogHeader>
                <DialogTitle>Criar tasklist</DialogTitle>
                <DialogDescription>Preencha os dados da lista.</DialogDescription>
              </DialogHeader>

              {formError && <p className="text-sm text-racing-red-500">{formError}</p>}

              <div className="grid grid-cols-1 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium" htmlFor="create-name">
                    Nome
                  </label>
                  <input
                    id="create-name"
                    className={inputClass + (fieldErrors.name ? " " + invalidClass : "")}
                    value={name}
                    placeholder="nome da lista"
                    onChange={(e) => setName(e.target.value)}
                    onBlur={validateNameOnBlur}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(fieldErrors.name)}
                  />
                  {fieldErrors.name && <p className="text-xs text-racing-red-500">{fieldErrors.name}</p>}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium" htmlFor="create-description">
                    Descrição
                  </label>
                  <input
                    id="create-description"
                    className={inputClass}
                    value={description}
                    placeholder="descrição da lista"
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium" htmlFor="create-color">
                    Cor
                  </label>
                  <div className="flex items-center gap-2">
                    <div
                      className={
                        "size-4 rounded-sm border " +
                        (color.length > 0 ? getColorClassWithAlpha(color, 50) : "bg-amber-100/50 border-amber-100/50")
                      }
                      aria-label="Preview da cor"
                      title="Preview da cor"
                    />
                    <select
                      id="create-color"
                      className={inputClass + " flex-1"}
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      disabled={isSubmitting}
                    >
                      <option value="">Padrão</option>
                      {colorOptions.map(([key]) => (
                        <option key={key} value={key}>
                          {colorLabels[key]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setCreateOpen(false)
                    clearFormFeedback()
                  }}
                  disabled={isSubmitting}
                  title="Cancelar"
                  className="text-racing-red-600 hover:bg-racing-red-50 hover:translate-y-1 transition-all cursor-pointer"
                >
                  <Ban />
                </Button>
                <Button
                  type="button"
                  className="bg-coffee-success text-white hover:bg-coffee-success/80 cursor-pointer hover:translate-y-1 transition-all"
                  onClick={onCreate}
                  disabled={isSubmitting}
                  title="Salvar"
                >
                  {isSubmitting ? "Salvando..." : <Save />}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent>
          {pageError && <p className="text-sm text-racing-red-500 mb-4">{pageError}</p>}

          {isLoading && <p className="text-sm text-gray-600">Carregando...</p>}

          {!isLoading && tasklists.length === 0 && (
            <div className="py-8">
              <p className="text-sm text-gray-600 text-center">Nenhuma tasklist cadastrada.</p>
            </div>
          )}

          {!isLoading && tasklists.length > 0 && (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2">Cor</th>
                    <th className="text-left py-3 px-2">Nome</th>
                    <th className="text-left py-3 px-2">Descrição</th>
                    <th className="text-left py-3 px-2">Criada em</th>
                    <th className="text-left py-3 px-2">Atualizada em</th>
                    <th className="text-right py-3 px-2">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {tasklists.map((t) => (
                    <tr key={t._id} className={"border-b last:border-b-0"}>
                      <td className="py-3 px-2">
                        <div
                          className={
                            "size-4 rounded-sm border " +
                            (t.color ? getColorClassWithAlpha(t.color, 50) : "bg-amber-100/50")
                          }
                        >
                        </div>
                      </td>
                      <td className="py-3 px-2 font-medium">{t.name}</td>
                      <td className="py-3 px-2 text-gray-700">{t.description ?? "-"}</td>
                      <td className="py-3 px-2">{buildDateAndTime(t.createdAt)}</td>
                      <td className="py-3 px-2">{buildDateAndTime(t.updatedAt)}</td>
                      <td className="py-3 px-2">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            className="cursor-pointer hover:translate-y-1 transition-all"
                            onClick={() => openEdit(t)}
                            title="Editar lista"
                          >
                            <Edit />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            className="text-racing-red-500 cursor-pointer hover:translate-y-1 transition-all"
                            onClick={() => openDelete(t)}
                            title="Excluir lista"
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogContent className="bg-white border-gray-200">
              <DialogHeader>
                <DialogTitle>Editar tasklist</DialogTitle>
                <DialogDescription>Altere os dados e salve.</DialogDescription>
              </DialogHeader>

              {formError && <p className="text-sm text-racing-red-500">{formError}</p>}

              <div className="grid grid-cols-1 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium" htmlFor="edit-name">
                    Nome
                  </label>
                  <input
                    id="edit-name"
                    className={inputClass + (fieldErrors.name ? " " + invalidClass : "")}
                    value={name}
                    placeholder="nome da lista"
                    onChange={(e) => setName(e.target.value)}
                    onBlur={validateNameOnBlur}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(fieldErrors.name)}
                  />
                  {fieldErrors.name && <p className="text-xs text-racing-red-500">{fieldErrors.name}</p>}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium" htmlFor="edit-description">
                    Descrição
                  </label>
                  <input
                    id="edit-description"
                    className={inputClass}
                    value={description}
                    placeholder="descrição da lista"
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium" htmlFor="edit-color">
                    Cor
                  </label>
                  <div className="flex items-center gap-2">
                    <span
                      className={
                        "size-3 rounded-sm border " +
                        (color.length > 0 ? getColorClassWithAlpha(color, 50) : "bg-amber-100/50 border-amber-100/50")
                      }
                    />
                    <select
                      id="edit-color"
                      className={inputClass + " flex-1"}
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      disabled={isSubmitting}
                    >
                      <option value="">Padrão</option>
                      {colorOptions.map(([key]) => (
                        <option key={key} value={key}>
                          {colorLabels[key]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditOpen(false)
                    setEditing(null)
                    clearFormFeedback()
                  }}
                  disabled={isSubmitting}
                  className="text-racing-red-600 hover:bg-racing-red-50 hover:translate-y-1 transition-all cursor-pointer"
                  title="Cancelar"
                >
                  <Ban />
                </Button>
                <Button
                  type="button"
                  className="bg-coffee-success text-white hover:bg-coffee-success/80 cursor-pointer hover:translate-y-1 transition-all"
                  onClick={onUpdate}
                  disabled={isSubmitting}
                  title="Salvar"
                >
                  {isSubmitting ? "Salvando..." : <Save />}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog
            open={deleteOpen}
            onOpenChange={(open) => {
              setDeleteOpen(open)
              if (!open) setDeleting(null)
            }}
          >
            <DialogContent className="bg-white border-gray-200">
              <DialogHeader>
                <DialogTitle>Excluir tasklist</DialogTitle>
                <DialogDescription>
                  Tem certeza que deseja excluir a lista "{deleting?.name}"?
                  <br />
                  <small className="text-xs text-gray-500">(Essa ação não pode ser desfeita e todas as tarefas serão perdidas)</small>
                </DialogDescription>
              </DialogHeader>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDeleteOpen(false)
                    setDeleting(null)
                  }}
                  disabled={isDeleting}
                  className="text-racing-red-600 hover:bg-racing-red-50 hover:translate-y-1 transition-all cursor-pointer"
                  title="Cancelar"
                >
                  <Ban />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="text-coffee-success cursor-pointer hover:translate-y-1 transition-all"
                  onClick={() => void confirmDelete()}
                  disabled={isDeleting || !deleting}
                  title="Excluir"
                >
                  {isDeleting ? "Excluindo..." : <Trash2 />}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  )
}

export default Tasklist