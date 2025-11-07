import { apiClient } from '@/lib/api-client';
import type {
  Reimbursement,
  CreateReimbursementRequest,
  ActionRequest,
  PaymentRequest,
  PageResponse,
  ReimbursementFilter,
} from '@/types';

class ReimbursementService {
  async create(data: CreateReimbursementRequest): Promise<Reimbursement> {
    const response = await apiClient.post<Reimbursement>('/api/reimbursements', data);
    return response.data;
  }

  async getById(id: number): Promise<Reimbursement> {
    const response = await apiClient.get<Reimbursement>(`/api/reimbursements/${id}`);
    return response.data;
  }

  async list(params?: { status?: string; page?: number; size?: number }): Promise<PageResponse<Reimbursement>> {
    const response = await apiClient.get<PageResponse<Reimbursement>>('/api/reimbursements', { params });
    return response.data;
  }

  async filter(filter: ReimbursementFilter): Promise<PageResponse<Reimbursement>> {
    const { page, size, sortBy, sortDir, ...body } = filter;
    const response = await apiClient.post<PageResponse<Reimbursement>>('/api/reimbursements/filter', body, {
      params: { page, size, sortBy, sortDir },
    });
    return response.data;
  }

  async approve(id: number, data: ActionRequest): Promise<Reimbursement> {
    const response = await apiClient.post<Reimbursement>(`/api/reimbursements/${id}/approve`, data);
    return response.data;
  }

  async pay(id: number, data: PaymentRequest): Promise<Reimbursement> {
    const response = await apiClient.post<Reimbursement>(`/api/reimbursements/${id}/pay`, data);
    return response.data;
  }
}

export const reimbursementService = new ReimbursementService();
