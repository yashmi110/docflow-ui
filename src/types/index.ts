// User and Authentication Types
export interface User {
  id: number;
  email: string;
  name: string;
  roles: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  type: string;
  email: string;
  name: string;
  roles: string[];
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
}

// Common Types
export type DocumentStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID';
export type PaymentMethod = 'BANK' | 'CASH' | 'CHECK' | 'CARD';
export type PaymentDirection = 'INBOUND' | 'OUTBOUND';

// Invoice Types
export interface InvoiceIn {
  id: number;
  vendorId: number;
  vendorName?: string;
  poHeaderId?: number;
  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  subtotal: number;
  tax: number;
  total: number;
  status: DocumentStatus;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface InvoiceOut {
  id: number;
  clientId: number;
  clientName?: string;
  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  subtotal: number;
  tax: number;
  total: number;
  status: DocumentStatus;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateInvoiceInRequest {
  vendorId: number;
  poHeaderId?: number;
  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  subtotal: number;
  tax: number;
  total: number;
}

export interface CreateInvoiceOutRequest {
  clientId: number;
  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  subtotal: number;
  tax: number;
  total: number;
}

// Expense Claim Types
export interface ExpenseClaimItem {
  id?: number;
  description: string;
  date: string;
  category: string;
  amount: number;
}

export interface ExpenseClaim {
  id: number;
  employeeId: number;
  employeeName?: string;
  claimDate: string;
  currency: string;
  total: number;
  status: DocumentStatus;
  items: ExpenseClaimItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateExpenseClaimRequest {
  claimDate: string;
  currency: string;
  items: Omit<ExpenseClaimItem, 'id'>[];
}

// Reimbursement Types
export interface Reimbursement {
  id: number;
  expenseClaimId: number;
  employeeId: number;
  employeeName?: string;
  requestedDate: string;
  currency: string;
  total: number;
  status: DocumentStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateReimbursementRequest {
  expenseClaimId: number;
  requestedDate: string;
  currency: string;
  total: number;
}

// Payment Types
export interface PaymentRequest {
  method: PaymentMethod;
  amount: number;
  paidAt: string;
  reference: string;
  note?: string;
}

// Action Types
export interface ActionRequest {
  note?: string;
}

// File Types
export interface DocumentFile {
  id: number;
  fileName: string;
  fileSize: number;
  contentType: string;
  uploadedBy: string;
  uploadedAt: string;
}

// Audit Log Types
export interface AuditLog {
  id: number;
  documentId: number;
  action: string;
  performedBy: string;
  performedAt: string;
  note?: string;
  oldStatus?: string;
  newStatus?: string;
}

// Pagination Types
export interface PageRequest {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

// Filter Types
export interface InvoiceInFilter extends PageRequest {
  status?: DocumentStatus;
  vendorId?: number;
  dateFrom?: string;
  dateTo?: string;
  amountMin?: number;
  amountMax?: number;
  currency?: string;
  invoiceNo?: string;
}

export interface InvoiceOutFilter extends PageRequest {
  status?: DocumentStatus;
  clientId?: number;
  dateFrom?: string;
  dateTo?: string;
  amountMin?: number;
  amountMax?: number;
  currency?: string;
}

export interface ExpenseClaimFilter extends PageRequest {
  status?: DocumentStatus;
  employeeId?: number;
  claimDateFrom?: string;
  claimDateTo?: string;
}

export interface ReimbursementFilter extends PageRequest {
  status?: DocumentStatus;
  employeeId?: number;
  requestedDateFrom?: string;
  requestedDateTo?: string;
}
