import { User, InvoiceIn, InvoiceOut, ExpenseClaim, Reimbursement } from '@/types'

export type Role = 'ADMIN' | 'FINANCE' | 'MANAGER' | 'EMPLOYEE' | 'VENDOR' | 'CLIENT'

/**
 * Check if user has a specific role
 */
export function hasRole(user: User | null, role: Role): boolean {
  if (!user || !user.roles) return false
  return user.roles.includes(role)
}

/**
 * Check if user has any of the specified roles
 */
export function hasAnyRole(user: User | null, roles: Role[]): boolean {
  if (!user || !user.roles) return false
  return roles.some(role => user.roles.includes(role))
}

/**
 * Check if user has all of the specified roles
 */
export function hasAllRoles(user: User | null, roles: Role[]): boolean {
  if (!user || !user.roles) return false
  return roles.every(role => user.roles.includes(role))
}

/**
 * Check if user can approve an Invoice IN (Payable)
 * Rules:
 * - ADMIN can always approve
 * - FINANCE can approve
 * - MANAGER can approve
 * - If PO approver is specified, only that user can approve (future enhancement)
 */
export function canApproveInvoiceIn(
  user: User | null,
  invoice: InvoiceIn
): { allowed: boolean; reason?: string } {
  if (!user) {
    return { allowed: false, reason: 'You must be logged in' }
  }

  // Check if invoice is in PENDING status
  if (invoice.status !== 'PENDING') {
    return { allowed: false, reason: 'Invoice must be in PENDING status' }
  }

  // ADMIN can always approve
  if (hasRole(user, 'ADMIN')) {
    return { allowed: true }
  }

  // FINANCE can approve
  if (hasRole(user, 'FINANCE')) {
    return { allowed: true }
  }

  // MANAGER can approve
  if (hasRole(user, 'MANAGER')) {
    // Future: Check if this manager is the designated PO approver
    // if (invoice.poApproverId && invoice.poApproverId !== user.id) {
    //   return { allowed: false, reason: 'Only the designated PO approver can approve this invoice' }
    // }
    return { allowed: true }
  }

  return {
    allowed: false,
    reason: 'Only FINANCE, MANAGER, or ADMIN can approve payable invoices',
  }
}

/**
 * Check if user can approve an Invoice OUT (Receivable)
 * Rules:
 * - ADMIN can approve
 * - FINANCE can approve (primary role)
 */
export function canApproveInvoiceOut(
  user: User | null,
  invoice: InvoiceOut
): { allowed: boolean; reason?: string } {
  if (!user) {
    return { allowed: false, reason: 'You must be logged in' }
  }

  // Check if invoice is in PENDING status
  if (invoice.status !== 'PENDING') {
    return { allowed: false, reason: 'Invoice must be in PENDING status' }
  }

  // ADMIN can always approve
  if (hasRole(user, 'ADMIN')) {
    return { allowed: true }
  }

  // Only FINANCE can approve outgoing invoices
  if (hasRole(user, 'FINANCE')) {
    return { allowed: true }
  }

  return {
    allowed: false,
    reason: 'Only FINANCE can approve outgoing invoices',
  }
}

/**
 * Check if user can approve an Expense Claim
 * Rules:
 * - ADMIN can always approve
 * - Claimant's direct manager can approve
 * - User cannot approve their own claim
 */
export function canApproveClaim(
  user: User | null,
  claim: ExpenseClaim
): { allowed: boolean; reason?: string } {
  if (!user) {
    return { allowed: false, reason: 'You must be logged in' }
  }

  // Check if claim is in PENDING status
  if (claim.status !== 'PENDING') {
    return { allowed: false, reason: 'Claim must be in PENDING status' }
  }

  // ADMIN can always approve (even their own claims)
  if (hasRole(user, 'ADMIN')) {
    return { allowed: true }
  }

  // User cannot approve their own claim (except ADMIN)
  if (claim.employeeId === user.email || claim.employeeId === user.id?.toString()) {
    return { allowed: false, reason: 'You cannot approve your own claim' }
  }

  // Manager can approve (assuming they are the claimant's manager)
  if (hasRole(user, 'MANAGER')) {
    // Future: Check if this manager is the claimant's direct manager
    // if (claim.managerId && claim.managerId !== user.id) {
    //   return { allowed: false, reason: 'Only the claimant\'s direct manager can approve this claim' }
    // }
    return { allowed: true }
  }

  return {
    allowed: false,
    reason: 'Only your manager or ADMIN can approve expense claims',
  }
}

/**
 * Check if user can approve a Reimbursement
 * Rules:
 * - ADMIN can approve
 * - FINANCE can approve
 */
export function canApproveReimbursement(
  user: User | null,
  reimbursement: Reimbursement
): { allowed: boolean; reason?: string } {
  if (!user) {
    return { allowed: false, reason: 'You must be logged in' }
  }

  // Check if reimbursement is in PENDING status
  if (reimbursement.status !== 'PENDING') {
    return { allowed: false, reason: 'Reimbursement must be in PENDING status' }
  }

  // ADMIN can always approve
  if (hasRole(user, 'ADMIN')) {
    return { allowed: true }
  }

  // FINANCE can approve
  if (hasRole(user, 'FINANCE')) {
    return { allowed: true }
  }

  return {
    allowed: false,
    reason: 'Only FINANCE or ADMIN can approve reimbursements',
  }
}

