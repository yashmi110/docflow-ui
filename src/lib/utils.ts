import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Get status badge color classes
 */
export function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    DRAFT: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100',
    PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
    APPROVED: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
    REJECTED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
    PAID: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
    COMPLETED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100',
  }
  
  return statusColors[status] || 'bg-gray-100 text-gray-800'
}
