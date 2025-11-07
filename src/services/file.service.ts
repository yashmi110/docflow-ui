import { apiClient } from '@/lib/api-client';
import type { DocumentFile } from '@/types';

class FileService {
  async upload(docId: number, file: File): Promise<DocumentFile> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post<DocumentFile>(`/api/docs/${docId}/files`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async list(docId: number): Promise<DocumentFile[]> {
    const response = await apiClient.get<DocumentFile[]>(`/api/docs/${docId}/files`);
    return response.data;
  }

  async download(docId: number, fileId: number): Promise<Blob> {
    const response = await apiClient.get(`/api/docs/${docId}/files/${fileId}`, {
      responseType: 'blob',
    });
    return response.data;
  }

  async delete(docId: number, fileId: number): Promise<void> {
    await apiClient.delete(`/api/docs/${docId}/files/${fileId}`);
  }
}

export const fileService = new FileService();
