import { apiClient } from '@/lib/api-client';
import type {
  InvoiceIn,
  CreateInvoiceInRequest,
  ActionRequest,
  PaymentRequest,
  PageResponse,
  InvoiceInFilter,
} from '@/types';

class InvoiceInService {
  async create(data: CreateInvoiceInRequest): Promise<InvoiceIn> {
    const response = await apiClient.post<InvoiceIn>('/api/invoices/in', data);
    return response.data;
  }

  async getById(id: number): Promise<InvoiceIn> {
    const response = await apiClient.get<InvoiceIn>(`/api/invoices/in/${id}`);
    return response.data;
  }

  async list(params?: { status?: string; page?: number; size?: number; sortBy?: string; sortDir?: string }): Promise<PageResponse<InvoiceIn>> {
    const response = await apiClient.get<PageResponse<InvoiceIn>>('/api/invoices/in', { params });
    return response.data;
  }

  async filter(filter: InvoiceInFilter): Promise<PageResponse<InvoiceIn>> {
    const { page, size, sortBy, sortDir, ...body } = filter;
    const response = await apiClient.post<PageResponse<InvoiceIn>>('/api/invoices/in/filter', body, {
      params: { page, size, sortBy, sortDir },
    });
    return response.data;
  }

  async update(id: number, data: CreateInvoiceInRequest): Promise<InvoiceIn> {
    const response = await apiClient.put<InvoiceIn>(`/api/invoices/in/${id}`, data);
    return response.data;
  }

  async submit(id: number, data: ActionRequest): Promise<InvoiceIn> {
    const response = await apiClient.post<InvoiceIn>(`/api/invoices/in/${id}/submit`, data);
    return response.data;
  }

  async approve(id: number, data: ActionRequest): Promise<InvoiceIn> {
    const response = await apiClient.post<InvoiceIn>(`/api/invoices/in/${id}/approve`, data);
    return response.data;
  }

  async reject(id: number, data: ActionRequest): Promise<InvoiceIn> {
    const response = await apiClient.post<InvoiceIn>(`/api/invoices/in/${id}/reject`, data);
    return response.data;
  }

  async pay(id: number, data: PaymentRequest): Promise<InvoiceIn> {
    const response = await apiClient.post<InvoiceIn>(`/api/invoices/in/${id}/pay`, data);
    return response.data;
  }
}

export const invoiceInService = new InvoiceInService();
