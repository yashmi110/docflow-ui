import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function ReimbursementsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reimbursements</h1>
        <p className="text-muted-foreground">Manage employee reimbursements</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Reimbursement List</CardTitle>
          <CardDescription>View and manage reimbursements</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Reimbursement list will be implemented here</p>
        </CardContent>
      </Card>
    </div>
  )
}
