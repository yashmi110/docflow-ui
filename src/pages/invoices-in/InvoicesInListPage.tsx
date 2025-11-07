import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { InvoiceIn, InvoiceStatus } from '@/types'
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
import { Plus, Search, Filter, Eye, Send, Check, X, DollarSign, MoreVertical, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'

interface InvoiceFilters {
  status?: InvoiceStatus
  vendor?: string
  dateFrom?: string
  dateTo?: string
  amountMin?: number
  amountMax?: number
  currency?: string
  search?: string
  page: number
  size: number
  sortBy?: string
  sortDir?: 'asc' | 'desc'
}

interface ActionDialogState {
  open: boolean
  type: 'submit' | 'approve' | 'reject' | 'pay' | null
  invoice: InvoiceIn | null
  note: string
}

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-800 border-gray-200',
  PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
  APPROVED: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  PAID: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-rose-100 text-rose-800 border-rose-200',
}

export default function InvoicesInListPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  
  const [filters, setFilters] = useState<InvoiceFilters>({
    page: 0,
    size: 10,
    sortBy: 'createdAt',
    sortDir: 'desc',
  })

  const [actionDialog, setActionDialog] = useState<ActionDialogState>({
    open: false,
    type: null,
    invoice: null,
    note: '',
  })

  // Fetch invoices
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['invoices-in', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters.status) params.append('status', filters.status)
      if (filters.page !== undefined) params.append('page', filters.page.toString())
      if (filters.size) params.append('size', filters.size.toString())
      if (filters.sortBy) params.append('sortBy', filters.sortBy)
      if (filters.sortDir) params.append('sortDir', filters.sortDir)

      // Use filter endpoint if advanced filters are set
      if (filters.vendor || filters.dateFrom || filters.dateTo || filters.amountMin || filters.amountMax || filters.currency || filters.search) {
        return await api.post('/api/invoices/in/filter', {
          vendor: filters.vendor || undefined,
          dateFrom: filters.dateFrom || undefined,
          dateTo: filters.dateTo || undefined,
          amountMin: filters.amountMin || undefined,
          amountMax: filters.amountMax || undefined,
          currency: filters.currency || undefined,
          invoiceNo: filters.search || undefined,
          page: filters.page,
          size: filters.size,
          sortBy: filters.sortBy,
          sortDir: filters.sortDir,
        })
      }

      return await api.get(`/api/invoices/in?${params.toString()}`)
    },
  })

  // Mutations
  const submitMutation = useMutation({
    mutationFn: (id: number) => api.post(`/api/invoices/in/${id}/submit`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices-in'] })
      toast.success('Invoice submitted successfully')
      closeDialog()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to submit invoice')
    },
  })

  const approveMutation = useMutation({
    mutationFn: ({ id, note }: { id: number; note?: string }) =>
      api.post(`/api/invoices/in/${id}/approve`, { note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices-in'] })
      toast.success('Invoice approved successfully')
      closeDialog()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to approve invoice')
    },
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, note }: { id: number; note: string }) =>
      api.post(`/api/invoices/in/${id}/reject`, { note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices-in'] })
      toast.success('Invoice rejected')
      closeDialog()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to reject invoice')
    },
  })

  const payMutation = useMutation({
    mutationFn: ({ id, note }: { id: number; note?: string }) =>
      api.post(`/api/invoices/in/${id}/pay`, { note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices-in'] })
      toast.success('Invoice marked as paid')
      closeDialog()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to mark invoice as paid')
    },
  })

  const handleAction = (type: ActionDialogState['type'], invoice: InvoiceIn) => {
    setActionDialog({ open: true, type, invoice, note: '' })
  }

  const closeDialog = () => {
    setActionDialog({ open: false, type: null, invoice: null, note: '' })
  }

  const confirmAction = () => {
    if (!actionDialog.invoice) return

    const id = actionDialog.invoice.id
    const note = actionDialog.note

    switch (actionDialog.type) {
      case 'submit':
        submitMutation.mutate(id)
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
      case 'pay':
        payMutation.mutate({ id, note })
        break
    }
  }

  const resetFilters = () => {
    setFilters({
      page: 0,
      size: 10,
      sortBy: 'createdAt',
      sortDir: 'desc',
    })
  }

  const invoices = data?.content || []
  const totalPages = data?.totalPages || 0

  return (
    <PageContainer
      title="Invoices IN"
      description="Manage payable invoices"
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => navigate('/invoices/in/new')}>
            <Plus className="w-4 h-4 mr-2" />
            Create Invoice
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
            Clear All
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
                <SelectItem value="PAID">Paid</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Vendor Filter */}
          <div>
            <Label className="text-xs mb-1.5 block">Vendor</Label>
            <Input
              placeholder="Search vendor..."
              value={filters.vendor || ''}
              onChange={(e) => setFilters({ ...filters, vendor: e.target.value, page: 0 })}
            />
          </div>

          {/* Currency Filter */}
          <div>
            <Label className="text-xs mb-1.5 block">Currency</Label>
            <Select
              value={filters.currency || 'all'}
              onValueChange={(value) =>
                setFilters({ ...filters, currency: value === 'all' ? undefined : value, page: 0 })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Currencies" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Currencies</SelectItem>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="EUR">EUR</SelectItem>
                <SelectItem value="GBP">GBP</SelectItem>
                <SelectItem value="INR">INR</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Search by Invoice No */}
          <div>
            <Label className="text-xs mb-1.5 block">Invoice No</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={filters.search || ''}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 0 })}
                className="pl-10"
              />
            </div>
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

          {/* Amount Min */}
          <div>
            <Label className="text-xs mb-1.5 block">Amount Min</Label>
            <Input
              type="number"
              placeholder="Min amount"
              value={filters.amountMin || ''}
              onChange={(e) => setFilters({ ...filters, amountMin: e.target.value ? Number(e.target.value) : undefined, page: 0 })}
            />
          </div>

          {/* Amount Max */}
          <div>
            <Label className="text-xs mb-1.5 block">Amount Max</Label>
            <Input
              type="number"
              placeholder="Max amount"
              value={filters.amountMax || ''}
              onChange={(e) => setFilters({ ...filters, amountMax: e.target.value ? Number(e.target.value) : undefined, page: 0 })}
            />
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice No</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Currency</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : invoices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  No invoices found
                </TableCell>
              </TableRow>
            ) : (
              invoices.map((invoice: InvoiceIn) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{invoice.invoiceNo}</TableCell>
                  <TableCell>{invoice.vendor}</TableCell>
                  <TableCell>{invoice.invoiceDate ? format(new Date(invoice.invoiceDate), 'MMM dd, yyyy') : '-'}</TableCell>
                  <TableCell>{invoice.dueDate ? format(new Date(invoice.dueDate), 'MMM dd, yyyy') : '-'}</TableCell>
                  <TableCell>{invoice.currency}</TableCell>
                  <TableCell className="text-right font-medium">
                    {invoice.totalAmount?.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={STATUS_COLORS[invoice.status]}>
                      {invoice.status}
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
                        <DropdownMenuItem onClick={() => navigate(`/invoices/in/${invoice.id}`)}>
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </DropdownMenuItem>
                        {invoice.status === 'DRAFT' && (
                          <DropdownMenuItem onClick={() => handleAction('submit', invoice)}>
                            <Send className="w-4 h-4 mr-2" />
                            Submit
                          </DropdownMenuItem>
                        )}
                        {invoice.status === 'PENDING' && (
                          <>
                            <DropdownMenuItem onClick={() => handleAction('approve', invoice)}>
                              <Check className="w-4 h-4 mr-2" />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleAction('reject', invoice)} className="text-destructive">
                              <X className="w-4 h-4 mr-2" />
                              Reject
                            </DropdownMenuItem>
                          </>
                        )}
                        {invoice.status === 'APPROVED' && (
                          <DropdownMenuItem onClick={() => handleAction('pay', invoice)}>
                            <DollarSign className="w-4 h-4 mr-2" />
                            Mark as Paid
                          </DropdownMenuItem>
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
              {actionDialog.type === 'submit' && 'Submit Invoice'}
              {actionDialog.type === 'approve' && 'Approve Invoice'}
              {actionDialog.type === 'reject' && 'Reject Invoice'}
              {actionDialog.type === 'pay' && 'Mark as Paid'}
            </DialogTitle>
            <DialogDescription>
              {actionDialog.type === 'submit' && `Submit invoice ${actionDialog.invoice?.invoiceNo} for approval?`}
              {actionDialog.type === 'approve' && `Approve invoice ${actionDialog.invoice?.invoiceNo}?`}
              {actionDialog.type === 'reject' && `Reject invoice ${actionDialog.invoice?.invoiceNo}? Please provide a reason.`}
              {actionDialog.type === 'pay' && `Mark invoice ${actionDialog.invoice?.invoiceNo} as paid?`}
            </DialogDescription>
          </DialogHeader>

          {(actionDialog.type === 'reject' || actionDialog.type === 'approve' || actionDialog.type === 'pay') && (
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
          )}

          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button
              onClick={confirmAction}
              disabled={
                submitMutation.isPending ||
                approveMutation.isPending ||
                rejectMutation.isPending ||
                payMutation.isPending
              }
              variant={actionDialog.type === 'reject' ? 'destructive' : 'default'}
            >
              {(submitMutation.isPending || approveMutation.isPending || rejectMutation.isPending || payMutation.isPending) ? 'Processing...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  )
}
