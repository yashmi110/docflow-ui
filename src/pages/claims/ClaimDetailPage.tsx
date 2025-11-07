import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import PageContainer from '@/components/layout/PageContainer'
import StickyActionBar from '@/components/layout/StickyActionBar'
import { ArrowLeft, Check, X, Send } from 'lucide-react'

export default function ClaimDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  return (
    <>
      <PageContainer
        title={`Expense Claim #${id}`}
        description="Expense claim details"
        actions={
          <Button variant="outline" onClick={() => navigate('/claims')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to List
          </Button>
        }
      >
        <Card>
          <CardHeader>
            <CardTitle>Claim Details</CardTitle>
            <CardDescription>View and manage expense claim information</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Claim details for ID: {id}</p>
          </CardContent>
        </Card>
      </PageContainer>

      <StickyActionBar>
        <div className="flex gap-2">
          <Button variant="outline">
            <X className="w-4 h-4 mr-2" />
            Reject
          </Button>
          <Button variant="secondary">
            <Send className="w-4 h-4 mr-2" />
            Submit
          </Button>
          <Button>
            <Check className="w-4 h-4 mr-2" />
            Approve
          </Button>
        </div>
      </StickyActionBar>
    </>
  )
}
