import { apiClient } from '@/lib/api-client';
import type { AuditLog, PageResponse } from '@/types';

class AuditService {
  async getByDocument(docId: number, params?: { page?: number; size?: number }): Promise<PageResponse<AuditLog>> {
    const response = await apiClient.get<PageResponse<AuditLog>>(`/api/audit-logs/document/${docId}`, { params });
    return response.data;
  }
}

export const auditService = new AuditService();
