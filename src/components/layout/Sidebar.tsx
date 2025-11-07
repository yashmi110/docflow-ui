import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  FileDown,
  FileUp,
  Receipt,
  Wallet,
} from 'lucide-react'

const navItems = [
  {
    title: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'Invoices IN',
    href: '/invoices-in',
    icon: FileDown,
    description: 'Payable',
  },
  {
    title: 'Invoices OUT',
    href: '/invoices-out',
    icon: FileUp,
    description: 'Receivable',
  },
  {
    title: 'Expense Claims',
    href: '/expense-claims',
    icon: Receipt,
  },
  {
    title: 'Reimbursements',
    href: '/reimbursements',
    icon: Wallet,
  },
]

export default function Sidebar() {
  return (
    <aside className="w-64 border-r bg-card min-h-[calc(100vh-57px)] fixed left-0 top-[57px]">
      <nav className="p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            end={item.href === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <div className="flex-1">
              <div>{item.title}</div>
              {item.description && (
                <div className="text-xs opacity-70">{item.description}</div>
              )}
            </div>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
