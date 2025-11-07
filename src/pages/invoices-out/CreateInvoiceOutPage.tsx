import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import PageContainer from '@/components/layout/PageContainer'
import { ArrowLeft, Save } from 'lucide-react'

interface CreateInvoiceOutRequest {
  clientId: number
  invoiceNo: string
  invoiceDate: string
  dueDate: string
  currency: string
  subtotal: number
  tax: number
  total: number
}

export default function CreateInvoiceOutPage() {
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState<CreateInvoiceOutRequest>({
    clientId: 1,
    invoiceNo: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    currency: 'USD',
    subtotal: 0,
    tax: 0,
    total: 0,
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const createMutation = useMutation({
    mutationFn: (data: CreateInvoiceOutRequest) => api.post('/api/invoices/out', data),
    onSuccess: (response) => {
      toast.success('Invoice created successfully')
      navigate(`/invoices/out/${response.id}`)
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create invoice')
    },
  })

  const handleChange = (field: keyof CreateInvoiceOutRequest, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value }
      
      // Auto-calculate total when subtotal or tax changes
      if (field === 'subtotal' || field === 'tax') {
        const subtotal = field === 'subtotal' ? parseFloat(value) || 0 : updated.subtotal
        const tax = field === 'tax' ? parseFloat(value) || 0 : updated.tax
        updated.total = subtotal + tax
      }
      
      return updated
    })
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.invoiceNo.trim()) {
      newErrors.invoiceNo = 'Invoice number is required'
    }
    if (!formData.invoiceDate) {
      newErrors.invoiceDate = 'Invoice date is required'
    }
    if (!formData.dueDate) {
      newErrors.dueDate = 'Due date is required'
    }
    if (formData.dueDate && formData.invoiceDate && formData.dueDate < formData.invoiceDate) {
      newErrors.dueDate = 'Due date must be after invoice date'
    }
    if (formData.subtotal <= 0) {
      newErrors.subtotal = 'Subtotal must be greater than 0'
    }
    if (formData.tax < 0) {
      newErrors.tax = 'Tax cannot be negative'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (validate()) {
      createMutation.mutate(formData)
    }
  }

  return (
    <PageContainer
      title="Create Invoice OUT"
      description="Create a new receivable invoice"
      actions={
        <Button variant="outline" onClick={() => navigate('/invoices/out')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to List
        </Button>
      }
    >
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Invoice Details</CardTitle>
            <CardDescription>Enter the details for the new receivable invoice</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Client Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="clientId">Client ID *</Label>
                <Input
                  id="clientId"
                  type="number"
                  value={formData.clientId}
                  onChange={(e) => handleChange('clientId', parseInt(e.target.value))}
                  required
                />
                {errors.clientId && (
                  <p className="text-sm text-destructive">{errors.clientId}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="invoiceNo">Invoice Number *</Label>
                <Input
                  id="invoiceNo"
                  value={formData.invoiceNo}
                  onChange={(e) => handleChange('invoiceNo', e.target.value)}
                  placeholder="OUT-2024-001"
                  required
                />
                {errors.invoiceNo && (
                  <p className="text-sm text-destructive">{errors.invoiceNo}</p>
                )}
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="invoiceDate">Invoice Date *</Label>
                <Input
                  id="invoiceDate"
                  type="date"
                  value={formData.invoiceDate}
                  onChange={(e) => handleChange('invoiceDate', e.target.value)}
                  required
                />
                {errors.invoiceDate && (
                  <p className="text-sm text-destructive">{errors.invoiceDate}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date *</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => handleChange('dueDate', e.target.value)}
                  required
                />
                {errors.dueDate && (
                  <p className="text-sm text-destructive">{errors.dueDate}</p>
                )}
              </div>
            </div>

            {/* Currency */}
            <div className="space-y-2">
              <Label htmlFor="currency">Currency *</Label>
              <Select
                value={formData.currency}
                onValueChange={(value) => handleChange('currency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD - US Dollar</SelectItem>
                  <SelectItem value="EUR">EUR - Euro</SelectItem>
                  <SelectItem value="GBP">GBP - British Pound</SelectItem>
                  <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                  <SelectItem value="JPY">JPY - Japanese Yen</SelectItem>
                  <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Financial Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="subtotal">Subtotal *</Label>
                <Input
                  id="subtotal"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.subtotal}
                  onChange={(e) => handleChange('subtotal', parseFloat(e.target.value))}
                  required
                />
                {errors.subtotal && (
                  <p className="text-sm text-destructive">{errors.subtotal}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="tax">Tax *</Label>
                <Input
                  id="tax"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.tax}
                  onChange={(e) => handleChange('tax', parseFloat(e.target.value))}
                  required
                />
                {errors.tax && (
                  <p className="text-sm text-destructive">{errors.tax}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="total">Total Amount</Label>
                <Input
                  id="total"
                  type="number"
                  step="0.01"
                  value={formData.total.toFixed(2)}
                  readOnly
                  className="bg-muted"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={createMutation.isPending}
              >
                <Save className="w-4 h-4 mr-2" />
                {createMutation.isPending ? 'Creating...' : 'Create Invoice'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/invoices/out')}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </PageContainer>
  )
}
