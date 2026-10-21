import { apiClient } from '@/lib/api/api-client';
export type DocumentKind = 'contract' | 'appendix';
export async function changeDocumentLifecycle(
  kind: DocumentKind,
  id: string,
  action: 'cancel' | 'archive' | 'unarchive',
  reason?: string,
): Promise<void> {
  const collection = kind === 'contract' ? 'contracts' : 'appendices';
  await apiClient.post(
    `/${collection}/${id}/${action === 'cancel' ? 'signing/cancel' : action}`,
    action === 'cancel' ? { reason } : undefined,
  );
}
