import { describe, expect, it } from 'vitest';

import type { AuditLog } from '../types/audit-log';
import {
  getAuditActorLabel,
  getAuditLogPresentation,
} from './audit-log-presentation';

const baseLog: AuditLog = {
  id: '67e7892c-8ddb-4b63-b99d-bb7f3bf9c4ba',
  entityType: 'CONTRACT_VERSION',
  entityId: '9a988707-c34e-4558-b593-d86ca25abc18',
  action: 'CONTRACT_VERSION_CREATED',
  actorId: '7a6d4551-94a7-4434-9c92-c169726399a7',
  actorType: 'USER',
  actor: {
    id: '7a6d4551-94a7-4434-9c92-c169726399a7',
    fullName: 'Nguyễn Văn An',
    email: 'an@example.com',
  },
  metadata: { versionNumber: 3 },
  createdAt: '2026-09-24T03:00:00.000Z',
};

describe('audit log presentation', () => {
  it('turns a version event into a concise user-facing message', () => {
    expect(getAuditLogPresentation(baseLog)).toEqual({
      title: 'Đã thêm phiên bản 3',
      description: 'Một tài liệu nguồn mới đã được tải lên và kiểm tra hash.',
    });
  });

  it('uses a safe actor label for system events', () => {
    expect(
      getAuditActorLabel({
        ...baseLog,
        actor: null,
        actorId: null,
        actorType: 'SYSTEM',
      }),
    ).toBe('Hệ thống');
  });
});
