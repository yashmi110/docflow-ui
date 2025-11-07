import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { api } from '@/lib/api'
import { Reimbursement, ExpenseClaim, InvoiceStatus } from '@/types'
import PageContainer from '@/components/layout/PageContainer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Plus, Filter, Eye, MoreVertical, RefreshCw } from 'lucide-react'

interface ReimbursementFilters {
  status?: InvoiceStatus
  dateFrom?: string
  dateTo?: string
  page: number
  size: number
}

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-800 border-gray-200',
  PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
  APPROVED: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  PAID: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-rose-100 text-rose-800 border-rose-200',
}

export default function ReimbursementsListPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  
  const [filters, setFilters] = useState<ReimbursementFilters>({
    page: 0,
    size: 10,
  })

  const [createDialog, setCreateDialog] = useState({
    open: false,
    selectedClaimId: '',
    requestedDate: new Date().toISOString().split('T')[0],
    currency: '',
    total: '',
  })

  const [claimSearch, setClaimSearch] = useState('')

  // Fetch reimbursements
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['reimbursements', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters.status) params.append('status', filters.status)
      if (filters.page !== undefined) params.append('page', filters.page.toString())
      if (filters.size) params.append('size', filters.size.toString())

      return await api.get(`/api/reimbursements?${params.toString()}`)
    },
  })

  // Fetch approved claims for autocomplete
  const { data: approvedClaims = [] } = useQuery<ExpenseClaim[]>({
    queryKey: ['approved-claims', claimSearch],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('status', 'APPROVED')
      params.append('page', '0')
      params.append('size', '20')
      
      const response = await api.get(`/api/claims?${params.toString()}`)
      return response.content || []
    },
    enabled: createDialog.open,
  })

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: { expenseClaimId: number; requestedDate: string; currency: string; total: number }) =>
      api.post('/api/reimbursements', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reimbursements'] })
      toast.success('Reimbursement created successfully')
      closeCreateDialog()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create reimbursement')
    },
  })

  const handleClaimSelect = (claimId: string) => {
    const claim = approvedClaims.find((c) => c.id.toString() === claimId)
    if (claim) {
      setCreateDialog({
        ...createDialog,
        selectedClaimId: claimId,
        currency: claim.currency,
        total: claim.totalAmount?.toString() || '',
      })
    }
  }

  const closeCreateDialog = () => {
    setCreateDialog({
      open: false,
      selectedClaimId: '',
      requestedDate: new Date().toISOString().split('T')[0],
      currency: '',
      total: '',
    })
    setClaimSearch('')
  }

  const confirmCreate = () => {
    if (!createDialog.selectedClaimId) {
      toast.error('Please select an approved claim')
      return
    }
    if (!createDialog.total || parseFloat(createDialog.total) <= 0) {
      toast.error('Valid amount is required')
      return
    }

    createMutation.mutate({
      expenseClaimId: parseInt(createDialog.selectedClaimId),
      requestedDate: createDialog.requestedDate,
      currency: createDialog.currency,
      total: parseFloat(createDialog.total),
    })
  }

  const resetFilters = () => {
    setFilters({
      page: 0,
      size: 10,
    })
  }

  const reimbursements = data?.content || []
  const totalPages = data?.totalPages || 0

  return (
    <PageContainer
      title="Reimbursements"
      description="Manage employee reimbursements"
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setCreateDialog({ ...createDialog, open: true })}>
            <Plus className="w-4 h-4 mr-2" />
            New Reimbursement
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
                <SelectItem value="PAID">Paid</SelectItem>
              </SelectContent>
            </Select>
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
              <TableHead>ID</TableHead>
              <TableHead>Claim ID</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>Requested Date</TableHead>
              <TableHead>Currency</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : reimbursements.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  No reimbursements found
                </TableCell>
              </TableRow>
            ) : (
              reimbursements.map((reimbursement: Reimbursement) => (
                <TableRow key={reimbursement.id}>
                  <TableCell className="font-medium">#{reimbursement.id}</TableCell>
                  <TableCell>#{reimbursement.expenseClaimId}</TableCell>
                  <TableCell>{reimbursement.employeeId}</TableCell>
                  <TableCell>
                    {reimbursement.requestedDate ? format(new Date(reimbursement.requestedDate), 'MMM dd, yyyy') : '-'}
                  </TableCell>
                  <TableCell>{reimbursement.currency}</TableCell>
                  <TableCell className="text-right font-medium">
                    {reimbursement.total?.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={STATUS_COLORS[reimbursement.status]}>
                      {reimbursement.status}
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
                        <DropdownMenuItem onClick={() => navigate(`/reimbursements/${reimbursement.id}`)}>
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </DropdownMenuItem>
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

      {/* Create Dialog */}
      <Dialog open={createDialog.open} onOpenChange={(open) => !open && closeCreateDialog()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Reimbursement</DialogTitle>
            <DialogDescription>
              Create a new reimbursement from an approved expense claim
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Claim Selection */}
            <div className="space-y-2">
              <Label htmlFor="claim">Approved Claim *</Label>
              <Select
                value={createDialog.selectedClaimId}
                onValueChange={handleClaimSelect}
              >
                <SelectTrigger id="claim">
                  <SelectValue placeholder="Select an approved claim..." />
                </SelectTrigger>
                <SelectContent>
                  {approvedClaims.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground">No approved claims available</div>
                  ) : (
                    approvedClaims.map((claim) => (
                      <SelectItem key={claim.id} value={claim.id.toString()}>
                        Claim #{claim.id} - {claim.currency} {claim.totalAmount?.toLocaleString()}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Requested Date */}
            <div className="space-y-2">
              <Label htmlFor="requested-date">Requested Date *</Label>
              <Input
                id="requested-date"
                type="date"
                value={createDialog.requestedDate}
                onChange={(e) => setCreateDialog({ ...createDialog, requestedDate: e.target.value })}
              />
            </div>

            {/* Currency (prefilled) */}
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                value={createDialog.currency}
                readOnly
                disabled
                className="bg-muted"
              />
            </div>

            {/* Total (prefilled but editable) */}
            <div className="space-y-2">
              <Label htmlFor="total">Total Amount *</Label>
              <Input
                id="total"
                type="number"
                step="0.01"
                placeholder="Enter amount"
                value={createDialog.total}
                onChange={(e) => setCreateDialog({ ...createDialog, total: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeCreateDialog}>
              Cancel
            </Button>
            <Button
              onClick={confirmCreate}
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Reimbursement'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  )
}
