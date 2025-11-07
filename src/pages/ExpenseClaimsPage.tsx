import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function ExpenseClaimsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Expense Claims</h1>
        <p className="text-muted-foreground">Manage employee expense claims</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Claims List</CardTitle>
          <CardDescription>View and manage expense claims</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Claims list will be implemented here</p>
        </CardContent>
      </Card>
    </div>
  )
}
