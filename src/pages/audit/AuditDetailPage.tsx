import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import PageContainer from '@/components/layout/PageContainer'
import { ArrowLeft, History } from 'lucide-react'

export default function AuditDetailPage() {
  const { docId } = useParams<{ docId: string }>()
  const navigate = useNavigate()

  return (
    <PageContainer
      title={`Audit Trail`}
      description={`Document history for #${docId}`}
      actions={
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      }
    >
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            <CardTitle>Audit Logs</CardTitle>
          </div>
          <CardDescription>Complete history of document changes</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Audit trail for document ID: {docId}</p>
          <p className="text-sm text-muted-foreground mt-2">
            Timeline of all state changes, approvals, and actions will be displayed here
          </p>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
