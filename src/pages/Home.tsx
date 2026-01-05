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

function Home() {
  const { user: authUser, status } = useAuth();
  const userId = authUser?.data.user._id;

  const [taskList, setTaskList] = useState<ITasklist[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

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
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className={'mt-3 bg-coffee-success text-white cursor-pointer hover:bg-green-600 hover:scale-102'}>Ver lista</Button>
                  </DialogTrigger>
                  <DialogContent className={'bg-white border-gray-200'}>
                    <DialogHeader>
                      <DialogTitle>Acessando a lista: {taskList.name}</DialogTitle>
                    </DialogHeader>
                    <DialogDescription asChild className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 cursor-pointer" 
                          checked={done} 
                          onChange={(e) => setDone(e.target.checked)} />
                        <label className={"cursor-text " + (done ? 'line-through' : '')}>Marcar como concluída</label>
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