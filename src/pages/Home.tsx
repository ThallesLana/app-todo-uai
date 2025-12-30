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

function Home() {
  const mockDataTasklist = [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Compras do mês",
      "description": "Lista de compras para o mês de outubro",
      "color": "#87CEEB",
      "userId": "507f1f77bcf86cd799439013",
      "createdAt": "2025-12-11T19:21:09.077Z",
      "updatedAt": "2025-12-11T19:51:09.077Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Compras do mês",
      "description": "Lista de compras para o mês de novembro",
      "color": "#87CEEB",
      "userId": "507f1f77bcf86cd799439013",
      "createdAt": "2025-12-11T19:51:09.077Z",
      "updatedAt": "2025-12-11T19:51:09.077Z"
    },
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Compras do mês",
      "description": "Lista de compras para o mês de dezembro",
      "color": "#87CEEB",
      "userId": "507f1f77bcf86cd799439013",
      "createdAt": "2025-12-11T19:51:09.077Z",
      "updatedAt": "2025-12-11T19:51:09.077Z"
    },
    {
      "_id": "507f1f77bcf86cd799439014",
      "name": "Coisas para fazer",
      "description": "",
      "color": "#87CEEB",
      "userId": "507f1f77bcf86cd799439013",
      "createdAt": "2025-12-11T19:51:09.077Z",
      "updatedAt": "2025-12-11T19:51:09.077Z"
    },
  ];

  const [done, setDone] = useState(false);

  return (
    <>
      <div className={'p-4'}>
        <div className={'row '}>
          <p className={'text-4xl text-center pb-2 border-b-2 border-racing-red-500'}>Listas de trem procê fazer</p>
        </div>
        <div className={'mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'}>
          { mockDataTasklist.length > 0 && mockDataTasklist.map(taskList => {
            return (
              <Card key={taskList._id} className={'max-h-[500px] overflow-y-auto p-4 shadow-lg cursor-pointer bg-coffee-surface border-gray-300 gap-2 flex flex-col justify-between'}>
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
                    <DialogDescription className="flex flex-col gap-2">
                      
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
          })
        }
        </div>
      </div>
    </>
  );
}

export default Home;