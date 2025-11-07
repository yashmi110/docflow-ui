import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { InvoiceOut } from '@/types'
import { useAuth } from '@/lib/auth'
import { canApproveInvoiceOut, canPay } from '@/lib/rbac'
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
import { ArrowLeft, Check, DollarSign, Building2, Calendar, User, FileText } from 'lucide-react'
import { getStatusColor } from '@/lib/utils'

function parseBackendDate(dateArray: number[] | null | undefined): Date | null {
  if (!dateArray || dateArray.length < 3) return null
  return new Date(dateArray[0], dateArray[1] - 1, dateArray[2])
}

function parseBackendDateTime(dateArray: number[] | null | undefined): Date | null {
  if (!dateArray || dateArray.length < 6) return null
  return new Date(dateArray[0], dateArray[1] - 1, dateArray[2], dateArray[3], dateArray[4], dateArray[5])
}

export default function InvoiceOutDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const [approveDialogOpen, setApproveDialogOpen] = useState(false)
  const [payDialogOpen, setPayDialogOpen] = useState(false)
  const [note, setNote] = useState('')

  // Fetch invoice details
  const { data: invoice, isLoading } = useQuery<InvoiceOut>({
    queryKey: ['invoice-out', id],
    queryFn: () => api.get(`/api/invoices/out/${id}`),
    enabled: !!id,
  })

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: () => api.post(`/api/invoices/out/${id}/approve`, { note }),
    onSuccess: () => {
      toast.success('Invoice approved successfully')
      queryClient.invalidateQueries({ queryKey: ['invoice-out', id] })
      setApproveDialogOpen(false)
      setNote('')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to approve invoice')
    },
  })

  // Pay mutation
  const payMutation = useMutation({
    mutationFn: () => api.post(`/api/invoices/out/${id}/pay`, { note }),
    onSuccess: () => {
      toast.success('Payment recorded successfully')
      queryClient.invalidateQueries({ queryKey: ['invoice-out', id] })
      setPayDialogOpen(false)
      setNote('')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to record payment')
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
            <Button onClick={() => navigate('/invoices/out')} className="mt-4">
              Back to List
            </Button>
          </CardContent>
        </Card>
      </PageContainer>
    )
  }

  const approveCheck = canApproveInvoiceOut(user, invoice)
  const payCheck = canPay(user, invoice)

  return (
    <>
      <PageContainer
        title={
          <div className="flex items-center gap-3">
            <span>Invoice OUT #{invoice.invoiceNo}</span>
            <Badge className={getStatusColor(invoice.status)}>
              {invoice.status}
            </Badge>
          </div>
        }
        description={`Receivable invoice for ${invoice.clientName}`}
        actions={
          <Button variant="outline" onClick={() => navigate('/invoices/out')}>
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

            {/* Client Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Client Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Client ID</label>
                    <p className="text-base mt-1">#{invoice.clientId}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Client Name</label>
                    <p className="text-base font-semibold mt-1">{invoice.clientName}</p>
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
      {(approveCheck.allowed || payCheck.allowed) && (
        <StickyActionBar>
          <div className="flex gap-2">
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
                Record Payment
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

      {/* Record Payment Dialog */}
      <Dialog open={payDialogOpen} onOpenChange={setPayDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Confirm receipt of {formatCurrency(invoice.total, invoice.currency)} for invoice {invoice.invoiceNo}.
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
