export interface ITask {
  _id: string;
  title: string;
  note?: string;
  done: boolean;
  tasklistId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ITaskPost {
  title: string;
  note?: string;
  done: boolean;
  tasklistId: string;
}

export interface ITaskResponse {
  statusCode: number;
  success: boolean;
  data: ITask
}