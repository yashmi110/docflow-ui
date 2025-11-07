import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface StickyActionBarProps {
  children: ReactNode
  className?: string
}

export default function StickyActionBar({ children, className }: StickyActionBarProps) {
  return (
    <div className={cn(
      'sticky bottom-0 left-0 right-0 z-40',
      'border-t bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60',
      'shadow-lg',
      className
    )}>
      <div className="container mx-auto px-6 py-4 max-w-7xl">
        <div className="flex items-center justify-between gap-4">
          {children}
        </div>
      </div>
    </div>
  )
}
