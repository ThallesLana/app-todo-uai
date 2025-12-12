import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function buildDateAndTime(date: string): string {
  const formatDate = new Date(date).toLocaleString();

  return `${formatDate}`
}