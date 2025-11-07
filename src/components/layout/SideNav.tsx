import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  FileText,
  FileDown,
  FileUp,
  Receipt,
  Wallet,
  History,
  ChevronDown,
  ChevronRight,
} from 'lucide-react'

interface NavSection {
  title: string
  items: NavItem[]
}

interface NavItem {
  title: string
  href: string
  icon: React.ElementType
  description?: string
}

const navSections: NavSection[] = [
  {
    title: 'Overview',
    items: [
      {
        title: 'Dashboard',
        href: '/',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: 'Invoices',
    items: [
      {
        title: 'Invoices IN',
        href: '/invoices/in',
        icon: FileDown,
        description: 'Payable',
      },
      {
        title: 'Invoices OUT',
        href: '/invoices/out',
        icon: FileUp,
        description: 'Receivable',
      },
    ],
  },
  {
    title: 'Expenses',
    items: [
      {
        title: 'Expense Claims',
        href: '/claims',
        icon: Receipt,
      },
      {
        title: 'Reimbursements',
        href: '/reimbursements',
        icon: Wallet,
      },
    ],
  },
]

export default function SideNav() {
  const [expandedSections, setExpandedSections] = useState<string[]>([
    'Overview',
    'Invoices',
    'Expenses',
    'Audit',
  ])

  const toggleSection = (title: string) => {
    setExpandedSections((prev) =>
      prev.includes(title)
        ? prev.filter((t) => t !== title)
        : [...prev, title]
    )
  }

  return (
    <aside className="w-64 border-r bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/30 min-h-[calc(100vh-4rem)] fixed left-0 top-16 overflow-y-auto">
      <nav className="p-4 space-y-6">
        {navSections.map((section) => {
          const isExpanded = expandedSections.includes(section.title)
          const isSingleItem = section.items.length === 1

          return (
            <div key={section.title} className="space-y-2">
              {/* Section Header */}
              {!isSingleItem && (
                <button
                  onClick={() => toggleSection(section.title)}
                  className="flex items-center justify-between w-full px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-smooth"
                >
                  <span>{section.title}</span>
                  {isExpanded ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronRight className="w-3 h-3" />
                  )}
                </button>
              )}

              {/* Section Items */}
              {(isSingleItem || isExpanded) && (
                <div className="space-y-1">
                  {section.items.map((item) => (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      end={item.href === '/'}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth group',
                          isActive
                            ? 'bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-md'
                            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon
                            className={cn(
                              'w-5 h-5 transition-smooth',
                              isActive
                                ? 'text-primary-foreground'
                                : 'text-muted-foreground group-hover:text-accent-foreground'
                            )}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="truncate">{item.title}</div>
                            {item.description && (
                              <div
                                className={cn(
                                  'text-xs truncate transition-smooth',
                                  isActive
                                    ? 'text-primary-foreground/80'
                                    : 'text-muted-foreground/70 group-hover:text-accent-foreground/70'
                                )}
                              >
                                {item.description}
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 mt-auto border-t">
        <div className="text-xs text-muted-foreground text-center">
          <p className="font-medium">Docflow v1.0</p>
          <p className="mt-1">Document Management</p>
        </div>
      </div>
    </aside>
  )
}
