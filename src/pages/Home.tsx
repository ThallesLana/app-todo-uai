import {Card} from "@/components/ui/card.tsx";
import { Badge } from "@/components/ui/badge";
import { buildDateAndTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/api/http";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog.tsx";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/auth/useAuth";
import { ListColor, type ITasklist } from "@/models/tasklist";
import type { ITask, ITaskPost, ITaskResponse } from "@/models/task";
import { toast } from "@/components/ui/use-toast";
import { Ban, Edit, Plus, Save, Trash2 } from "lucide-react";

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

  const [tasks, setTasks] = useState<ITask[]>([])
  const [isTasksLoading, setIsTasksLoading] = useState(false)
  const [tasksError, setTasksError] = useState<string | null>(null)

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
      setTasksError(null)

      if (!openTasklist?._id) {
        setTasks([])
        setNewTitle("")
        setNewNote("")
        cancelEdit()
        return
      }

      setNewTitle("")
      setNewNote("")
      cancelEdit()

      setIsTasksLoading(true)
      try {
        const response = await apiFetch<TaskListResponse>(`/api/tasks/${openTasklist._id}`, { method: "GET" })
        setTasks(parseTasks(response))
      } catch {
        setTasksError("Não foi possível carregar as tarefas.")
      } finally {
        setIsTasksLoading(false)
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
      setTasks((prev) => [...prev, created.data])
      setNewTitle(created.data.title)
      setNewNote(created.data.note ?? "")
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

      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, ...patch, note: patch.note === undefined ? t.note : patch.note } : t))
      )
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
      setTasks((prev) => prev.filter((t) => t._id !== taskId))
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
      <div className={'p-4'}>
        <div className={'row'}>
          <p className={'text-4xl text-center pb-2 border-b-2 font-bold border-racing-red-500'}>Listas de trem procê fazer</p>
        </div>
        <div className={'mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'}>
          {error && <p className={'w-full text-center text-racing-red-500'}>{error}</p>}

          {isLoading && <p className={'w-full text-center text-gray-500'}>Carregando...</p>}

          {!isLoading && !error && taskList.length > 0 && taskList.map(taskList => {
            const colorClass = getColorClassWithAlpha(taskList.color, 50);
            const borderClass = getBorderClassWithAlpha(taskList.color);
            const textClass = isDarkColor(taskList.color) ? "text-white" : "";
            return (
              <Card key={taskList._id} className={'max-h-[500px] overflow-y-auto p-4 shadow-xl cursor-pointer' + 
                ' ' + (colorClass.length > 0 ? colorClass : 'bg-amber-100/50 border-amber-100/50') + 
                ' ' + (borderClass.length > 0 ? borderClass : 'border-amber-100/50') + 
                ' ' + textClass +
                ' gap-2 flex flex-col justify-between'}>
                <div>
                  <p className={'font-bold text-xl'}>{taskList.name}</p>
                  <p className={'text-base'}>{taskList.description}</p>
                  <div className="flex gap-2 mt-3 items-center flex-col lg:items-start">
                    <Badge variant="outline" className={"w-full lg:w-fit " + textClass}>
                      Cê criou em: {buildDateAndTime(taskList.createdAt)}
                    </Badge>
                    <Badge variant="outline" className={"w-full lg:w-fit " + textClass}>
                      Cê mexeu em: {buildDateAndTime(taskList.updatedAt)}
                    </Badge>
                  </div>
                </div>
                <Dialog open={openTasklist?._id === taskList._id} onOpenChange={(open) => setOpenTasklist(open ? taskList : null)}>
                  <DialogTrigger asChild>
                    <Button className={'mt-3 bg-coffee-success text-white cursor-pointer hover:bg-green-600 hover:scale-102'}>Ver lista</Button>
                  </DialogTrigger>
                  <DialogContent className={'bg-white border-gray-200 sm:max-w-2xl'}>
                    <DialogHeader>
                      <DialogTitle>Lista: {taskList.name}</DialogTitle>
                    </DialogHeader>

                    <DialogDescription asChild className="flex flex-col gap-3 p-2 max-h-[500px] overflow-y-auto">
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-2">
                          <label className="text-sm font-medium text-gray-700">Nova tarefa</label>
                          <input
                            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
                            value={newTitle}
                            placeholder="Título"
                            onChange={(e) => setNewTitle(e.target.value)}
                            disabled={isCreating}
                          />
                          <input
                            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
                            value={newNote}
                            placeholder="Nota (opcional)"
                            onChange={(e) => setNewNote(e.target.value)}
                            disabled={isCreating}
                          />
                          <div className="flex justify-end">
                            <Button
                              className="bg-coffee-success text-white cursor-pointer hover:bg-green-600 hover:translate-y-1 transition-all"
                              onClick={createTask}
                              disabled={isCreating}
                              title="Adicionar tarefa"
                            >
                              <Plus />
                            </Button>
                          </div>
                        </div>

                        {tasksError && <p className="text-sm text-racing-red-500">{tasksError}</p>}
                        {isTasksLoading && <p className="text-sm text-gray-500">Carregando tarefas...</p>}

                        {!isTasksLoading && !tasksError && (
                          <div className="flex flex-col gap-2">
                            {tasks.length === 0 ? (
                              <p className="text-sm text-gray-500">Essa lista ainda não tem tarefas.</p>
                            ) : (
                              tasks.map((t) => (
                                <div key={t._id} className="rounded-md border border-gray-200 p-3">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3">
                                      <input
                                        type="checkbox"
                                        className="mt-1 h-4 w-4 cursor-pointer"
                                        checked={t.done}
                                        onChange={(e) => void patchTask(t._id, { done: e.target.checked })}
                                        disabled={isUpdating || isDeletingId === t._id}
                                      />
                                      {editingTaskId === t._id ? (
                                        <div className="flex flex-col gap-2">
                                          <input
                                            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
                                            value={editTitle}
                                            onChange={(e) => setEditTitle(e.target.value)}
                                            disabled={isUpdating}
                                          />
                                          <input
                                            className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
                                            value={editNote}
                                            onChange={(e) => setEditNote(e.target.value)}
                                            disabled={isUpdating}
                                          />
                                          <div className="flex items-center justify-end gap-2">
                                            <Button
                                              className="bg-coffee-success text-white cursor-pointer hover:bg-green-600 hover:translate-y-1 transition-all"
                                              onClick={() => void saveEdit()}
                                              disabled={isUpdating}
                                              title="Salvar"
                                            >
                                              <Save />
                                            </Button>
                                            <Button
                                              variant="outline"
                                              className="cursor-pointer text-racing-red-600 hover:bg-racing-red-50 hover:translate-y-1 transition-all"
                                              onClick={cancelEdit}
                                              disabled={isUpdating}
                                              title="Cancelar"
                                            >
                                              <Ban />
                                            </Button>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="flex flex-col">
                                          <p className={(t.done ? "line-through " : "") + "font-medium"}>{t.title}</p>
                                          {t.note ? <p className="text-sm text-gray-500">{t.note}</p> : null}
                                        </div>
                                      )}
                                    </div>
                                    {editingTaskId !== t._id ? (
                                      <div className="flex items-center gap-2">
                                        <Button
                                          variant="outline"
                                          className="cursor-pointer hover:translate-y-1 transition-all hover:bg-gray-50"
                                          onClick={() => startEdit(t)}
                                          disabled={isDeletingId === t._id}
                                          title="Editar"
                                        >
                                          <Edit />
                                        </Button>
                                        <Button
                                          variant="outline"
                                          className="cursor-pointer border-racing-red-200 text-racing-red-600 hover:bg-racing-red-50 hover:translate-y-1 transition-all"
                                          onClick={() => void deleteTask(t._id)}
                                          disabled={isDeletingId === t._id}
                                          title="Excluir"
                                        >
                                          <Trash2 />
                                        </Button>
                                      </div>
                                    ) : null}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    </DialogDescription>
                  </DialogContent>
                </Dialog>
              </Card>
            );
          })}
        </div>
        {!isLoading && !error && taskList.length === 0 && (
          <>
            <img src="/assets/empty.svg" alt="Empty" className="w-72 h-72 mx-auto" />
            <p className={'w-full text-center text-gray-500'}>Tem nada cadastrado por aqui</p>
          </>
        )}
      </div>
    </>
  );
}

export default Home;