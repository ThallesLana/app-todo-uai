import {Card} from "@/components/ui/card.tsx";
import { Badge } from "@/components/ui/badge";
import { buildDateAndTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog.tsx";
import { useState } from "react";
import type { ITasklist } from "@/models/tasklist";

function Home() {
  const [taskList] = useState<ITasklist[]>([]);
  const [done, setDone] = useState(false);

  return (
    <>
      <div className={'p-4'}>
        <div className={'row '}>
          <p className={'text-4xl text-center pb-2 border-b-2 font-bold border-racing-red-500'}>Listas de trem procê fazer</p>
        </div>
        <div className={'mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'}>
          { taskList.length > 0 && taskList.map(taskList => {
            const colorClass = taskList.color ?? '';
            return (
              <Card key={taskList._id} className={'max-h-[500px] overflow-y-auto p-4 shadow-xl cursor-pointer' + 
                ' ' + (colorClass.length > 0 ? colorClass : 'bg-amber-100/50 border-amber-100/50') + 
                ' gap-2 flex flex-col justify-between'}>
                <div>
                  <p className={'font-bold text-xl'}>{taskList.name}</p>
                  <p className={'text-base'}>{taskList.description}</p>
                  <div className="flex gap-2 mt-3 items-center flex-col lg:items-start">
                    <Badge variant="outline" className="w-full lg:w-fit">
                      Cê criou em: {buildDateAndTime(taskList.createdAt)}
                    </Badge>
                    <Badge variant="outline" className="w-full lg:w-fit">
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
        {taskList.length === 0 && (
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