/**
 * Check if user can process payment
 * Rules:
 * - ADMIN can pay
 * - FINANCE can pay
 */
export function canPay(
  user: User | null,
  document: { status: string }
): { allowed: boolean; reason?: string } {
  if (!user) {
    return { allowed: false, reason: 'You must be logged in' }
  }

  // Check if document is in APPROVED status
  if (document.status !== 'APPROVED') {
    return { allowed: false, reason: 'Document must be APPROVED before payment' }
  }

  // ADMIN can always pay
  if (hasRole(user, 'ADMIN')) {
    return { allowed: true }
  }

  // FINANCE can pay
  if (hasRole(user, 'FINANCE')) {
    return { allowed: true }
  }

  return {
    allowed: false,
    reason: 'Only FINANCE or ADMIN can process payments',
  }
}

/**
 * Check if user can submit a document
 * Rules:
 * - Document must be in DRAFT status
 * - User must be the owner/creator (for claims and reimbursements)
 */
export function canSubmit(
  user: User | null,
  document: { status: string; employeeId?: string; createdBy?: string }
): { allowed: boolean; reason?: string } {
  if (!user) {
    return { allowed: false, reason: 'You must be logged in' }
  }

  // Check if document is in DRAFT status
  if (document.status !== 'DRAFT') {
    return { allowed: false, reason: 'Only DRAFT documents can be submitted' }
  }

  // ADMIN can submit anything
  if (hasRole(user, 'ADMIN')) {
    return { allowed: true }
  }

  // If document has an owner, check if user is the owner
  if (document.employeeId || document.createdBy) {
    const ownerId = document.employeeId || document.createdBy
    if (ownerId !== user.email && ownerId !== user.id?.toString()) {
      return { allowed: false, reason: 'Only the document owner can submit' }
    }
  }

  return { allowed: true }
}

/**
 * Check if user can reject a document
 * Rules:
 * - Same as approval rules for each document type
 */
export function canReject(
  user: User | null,
  document: { status: string },
  documentType: 'invoice-in' | 'claim'
): { allowed: boolean; reason?: string } {
  if (!user) {
    return { allowed: false, reason: 'You must be logged in' }
  }

  // Check if document is in PENDING status
  if (document.status !== 'PENDING') {
    return { allowed: false, reason: 'Only PENDING documents can be rejected' }
  }

  // ADMIN can always reject
  if (hasRole(user, 'ADMIN')) {
    return { allowed: true }
  }

  // Document-specific rules
  if (documentType === 'invoice-in') {
    if (hasAnyRole(user, ['FINANCE', 'MANAGER'])) {
      return { allowed: true }
    }
    return {
      allowed: false,
      reason: 'Only FINANCE, MANAGER, or ADMIN can reject invoices',
    }
  }

  if (documentType === 'claim') {
    if (hasRole(user, 'MANAGER')) {
      return { allowed: true }
    }
    return {
      allowed: false,
      reason: 'Only your manager or ADMIN can reject claims',
    }
  }

  return { allowed: false, reason: 'Insufficient permissions' }
}

/**
 * Check if user can edit a document
 * Rules:
 * - Document must be in DRAFT status
 * - User must be the owner/creator
 */
export function canEdit(
  user: User | null,
  document: { status: string; employeeId?: string; createdBy?: string }
): { allowed: boolean; reason?: string } {
  if (!user) {
    return { allowed: false, reason: 'You must be logged in' }
  }

  // Only DRAFT documents can be edited
  if (document.status !== 'DRAFT') {
    return { allowed: false, reason: 'Only DRAFT documents can be edited' }
  }

  // ADMIN can edit anything
  if (hasRole(user, 'ADMIN')) {
    return { allowed: true }
  }

  // Check ownership
  if (document.employeeId || document.createdBy) {
    const ownerId = document.employeeId || document.createdBy
    if (ownerId !== user.email && ownerId !== user.id?.toString()) {
      return { allowed: false, reason: 'Only the document owner can edit' }
    }
  }

  return { allowed: true }
}

/**
 * Check if user can delete a document
 * Rules:
 * - Document must be in DRAFT status
 * - User must be the owner/creator or ADMIN
 */
export function canDelete(
  user: User | null,
  document: { status: string; employeeId?: string; createdBy?: string }
): { allowed: boolean; reason?: string } {
  if (!user) {
    return { allowed: false, reason: 'You must be logged in' }
  }

  // Only DRAFT documents can be deleted
  if (document.status !== 'DRAFT') {
    return { allowed: false, reason: 'Only DRAFT documents can be deleted' }
  }

  // ADMIN can delete anything
  if (hasRole(user, 'ADMIN')) {
    return { allowed: true }
  }

  // Check ownership
  if (document.employeeId || document.createdBy) {
    const ownerId = document.employeeId || document.createdBy
    if (ownerId !== user.email && ownerId !== user.id?.toString()) {
      return { allowed: false, reason: 'Only the document owner can delete' }
    }
  }

  return { allowed: true }
}
