import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { InvoiceIn } from '@/types'
import { useAuth } from '@/lib/auth'
import { canApproveInvoiceIn, canPay, canReject } from '@/lib/rbac'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/formatters'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import PageContainer from '@/components/layout/PageContainer'
import StickyActionBar from '@/components/layout/StickyActionBar'
import FileDropzone from '@/components/FileDropzone'
import AuditTimeline from '@/components/AuditTimeline'
import { DetailHeaderSkeleton, CardSkeleton } from '@/components/LoadingSkeletons'
import ConfirmDialog from '@/components/ConfirmDialog'
import { ArrowLeft, Check, X, DollarSign, Building2, Calendar, User, FileText } from 'lucide-react'
import { getStatusColor } from '@/lib/utils'

function parseBackendDate(dateArray: number[] | null | undefined): Date | null {
  if (!dateArray || dateArray.length < 3) return null
  return new Date(dateArray[0], dateArray[1] - 1, dateArray[2])
}

function parseBackendDateTime(dateArray: number[] | null | undefined): Date | null {
  if (!dateArray || dateArray.length < 6) return null
  return new Date(dateArray[0], dateArray[1] - 1, dateArray[2], dateArray[3], dateArray[4], dateArray[5])
}

export default function InvoiceInDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const [approveDialogOpen, setApproveDialogOpen] = useState(false)
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [payDialogOpen, setPayDialogOpen] = useState(false)
  const [note, setNote] = useState('')

  // Fetch invoice details
  const { data: invoice, isLoading } = useQuery<InvoiceIn>({
    queryKey: ['invoice-in', id],
    queryFn: () => api.get(`/api/invoices/in/${id}`),
    enabled: !!id,
  })

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: () => api.post(`/api/invoices/in/${id}/approve`, { note }),
    onSuccess: () => {
      toast.success('Invoice approved successfully')
      queryClient.invalidateQueries({ queryKey: ['invoice-in', id] })
      setApproveDialogOpen(false)
      setNote('')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to approve invoice')
    },
  })

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: () => api.post(`/api/invoices/in/${id}/reject`, { note }),
    onSuccess: () => {
      toast.success('Invoice rejected')
      queryClient.invalidateQueries({ queryKey: ['invoice-in', id] })
      setRejectDialogOpen(false)
      setNote('')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to reject invoice')
    },
  })

  // Pay mutation
  const payMutation = useMutation({
    mutationFn: () => api.post(`/api/invoices/in/${id}/pay`, { note }),
    onSuccess: () => {
      toast.success('Invoice marked as paid')
      queryClient.invalidateQueries({ queryKey: ['invoice-in', id] })
      setPayDialogOpen(false)
      setNote('')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to mark as paid')
    },
  })

  if (isLoading) {
    return (
      <PageContainer title="Loading..." description="">
        <div className="space-y-6">
          <DetailHeaderSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </PageContainer>
    )
  }

  if (!invoice) {
    return (
      <PageContainer title="Not Found" description="">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">Invoice not found</p>
            <Button onClick={() => navigate('/invoices/in')} className="mt-4">
              Back to List
            </Button>
          </CardContent>
        </Card>
      </PageContainer>
    )
  }

  const approveCheck = canApproveInvoiceIn(user, invoice)
  const rejectCheck = canReject(user, invoice, 'invoice-in')
  const payCheck = canPay(user, invoice)

  return (
    <>
      <PageContainer
        title={
          <div className="flex items-center gap-3">
            <span>Invoice IN #{invoice.invoiceNo}</span>
            <Badge className={getStatusColor(invoice.status)}>
              {invoice.status}
            </Badge>
          </div>
        }
        description={`Payable invoice from ${invoice.vendorName}`}
        actions={
          <Button variant="outline" onClick={() => navigate('/invoices/in')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to List
          </Button>
        }
      >
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="files">Files</TabsTrigger>
            <TabsTrigger value="audit">Audit Trail</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Invoice Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Invoice Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Invoice Number</label>
                    <p className="text-base font-semibold mt-1">{invoice.invoiceNo}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                    <div className="mt-1">
                      <Badge className={getStatusColor(invoice.status)}>
                        {invoice.status}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Invoice Date</label>
                    <p className="text-base mt-1">{formatDate(parseBackendDate(invoice.invoiceDate))}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Due Date</label>
                    <p className="text-base mt-1">{formatDate(parseBackendDate(invoice.dueDate))}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Currency</label>
                    <p className="text-base mt-1">{invoice.currency}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Version</label>
                    <p className="text-base mt-1">v{invoice.version}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Vendor Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Vendor Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Vendor ID</label>
                    <p className="text-base mt-1">#{invoice.vendorId}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Vendor Name</label>
                    <p className="text-base font-semibold mt-1">{invoice.vendorName}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Financial Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Financial Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-lg">{formatCurrency(invoice.subtotal, invoice.currency)}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2">
                    <span className="text-muted-foreground">Tax</span>
                    <span className="text-lg">{formatCurrency(invoice.tax, invoice.currency)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t">
                    <span className="text-lg font-semibold">Total Amount</span>
                    <span className="text-2xl font-bold text-primary">
                      {formatCurrency(invoice.total, invoice.currency)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Owner & Timestamps */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Owner & Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Owner</label>
                    <p className="text-base font-semibold mt-1">{invoice.ownerUserName}</p>
                    <p className="text-sm text-muted-foreground">{invoice.ownerUserEmail}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Owner User ID</label>
                    <p className="text-base mt-1">#{invoice.ownerUserId}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      Created At
                    </label>
                    <p className="text-base mt-1">{formatDateTime(parseBackendDateTime(invoice.createdAt))}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      Last Updated
                    </label>
                    <p className="text-base mt-1">{formatDateTime(parseBackendDateTime(invoice.updatedAt))}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="files">
            <Card>
              <CardHeader>
                <CardTitle>Attachments</CardTitle>
                <CardDescription>Upload and manage invoice documents</CardDescription>
              </CardHeader>
              <CardContent>
                <FileDropzone docId={invoice.id} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit">
            <Card>
              <CardHeader>
                <CardTitle>Audit Trail</CardTitle>
                <CardDescription>Complete history of invoice changes</CardDescription>
              </CardHeader>
              <CardContent>
                <AuditTimeline docId={invoice.id} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </PageContainer>

      {/* Sticky Action Bar */}
      {(approveCheck.allowed || rejectCheck.allowed || payCheck.allowed) && (
        <StickyActionBar>
          <div className="flex gap-2">
            {rejectCheck.allowed && (
              <Button
                variant="outline"
                onClick={() => setRejectDialogOpen(true)}
                disabled={rejectMutation.isPending}
              >
                <X className="w-4 h-4 mr-2" />
                Reject
              </Button>
            )}
            {approveCheck.allowed && (
              <Button
                variant="secondary"
                onClick={() => setApproveDialogOpen(true)}
                disabled={approveMutation.isPending}
              >
                <Check className="w-4 h-4 mr-2" />
                Approve
              </Button>
            )}
            {payCheck.allowed && (
              <Button
                onClick={() => setPayDialogOpen(true)}
                disabled={payMutation.isPending}
              >
                <DollarSign className="w-4 h-4 mr-2" />
                Mark as Paid
              </Button>
            )}
          </div>
        </StickyActionBar>
      )}

      {/* Approve Dialog */}
      <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Invoice</DialogTitle>
            <DialogDescription>
              Are you sure you want to approve invoice {invoice.invoiceNo}?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Note (Optional)</label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add approval notes..."
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => approveMutation.mutate()}
              disabled={approveMutation.isPending}
            >
              {approveMutation.isPending ? 'Approving...' : 'Approve'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Invoice</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting invoice {invoice.invoiceNo}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Reason *</label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Explain why this invoice is being rejected..."
                className="mt-2"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => rejectMutation.mutate()}
              disabled={rejectMutation.isPending || !note.trim()}
            >
              {rejectMutation.isPending ? 'Rejecting...' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pay Dialog */}
      <Dialog open={payDialogOpen} onOpenChange={setPayDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark as Paid</DialogTitle>
            <DialogDescription>
              Confirm payment of {formatCurrency(invoice.total, invoice.currency)} for invoice {invoice.invoiceNo}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Payment Note (Optional)</label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add payment details or reference..."
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => payMutation.mutate()}
              disabled={payMutation.isPending}
            >
              {payMutation.isPending ? 'Processing...' : 'Confirm Payment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
