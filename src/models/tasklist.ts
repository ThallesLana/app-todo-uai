export const ListColor = {
  blue_light: 'bg-tasklist-blue-light',
  green_light: 'bg-tasklist-green-light',
  red_light: 'bg-tasklist-red-light',
  yellow: 'bg-tasklist-yellow',
  orange: 'bg-tasklist-orange',

  blue_dark: 'bg-tasklist-blue-dark',
  green_dark: 'bg-tasklist-green-dark',
  red_dark: 'bg-tasklist-red-dark',
  gray: 'bg-tasklist-gray-dark',
  purple: 'bg-tasklist-purple-dark',
} as const

export type ListColor = (typeof ListColor)[keyof typeof ListColor]

export interface ITasklist {
  _id: string;
  name: string;
  description?: string;
  color?: ListColor | string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  tasksCount: number;
}

export interface ITasklistCreate {
  name: string;
  description?: string;
  color?: ListColor | string;
  userId: string;
}

export interface ITasklistUpdate {
  name?: string;
  description?: string;
  color?: ListColor | string;
}