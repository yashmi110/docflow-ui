import { apiClient } from '@/lib/api-client';
import type {
  InvoiceOut,
  CreateInvoiceOutRequest,
  ActionRequest,
  PaymentRequest,
  PageResponse,
  InvoiceOutFilter,
} from '@/types';

class InvoiceOutService {
  async create(data: CreateInvoiceOutRequest): Promise<InvoiceOut> {
    const response = await apiClient.post<InvoiceOut>('/api/invoices/out', data);
    return response.data;
  }

  async getById(id: number): Promise<InvoiceOut> {
    const response = await apiClient.get<InvoiceOut>(`/api/invoices/out/${id}`);
    return response.data;
  }

  async list(params?: { status?: string; page?: number; size?: number }): Promise<PageResponse<InvoiceOut>> {
    const response = await apiClient.get<PageResponse<InvoiceOut>>('/api/invoices/out', { params });
    return response.data;
  }

  async filter(filter: InvoiceOutFilter): Promise<PageResponse<InvoiceOut>> {
    const { page, size, sortBy, sortDir, ...body } = filter;
    const response = await apiClient.post<PageResponse<InvoiceOut>>('/api/invoices/out/filter', body, {
      params: { page, size, sortBy, sortDir },
    });
    return response.data;
  }

  async submit(id: number, data: ActionRequest): Promise<InvoiceOut> {
    const response = await apiClient.post<InvoiceOut>(`/api/invoices/out/${id}/submit`, data);
    return response.data;
  }

  async approve(id: number, data: ActionRequest): Promise<InvoiceOut> {
    const response = await apiClient.post<InvoiceOut>(`/api/invoices/out/${id}/approve`, data);
    return response.data;
  }

  async pay(id: number, data: PaymentRequest): Promise<InvoiceOut> {
    const response = await apiClient.post<InvoiceOut>(`/api/invoices/out/${id}/pay`, data);
    return response.data;
  }
}

export const invoiceOutService = new InvoiceOutService();
