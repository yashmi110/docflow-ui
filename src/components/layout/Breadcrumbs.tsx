import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BreadcrumbItem {
  label: string
  href?: string
}

const routeLabels: Record<string, string> = {
  '': 'Dashboard',
  'invoices': 'Invoices',
  'in': 'Payable',
  'out': 'Receivable',
  'claims': 'Expense Claims',
  'reimbursements': 'Reimbursements',
  'audit': 'Audit Logs',
}

export default function Breadcrumbs() {
  const location = useLocation()
  const pathSegments = location.pathname.split('/').filter(Boolean)

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Home', href: '/' },
  ]

  let currentPath = ''
  pathSegments.forEach((segment) => {
    currentPath += `/${segment}`
    const label = routeLabels[segment] || segment.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
    breadcrumbs.push({
      label,
      href: currentPath,
    })
  })

  return (
    <nav className="flex items-center space-x-1 text-sm text-muted-foreground mb-6">
      {breadcrumbs.map((crumb, index) => {
        const isLast = index === breadcrumbs.length - 1
        const isFirst = index === 0

        return (
          <div key={crumb.href || crumb.label} className="flex items-center">
            {index > 0 && <ChevronRight className="w-4 h-4 mx-1" />}
            
            {isLast ? (
              <span className="font-medium text-foreground">{crumb.label}</span>
            ) : (
              <Link
                to={crumb.href!}
                className={cn(
                  'hover:text-foreground transition-smooth flex items-center gap-1',
                  isFirst && 'flex items-center gap-1'
                )}
              >
                {isFirst && <Home className="w-4 h-4" />}
                {crumb.label}
              </Link>
            )}
          </div>
        )
      })}
    </nav>
  )
}
