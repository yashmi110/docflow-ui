import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ProtectedRoute } from './lib/auth'
import LoginPage from './pages/LoginPage'
import AppLayout from './components/layout/AppLayout'
import DashboardPage from './pages/DashboardPage'

// Invoice IN pages
import InvoicesInListPage from './pages/invoices-in/InvoicesInListPage'
import InvoiceInDetailPage from './pages/invoices-in/InvoiceInDetailPage'
import CreateInvoiceInPage from './pages/invoices-in/CreateInvoiceInPage'

// Invoice OUT pages
import InvoicesOutListPage from './pages/invoices-out/InvoicesOutListPage'
import InvoiceOutDetailPage from './pages/invoices-out/InvoiceOutDetailPage'
import CreateInvoiceOutPage from './pages/invoices-out/CreateInvoiceOutPage'

// Claims pages
import ClaimsListPage from './pages/claims/ClaimsListPage'
import ClaimDetailPage from './pages/claims/ClaimDetailPage'

// Reimbursements pages
import ReimbursementsListPage from './pages/reimbursements/ReimbursementsListPage'
import ReimbursementDetailPage from './pages/reimbursements/ReimbursementDetailPage'

// Audit page
import AuditDetailPage from './pages/audit/AuditDetailPage'

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* Public route */}
          <Route path="/login" element={<LoginPage />} />
          
          {/* Protected routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            
            {/* Invoices IN routes */}
            <Route path="invoices/in" element={<InvoicesInListPage />} />
            <Route path="invoices/in/new" element={<CreateInvoiceInPage />} />
            <Route path="invoices/in/:id" element={<InvoiceInDetailPage />} />
            
            {/* Invoices OUT routes */}
            <Route path="invoices/out" element={<InvoicesOutListPage />} />
            <Route path="invoices/out/new" element={<CreateInvoiceOutPage />} />
            <Route path="invoices/out/:id" element={<InvoiceOutDetailPage />} />
            
            {/* Claims routes */}
            <Route path="claims" element={<ClaimsListPage />} />
            <Route path="claims/:id" element={<ClaimDetailPage />} />
            
            {/* Reimbursements routes */}
            <Route path="reimbursements" element={<ReimbursementsListPage />} />
            <Route path="reimbursements/:id" element={<ReimbursementDetailPage />} />
            
            {/* Audit route */}
            <Route path="audit/:docId" element={<AuditDetailPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </>
  )
}

export default App
