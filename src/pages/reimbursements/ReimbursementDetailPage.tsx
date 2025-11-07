import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import PageContainer from '@/components/layout/PageContainer'
import StickyActionBar from '@/components/layout/StickyActionBar'
import { ArrowLeft, Check, DollarSign } from 'lucide-react'

export default function ReimbursementDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  return (
    <>
      <PageContainer
        title={`Reimbursement #${id}`}
        description="Reimbursement details"
        actions={
          <Button variant="outline" onClick={() => navigate('/reimbursements')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to List
          </Button>
        }
      >
        <Card>
          <CardHeader>
            <CardTitle>Reimbursement Details</CardTitle>
            <CardDescription>View and manage reimbursement information</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Reimbursement details for ID: {id}</p>
          </CardContent>
        </Card>
      </PageContainer>

      <StickyActionBar>
        <div className="flex gap-2">
          <Button variant="secondary">
            <Check className="w-4 h-4 mr-2" />
            Approve
          </Button>
          <Button>
            <DollarSign className="w-4 h-4 mr-2" />
            Process Payment
          </Button>
        </div>
      </StickyActionBar>
    </>
  )
}
