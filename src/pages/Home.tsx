import {Card} from "@/components/ui/card.tsx";
import { Badge } from "@/components/ui/badge";
import { buildDateAndTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/api/http";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/auth/useAuth";
import { ListColor, type ITasklist } from "@/models/tasklist";
import type { ITask, ITaskPost, ITaskResponse } from "@/models/task";
import { toast } from "@/components/ui/use-toast";
import { Ban, ChevronDown, ChevronRight, Edit, Plus, Save, Trash2 } from "lucide-react";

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

type TaskListResponse =
  | ITask[]
  | { data: ITask[] }
  | { data: { tasks: ITask[] } }

function parseTasks(response: TaskListResponse): ITask[] {
  if (Array.isArray(response)) return response
  const data = response.data as unknown
  if (Array.isArray(data)) return data
  if (data && typeof data === "object" && Array.isArray((data as Record<string, unknown>).tasks)) {
    return (data as { tasks: ITask[] }).tasks
  }
  return []
}

function Home() {
  const { user: authUser, status } = useAuth();
  const userId = authUser?.data.user._id;

  const [taskList, setTaskList] = useState<ITasklist[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [openTasklist, setOpenTasklist] = useState<ITasklist | null>(null)

  const [tasksByTasklist, setTasksByTasklist] = useState<Record<string, ITask[]>>({})
  const [tasksLoadingByTasklist, setTasksLoadingByTasklist] = useState<Record<string, boolean>>({})
  const [tasksErrorByTasklist, setTasksErrorByTasklist] = useState<Record<string, string | null>>({})

  const [newTitle, setNewTitle] = useState("")
  const [newNote, setNewNote] = useState("")
  const [isCreating, setIsCreating] = useState(false)

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState("")
  const [editNote, setEditNote] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null)

  const colorOptions = useMemo(() => Object.entries(ListColor), []);

  const getColorKeyFromUnknown = (value: string | undefined): keyof typeof ListColor | "" => {
    if (!value) return ""
    if (value in ListColor) return value as keyof typeof ListColor
    const normalized = value.split(" ")[0] ?? value
    const found = colorOptions.find(([, v]) => {
      const token = String(v).split(" ")[0] ?? String(v)
      return token === normalized
    })
    return found ? (found[0] as keyof typeof ListColor) : ""
  }

  const getColorClass = (value: string | undefined): string => {
    const key = getColorKeyFromUnknown(value)
    return key ? ListColor[key] : ""
  }

  const withBgAlpha = (classes: string, alpha: number): string => {
    const tokens = classes.split(/\s+/).filter(Boolean)
    const bgIndex = tokens.findIndex((t) => t.startsWith("bg-"))
    if (bgIndex === -1) return classes

    const bg = tokens[bgIndex]
    if (bg.includes("/")) return classes
    tokens[bgIndex] = `${bg}/${alpha}`
    return tokens.join(" ")
  }

  const toBorderClass = (classes: string): string => {
    const tokens = classes.split(/\s+/).filter(Boolean)
    const mapped = tokens.map((token) => (token.startsWith("bg-") ? token.replace(/^bg-/, "border-") : token))
    return mapped.join(" ")
  }

  const toAccentClass = (classes: string): string => {
    const tokens = classes.split(/\s+/).filter(Boolean)
    const mapped = tokens.map((token) => (token.startsWith("bg-") ? token.replace(/^bg-/, "accent-") : token))
    return mapped.join(" ")
  }

  const getColorClassWithAlpha = (value: string | undefined, alpha?: number): string => {
    const classes = getColorClass(value)
    if (!classes) return ""
    if (typeof alpha !== "number") return classes
    return withBgAlpha(classes, alpha)
  }

  const getBorderClassWithAlpha = (value: string | undefined, alpha?: number): string => {
    const classes = getColorClassWithAlpha(value, alpha)
    return classes ? toBorderClass(classes) : ""
  }

  const getAccentClass = (value: string | undefined): string => {
    const classes = getColorClass(value)
    return classes ? toAccentClass(classes) : ""
  }

  const isDarkColor = (value: string | undefined): boolean => {
    const classes = getColorClass(value)
    return classes.includes("-dark")
  }

  useEffect(() => {
    const run = async () => {
      setError(null)

      if (status === "loading") return
      if (!userId) {
        setError("Não foi possível identificar seu usuário.")
        return
      }

      setIsLoading(true)
      try {
        const response = await apiFetch<TasklistListResponse>(`/api/tasklist/${userId}`, { method: "GET" })
        setTaskList(parseTasklists(response))
      } catch {
        setError("Não foi possível carregar suas listas.")
      } finally {
        setIsLoading(false)
      }
    }

    void run()
  }, [status, userId]);

  useEffect(() => {
    const run = async () => {
      if (!openTasklist?._id) {
        setNewTitle("")
        setNewNote("")
        cancelEdit()
        return
      }

      setNewTitle("")
      setNewNote("")
      cancelEdit()

      try {
        const tasklistId = openTasklist._id

        setTasksErrorByTasklist((prev) => ({ ...prev, [tasklistId]: null }))
        setTasksLoadingByTasklist((prev) => ({ ...prev, [tasklistId]: true }))

        const response = await apiFetch<TaskListResponse>(`/api/tasks/${tasklistId}`, { method: "GET" })
        const parsed = parseTasks(response)
        setTasksByTasklist((prev) => ({ ...prev, [tasklistId]: parsed }))
      } catch {
        if (openTasklist?._id) {
          const tasklistId = openTasklist._id
          setTasksErrorByTasklist((prev) => ({ ...prev, [tasklistId]: "Não foi possível carregar as tarefas." }))
        }
      } finally {
        if (openTasklist?._id) {
          const tasklistId = openTasklist._id
          setTasksLoadingByTasklist((prev) => ({ ...prev, [tasklistId]: false }))
        }
      }
    }

    void run()
  }, [openTasklist?._id])

  const createTask = async () => {
    if (!openTasklist?._id) return

    const trimmedTitle = newTitle.trim()
    if (!trimmedTitle) {
      toast({
        variant: "warning",
        title: "Título obrigatório",
        description: "Informe um título para criar a tarefa.",
      })
      return
    }

    const body: ITaskPost = {
      title: trimmedTitle,
      note: newNote.trim() ? newNote.trim() : undefined,
      done: false,
      tasklistId: openTasklist._id,
    }

    setIsCreating(true)
    try {
      const created = await apiFetch<ITaskResponse>(`/api/tasks`, {
        method: "POST",
        body,
      })
      setTasksByTasklist((prev) => {
        const existing = prev[openTasklist._id] ?? []
        return { ...prev, [openTasklist._id]: [...existing, created.data] }
      })
      setNewTitle("")
      setNewNote("")
      toast({
        variant: "success",
        title: "Tarefa criada",
        description: "A tarefa foi criada com sucesso.",
      })
    } catch {
      toast({
        variant: "error",
        title: "Erro ao criar",
        description: "Não foi possível criar a tarefa. Tente novamente.",
      })
    } finally {
      setIsCreating(false)
    }
  }

  const startEdit = (task: ITask) => {
    setEditingTaskId(task._id)
    setEditTitle(task.title)
    setEditNote(task.note ?? "")
  }

  const cancelEdit = () => {
    setEditingTaskId(null)
    setEditTitle("")
    setEditNote("")
  }

  const patchTask = async (taskId: string, patch: { title?: string; note?: string; done?: boolean }) => {
    if (!openTasklist?._id) return
    setIsUpdating(true)
    try {
      await apiFetch<void>(`/api/tasks/${encodeURIComponent(taskId)}`, {
        method: "PATCH",
        body: patch,
      })

      setTasksByTasklist((prev) => {
        const list = prev[openTasklist._id] ?? []
        return {
          ...prev,
          [openTasklist._id]: list.map((t) =>
            t._id === taskId ? { ...t, ...patch, note: patch.note === undefined ? t.note : patch.note } : t
          ),
        }
      })
    } catch {
      toast({
        variant: "error",
        title: "Erro ao atualizar",
        description: "Não foi possível atualizar a tarefa.",
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const saveEdit = async () => {
    if (!editingTaskId) return

    const trimmedTitle = editTitle.trim()
    if (!trimmedTitle) {
      toast({
        variant: "warning",
        title: "Título obrigatório",
        description: "O título não pode ficar vazio.",
      })
      return
    }

    const nextNote = editNote.trim() ? editNote.trim() : ""
    await patchTask(editingTaskId, {
      title: trimmedTitle,
      note: nextNote,
    })
    cancelEdit()
  }

  const deleteTask = async (taskId: string) => {
    if (!openTasklist?._id) return
    setIsDeletingId(taskId)
    try {
      await apiFetch<void>(`/api/tasks/${encodeURIComponent(taskId)}`, {
        method: "DELETE",
      })
      setTasksByTasklist((prev) => {
        const list = prev[openTasklist._id] ?? []
        return { ...prev, [openTasklist._id]: list.filter((t) => t._id !== taskId) }
      })
      toast({
        variant: "success",
        title: "Tarefa excluída",
        description: "A tarefa foi excluída com sucesso.",
      })
    } catch {
      toast({
        variant: "error",
        title: "Erro ao excluir",
        description: "Não foi possível excluir a tarefa.",
      })
    } finally {
      setIsDeletingId(null)
    }
  }

  return (
    <>
      <div className={'min-h-screen p-6'}>
        <div className={'mx-auto w-full max-w-3xl space-y-4'}>
          {error && <p className={'w-full text-center text-racing-red-500'}>{error}</p>}

          {isLoading && <p className={'w-full text-center text-gray-500'}>Carregando...</p>}

          {!isLoading && !error && taskList.length > 0 && taskList.map(taskList => {
            const isOpen = openTasklist?._id === taskList._id
            const colorClass = getColorClassWithAlpha(taskList.color, 50);
            const borderClass = getBorderClassWithAlpha(taskList.color);
            const textClass = isDarkColor(taskList.color) ? "text-white" : "";
            const accentClass = getAccentClass(taskList.color)

            const listTasks = tasksByTasklist[taskList._id] ?? []
            const count = typeof taskList.tasksCount === "number" ? taskList.tasksCount : listTasks.length
            const countText = `${count} ${count > 1 ? "tarefas" : "tarefa"}`
            const isTasksLoading = tasksLoadingByTasklist[taskList._id] ?? false
            const tasksError = tasksErrorByTasklist[taskList._id] ?? null

            return (
              <div key={taskList._id} className="flex flex-col gap-2">
                <Card
                  className={
                    'rounded-2xl border p-4 shadow-sm transition-colors ' +
                    (colorClass.length > 0 ? colorClass : 'bg-amber-100/50') +
                    ' ' + (borderClass.length > 0 ? borderClass : 'border-amber-100/50') +
                    ' ' + textClass
                  }
                >
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-4 text-left"
                    onClick={() => setOpenTasklist(isOpen ? null : taskList)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white/70">
                        {isOpen ? <ChevronDown className="h-5 w-5 text-amber-700" /> : <ChevronRight className="h-5 w-5 text-amber-700" />}
                      </div>
                      <div className="flex flex-col">
                        <p className="text-lg font-semibold text-amber-950">{taskList.name}</p>
                        {taskList.description ? <p className="text-sm text-amber-900/70">{taskList.description}</p> : null}
                      </div>
                    </div>

                    <span className="text-sm font-medium text-amber-900/70">{countText}</span>
                  </button>

                  {isOpen ? (
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Badge variant="outline" className={"sm:w-fit w-full rounded bg-white/60 " + textClass}>
                          Cê criou em: {buildDateAndTime(taskList.createdAt)}
                        </Badge>
                        <Badge variant="outline" className={"sm:w-fit w-full rounded bg-white/60 " + textClass}>
                          Cê mexeu em: {buildDateAndTime(taskList.updatedAt)}
                        </Badge>
                      </div>
                      <div className="flex flex-col gap-2 rounded-xl bg-white/60 p-3">
                        <div className="flex items-center gap-2">
                          <input
                            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
                            value={newTitle}
                            placeholder="Nova tarefa"
                            onChange={(e) => setNewTitle(e.target.value)}
                            disabled={isCreating}
                          />
                          <Button
                            className="bg-coffee-success text-white cursor-pointer hover:bg-green-600 hover:translate-y-1 transition-all"
                            onClick={createTask}
                            disabled={isCreating}
                            title="Adicionar"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <input
                          className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
                          value={newNote}
                          placeholder="Nota (opcional)"
                          onChange={(e) => setNewNote(e.target.value)}
                          disabled={isCreating}
                        />
                      </div>

                      {tasksError ? <p className="text-sm text-racing-red-500">{tasksError}</p> : null}
                      {isTasksLoading ? <p className="text-sm text-gray-600">Carregando tarefas...</p> : null}

                      {!isTasksLoading && !tasksError ? (
                        <div className="flex flex-col gap-2">
                          {listTasks.length === 0 ? (
                            <p className="text-sm text-gray-600">Essa lista ainda não tem tarefas.</p>
                          ) : (
                            listTasks.map((t) => (
                              <div
                                key={t._id}
                                className={
                                  "flex items-center justify-between gap-3 p-3 bg-primary/5 rounded-xl border-l-4 " +
                                  (borderClass ? borderClass : "border-primary")
                                }
                              >
                                <div className="flex items-center gap-3">
                                  <input
                                    type="checkbox"
                                    className={"h-4 w-4 cursor-pointer " + accentClass}
                                    checked={t.done}
                                    onChange={(e) => void patchTask(t._id, { done: e.target.checked })}
                                    disabled={isUpdating || isDeletingId === t._id}
                                  />

                                  {editingTaskId === t._id ? (
                                    <div className="flex flex-col gap-2">
                                      <div className="flex flex-col gap-2 sm:flex-row">
                                        <input
                                          className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
                                          value={editTitle}
                                          placeholder="Título"
                                          onChange={(e) => setEditTitle(e.target.value)}
                                          disabled={isUpdating}
                                        />
                                        <input
                                          className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
                                          value={editNote}
                                          placeholder="Nota (opcional)"
                                          onChange={(e) => setEditNote(e.target.value)}
                                          disabled={isUpdating}
                                        />
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Button
                                          className="bg-coffee-success text-white cursor-pointer hover:bg-green-600 hover:translate-y-1 transition-all"
                                          onClick={() => void saveEdit()}
                                          disabled={isUpdating}
                                          title="Salvar"
                                        >
                                          <Save className="h-4 w-4" />
                                        </Button>
                                        <Button
                                          variant="outline"
                                          className="cursor-pointer text-racing-red-600 hover:bg-racing-red-50 hover:translate-y-1 transition-all"
                                          onClick={cancelEdit}
                                          disabled={isUpdating}
                                          title="Cancelar"
                                        >
                                          <Ban className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex flex-col">
                                      <p className={(t.done ? "line-through opacity-70 " : "") + "font-medium"}>{t.title}</p>
                                      {t.note ? <p className="text-sm opacity-70">{t.note}</p> : null}
                                    </div>
                                  )}
                                </div>

                                {editingTaskId !== t._id ? (
                                  <div className="flex items-center gap-2">
                                    <Button
                                      variant="outline"
                                      className="cursor-pointer bg-white/70 hover:bg-white hover:translate-y-1 transition-all"
                                      onClick={() => startEdit(t)}
                                      disabled={isDeletingId === t._id}
                                      title="Editar"
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      className="cursor-pointer border-racing-red-200 bg-white/70 text-racing-red-600 hover:bg-racing-red-50 hover:translate-y-1 transition-all"
                                      onClick={() => void deleteTask(t._id)}
                                      disabled={isDeletingId === t._id}
                                      title="Excluir"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                ) : null}
                              </div>
                            ))
                          )}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </Card>
              </div>
            );
          })}

        {!isLoading && !error && taskList.length === 0 && (
          <>
            <img src="/assets/empty.svg" alt="Empty" className="w-72 h-72 mx-auto" />
            <p className={'w-full text-center text-gray-500'}>Tem nada cadastrado por aqui</p>
          </>
        )}
        </div>
      </div>
    </>
  );
}

export default Home;