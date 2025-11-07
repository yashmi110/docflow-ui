import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import PageContainer from '@/components/layout/PageContainer'
import { Plus } from 'lucide-react'

export default function InvoicesInPage() {
  return (
    <PageContainer
      title="Invoices IN"
      description="Manage payable invoices"
      actions={
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Create Invoice
        </Button>
      }
    >
      <Card>
        <CardHeader>
          <CardTitle>Invoice List</CardTitle>
          <CardDescription>View and manage incoming invoices</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Invoice list will be implemented here</p>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
