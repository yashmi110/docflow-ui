import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function InvoicesOutPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Invoices OUT</h1>
        <p className="text-muted-foreground">Manage receivable invoices</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invoice List</CardTitle>
          <CardDescription>View and manage outgoing invoices</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Invoice list will be implemented here</p>
        </CardContent>
      </Card>
    </div>
  )
}
