import { ReactNode } from 'react'
import Breadcrumbs from './Breadcrumbs'
import { cn } from '@/lib/utils'

interface PageContainerProps {
  children: ReactNode
  title?: string
  description?: string
  actions?: ReactNode
  showBreadcrumbs?: boolean
  className?: string
}

export default function PageContainer({
  children,
  title,
  description,
  actions,
  showBreadcrumbs = true,
  className,
}: PageContainerProps) {
  return (
    <div className="container mx-auto px-6 py-6 max-w-7xl">
      {showBreadcrumbs && <Breadcrumbs />}
      
      {(title || actions) && (
        <div className="flex items-start justify-between mb-6">
          <div className="space-y-1">
            {title && (
              <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            )}
            {description && (
              <p className="text-muted-foreground">{description}</p>
            )}
          </div>
          
          {actions && (
            <div className="flex items-center gap-2">{actions}</div>
          )}
        </div>
      )}
      
      <div className={cn('space-y-6', className)}>{children}</div>
    </div>
  )
}
