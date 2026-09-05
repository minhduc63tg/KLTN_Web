import { apiClient } from '@/lib/api/api-client';

import type { FileHashResult } from '../types/file-hash';

export async function hashDocumentFile(file: File): Promise<FileHashResult> {
  const formData = new FormData();
  formData.append('file', file, file.name);

  const { data } = await apiClient.post<FileHashResult>(
    '/hashing/file',
    formData,
  );
  return data;
}
