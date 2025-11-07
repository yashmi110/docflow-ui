import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import PageContainer from '@/components/layout/PageContainer'

export default function DashboardPage() {
  return (
    <PageContainer
      title="Dashboard"
      description="Welcome to Docflow UI"
      showBreadcrumbs={false}
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Invoices IN</CardTitle>
            <CardDescription>Payable invoices</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invoices OUT</CardTitle>
            <CardDescription>Receivable invoices</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense Claims</CardTitle>
            <CardDescription>Pending claims</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reimbursements</CardTitle>
            <CardDescription>Pending payments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  )
}
