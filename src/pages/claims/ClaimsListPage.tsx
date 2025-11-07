import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { ExpenseClaim, InvoiceStatus } from '@/types'
import PageContainer from '@/components/layout/PageContainer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Plus, Search, Filter, Eye, Send, Check, X, MoreVertical, RefreshCw } from 'lucide-react'

interface ClaimFilters {
  status?: InvoiceStatus
  employee?: string
  dateFrom?: string
  dateTo?: string
  page: number
  size: number
}

interface ActionDialogState {
  open: boolean
  type: 'submit' | 'approve' | 'reject' | null
  claim: ExpenseClaim | null
  note: string
}

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-800 border-gray-200',
  PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
  APPROVED: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  PAID: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-rose-100 text-rose-800 border-rose-200',
}

export default function ClaimsListPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuth()
  
  const [filters, setFilters] = useState<ClaimFilters>({
    page: 0,
    size: 10,
    employee: user?.email || '', // Default to current user
  })

  const [actionDialog, setActionDialog] = useState<ActionDialogState>({
    open: false,
    type: null,
    claim: null,
    note: '',
  })

  // Fetch claims
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['claims', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters.status) params.append('status', filters.status)
      if (filters.page !== undefined) params.append('page', filters.page.toString())
      if (filters.size) params.append('size', filters.size.toString())

      return await api.get(`/api/claims?${params.toString()}`)
    },
  })

  // Mutations
  const submitMutation = useMutation({
    mutationFn: ({ id, note }: { id: number; note?: string }) =>
      api.post(`/api/claims/${id}/submit`, { note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['claims'] })
      toast.success('Claim submitted successfully')
      closeDialog()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to submit claim')
    },
  })

  const approveMutation = useMutation({
    mutationFn: ({ id, note }: { id: number; note?: string }) =>
      api.post(`/api/claims/${id}/approve`, { note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['claims'] })
      toast.success('Claim approved successfully')
      closeDialog()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to approve claim')
    },
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, note }: { id: number; note: string }) =>
      api.post(`/api/claims/${id}/reject`, { note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['claims'] })
      toast.success('Claim rejected')
      closeDialog()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to reject claim')
    },
  })

  const handleAction = (type: ActionDialogState['type'], claim: ExpenseClaim) => {
    setActionDialog({ open: true, type, claim, note: '' })
  }

  const closeDialog = () => {
    setActionDialog({ open: false, type: null, claim: null, note: '' })
  }

  const confirmAction = () => {
    if (!actionDialog.claim) return

    const id = actionDialog.claim.id
    const note = actionDialog.note

    switch (actionDialog.type) {
      case 'submit':
        submitMutation.mutate({ id, note })
        break
      case 'approve':
        approveMutation.mutate({ id, note })
        break
      case 'reject':
        if (!note.trim()) {
          toast.error('Rejection note is required')
          return
        }
        rejectMutation.mutate({ id, note })
        break
    }
  }

  const resetFilters = () => {
    setFilters({
      page: 0,
      size: 10,
      employee: user?.email || '',
    })
  }

  const claims = data?.content || []
  const totalPages = data?.totalPages || 0

  return (
    <PageContainer
      title="Expense Claims"
      description="Manage employee expense claims"
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => navigate('/claims/new')}>
            <Plus className="w-4 h-4 mr-2" />
            New Claim
          </Button>
        </div>
      }
    >
      {/* Filters */}
      <Card className="p-4 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold">Filters</h3>
          <Button variant="ghost" size="sm" onClick={resetFilters} className="ml-auto">
            Reset
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Status Filter */}
          <div>
            <Label className="text-xs mb-1.5 block">Status</Label>
            <Select
              value={filters.status || 'all'}
              onValueChange={(value) =>
                setFilters({ ...filters, status: value === 'all' ? undefined : (value as InvoiceStatus), page: 0 })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Employee Filter */}
          <div>
            <Label className="text-xs mb-1.5 block">Employee</Label>
            <Input
              placeholder="Search employee..."
              value={filters.employee || ''}
              onChange={(e) => setFilters({ ...filters, employee: e.target.value, page: 0 })}
            />
          </div>

          {/* Date From */}
          <div>
            <Label className="text-xs mb-1.5 block">Date From</Label>
            <Input
              type="date"
              value={filters.dateFrom || ''}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value, page: 0 })}
            />
          </div>

          {/* Date To */}
          <div>
            <Label className="text-xs mb-1.5 block">Date To</Label>
            <Input
              type="date"
              value={filters.dateTo || ''}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value, page: 0 })}
            />
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Claim ID</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Currency</TableHead>
              <TableHead className="text-right">Total Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : claims.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No claims found
                </TableCell>
              </TableRow>
            ) : (
              claims.map((claim: ExpenseClaim) => (
                <TableRow key={claim.id}>
                  <TableCell className="font-medium">#{claim.id}</TableCell>
                  <TableCell>{claim.employeeId}</TableCell>
                  <TableCell>
                    {claim.claimDate ? format(new Date(claim.claimDate), 'MMM dd, yyyy') : '-'}
                  </TableCell>
                  <TableCell>{claim.currency}</TableCell>
                  <TableCell className="text-right font-medium">
                    {claim.totalAmount?.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={STATUS_COLORS[claim.status]}>
                      {claim.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/claims/${claim.id}`)}>
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </DropdownMenuItem>
                        {claim.status === 'DRAFT' && (
                          <DropdownMenuItem onClick={() => handleAction('submit', claim)}>
                            <Send className="w-4 h-4 mr-2" />
                            Submit
                          </DropdownMenuItem>
                        )}
                        {claim.status === 'PENDING' && (
                          <>
                            <DropdownMenuItem onClick={() => handleAction('approve', claim)}>
                              <Check className="w-4 h-4 mr-2" />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleAction('reject', claim)} className="text-destructive">
                              <X className="w-4 h-4 mr-2" />
                              Reject
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        {!isLoading && totalPages > 0 && (
          <div className="flex items-center justify-between px-4 py-4 border-t">
            <div className="text-sm text-muted-foreground">
              Page {filters.page + 1} of {totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                disabled={filters.page === 0}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                disabled={filters.page >= totalPages - 1}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Action Dialog */}
      <Dialog open={actionDialog.open} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionDialog.type === 'submit' && 'Submit Claim'}
              {actionDialog.type === 'approve' && 'Approve Claim'}
              {actionDialog.type === 'reject' && 'Reject Claim'}
            </DialogTitle>
            <DialogDescription>
              {actionDialog.type === 'submit' && `Submit claim #${actionDialog.claim?.id} for approval?`}
              {actionDialog.type === 'approve' && `Approve claim #${actionDialog.claim?.id}?`}
              {actionDialog.type === 'reject' && `Reject claim #${actionDialog.claim?.id}? Please provide a reason.`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="note">
              {actionDialog.type === 'reject' ? 'Rejection Reason *' : 'Note (Optional)'}
            </Label>
            <Textarea
              id="note"
              placeholder={actionDialog.type === 'reject' ? 'Enter reason for rejection...' : 'Add a note...'}
              value={actionDialog.note}
              onChange={(e) => setActionDialog({ ...actionDialog, note: e.target.value })}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button
              onClick={confirmAction}
              disabled={
                submitMutation.isPending ||
                approveMutation.isPending ||
                rejectMutation.isPending
              }
              variant={actionDialog.type === 'reject' ? 'destructive' : 'default'}
            >
              {(submitMutation.isPending || approveMutation.isPending || rejectMutation.isPending) ? 'Processing...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  )
}
