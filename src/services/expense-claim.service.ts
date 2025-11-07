import { apiClient } from '@/lib/api-client';
import type {
  ExpenseClaim,
  CreateExpenseClaimRequest,
  ActionRequest,
  PageResponse,
  ExpenseClaimFilter,
} from '@/types';

class ExpenseClaimService {
  async create(data: CreateExpenseClaimRequest): Promise<ExpenseClaim> {
    const response = await apiClient.post<ExpenseClaim>('/api/claims', data);
    return response.data;
  }

  async getById(id: number): Promise<ExpenseClaim> {
    const response = await apiClient.get<ExpenseClaim>(`/api/claims/${id}`);
    return response.data;
  }

  async list(params?: { status?: string; page?: number; size?: number }): Promise<PageResponse<ExpenseClaim>> {
    const response = await apiClient.get<PageResponse<ExpenseClaim>>('/api/claims', { params });
    return response.data;
  }

  async filter(filter: ExpenseClaimFilter): Promise<PageResponse<ExpenseClaim>> {
    const { page, size, sortBy, sortDir, ...body } = filter;
    const response = await apiClient.post<PageResponse<ExpenseClaim>>('/api/claims/filter', body, {
      params: { page, size, sortBy, sortDir },
    });
    return response.data;
  }

  async submit(id: number, data: ActionRequest): Promise<ExpenseClaim> {
    const response = await apiClient.post<ExpenseClaim>(`/api/claims/${id}/submit`, data);
    return response.data;
  }

  async approve(id: number, data: ActionRequest): Promise<ExpenseClaim> {
    const response = await apiClient.post<ExpenseClaim>(`/api/claims/${id}/approve`, data);
    return response.data;
  }

  async reject(id: number, data: ActionRequest): Promise<ExpenseClaim> {
    const response = await apiClient.post<ExpenseClaim>(`/api/claims/${id}/reject`, data);
    return response.data;
  }
}

export const expenseClaimService = new ExpenseClaimService();
