import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { AuditLog } from '@/types'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { 
  FileText, 
  Send, 
  Check, 
  X, 
  DollarSign, 
  Clock,
  Edit,
  AlertCircle
} from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

interface AuditTimelineProps {
  docId: string | number
}

const ACTION_CONFIG: Record<string, { icon: any; color: string; label: string }> = {
  CREATED: {
    icon: FileText,
    color: 'bg-blue-500',
    label: 'Created',
  },
  SUBMITTED: {
    icon: Send,
    color: 'bg-amber-500',
    label: 'Submitted',
  },
  APPROVED: {
    icon: Check,
    color: 'bg-green-500',
    label: 'Approved',
  },
  REJECTED: {
    icon: X,
    color: 'bg-red-500',
    label: 'Rejected',
  },
  PAID: {
    icon: DollarSign,
    color: 'bg-emerald-500',
    label: 'Paid',
  },
  UPDATED: {
    icon: Edit,
    color: 'bg-indigo-500',
    label: 'Updated',
  },
  DEFAULT: {
    icon: Clock,
    color: 'bg-gray-500',
    label: 'Activity',
  },
}

export default function AuditTimeline({ docId }: AuditTimelineProps) {
  const { data: auditLogs = [], isLoading } = useQuery<AuditLog[]>({
    queryKey: ['audit-logs', docId],
    queryFn: async () => {
      const response = await api.get(`/api/audit-logs/document/${docId}?page=0&size=100`)
      return response.content || []
    },
    enabled: !!docId,
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (auditLogs.length === 0) {
    return (
      <Card className="p-8 text-center">
        <AlertCircle className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">No activity yet.</p>
      </Card>
    )
  }

  return (
    <div className="relative space-y-6">
      {/* Timeline Line */}
      <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-border" />

      {/* Timeline Items */}
      {auditLogs.map((log, index) => {
        const config = ACTION_CONFIG[log.action] || ACTION_CONFIG.DEFAULT
        const Icon = config.icon
        const isLast = index === auditLogs.length - 1

        return (
          <div key={log.id || index} className="relative flex gap-4">
            {/* Icon */}
            <div
              className={cn(
                'relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-4 border-background flex-shrink-0',
                config.color
              )}
            >
              <Icon className="h-5 w-5 text-white" />
            </div>

            {/* Content */}
            <div className={cn('flex-1 pb-6', isLast && 'pb-0')}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold text-sm">{config.label}</h4>
                    {log.note && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button className="text-muted-foreground hover:text-foreground transition-colors">
                              <AlertCircle className="h-4 w-4" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="right" className="max-w-xs">
                            <p className="text-sm">{log.note}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </div>
                  
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {log.performedBy || 'System'}
                  </p>

                  {log.details && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {log.details}
                    </p>
                  )}
                </div>

                <time className="text-xs text-muted-foreground whitespace-nowrap">
                  {log.timestamp ? format(new Date(log.timestamp), 'MMM dd, yyyy HH:mm') : '-'}
                </time>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
