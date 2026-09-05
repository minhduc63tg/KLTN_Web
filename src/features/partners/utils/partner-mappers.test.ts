import { describe, expect, it } from 'vitest';

import type { Partner } from '../types/partner';
import {
  toCreatePartnerPayload,
  toUpdatePartnerPayload,
} from './partner-mappers';

const partner: Partner = {
  id: 'partner-id',
  ownerId: 'owner-id',
  name: 'Existing Partner',
  email: 'contact@example.com',
  phone: '+84901234567',
  address: 'Old address',
  createdAt: '2026-09-05T00:00:00.000Z',
  updatedAt: '2026-09-05T00:00:00.000Z',
};

describe('partner payload mappers', () => {
  it('omits empty optional fields when creating', () => {
    expect(
      toCreatePartnerPayload({
        name: ' Partner ',
        email: '',
        phone: '',
        address: '',
      }),
    ).toEqual({ name: 'Partner' });
  });

  it('maps cleared optional fields to null when updating', () => {
    expect(
      toUpdatePartnerPayload(
        { name: partner.name, email: '', phone: '', address: '' },
        partner,
      ),
    ).toEqual({ email: null, phone: null, address: null });
  });

  it('returns null when nothing changed', () => {
    expect(
      toUpdatePartnerPayload(
        {
          name: partner.name,
          email: partner.email ?? '',
          phone: partner.phone ?? '',
          address: partner.address ?? '',
        },
        partner,
      ),
    ).toBeNull();
  });
});
