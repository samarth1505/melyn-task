import type { NoticeDto } from '../dto';
import { toNotice } from '../mapper';

const asOf = '2026-12-31T00:00:00.000Z';

const base: NoticeDto = {
  id: 'ntc_0001',
  title: 'Title',
  body: 'Body',
  category: 'general',
  priority: 'normal',
  department: 'Band Office',
  published_at: '2026-12-01T00:00:00Z',
  expires_at: null,
  image_url: null,
};

describe('mapper', () => {
  it('maps snake_case DTO fields to camelCase domain fields', () => {
    const dto: NoticeDto = {
      ...base,
      published_at: '2026-12-01T09:00:00Z',
      expires_at: '2027-01-01T00:00:00Z',
      image_url: 'https://example.com/a.png',
    };
    const notice = toNotice(dto, asOf);
    expect(notice).toMatchObject({
      id: 'ntc_0001',
      publishedAt: '2026-12-01T09:00:00Z',
      expiresAt: '2027-01-01T00:00:00Z',
      imageUrl: 'https://example.com/a.png',
    });
    expect(notice).not.toHaveProperty('published_at');
  });

  it('treats a null expires_at as never-expiring', () => {
    expect(toNotice({ ...base, expires_at: null }, asOf).isExpired).toBe(false);
  });

  it('marks a notice expired when expires_at is before asOf', () => {
    expect(toNotice({ ...base, expires_at: '2026-12-30T00:00:00Z' }, asOf).isExpired).toBe(true);
  });

  it('keeps a notice active when expires_at is after asOf', () => {
    expect(toNotice({ ...base, expires_at: '2027-01-01T00:00:00Z' }, asOf).isExpired).toBe(false);
  });

  it('preserves an empty body', () => {
    expect(toNotice({ ...base, body: '' }, asOf).body).toBe('');
  });
});
