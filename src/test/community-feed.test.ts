import { describe, expect, it } from 'vitest';
import { byNewest, feelOnce } from '@/lib/community';

describe('community feed rules', () => {
  it('lets a visitor feel an item only once', () => {
    const first = feelOnce([], { kind: 'wish', id: 'a' });
    expect(first).toEqual(['wish:a']);
    expect(feelOnce(first ?? [], { kind: 'wish', id: 'a' })).toBeNull();
    expect(feelOnce(first ?? [], { kind: 'dream', id: 'a' })).toEqual(['wish:a', 'dream:a']);
  });

  it('shows the newest pieces first', () => {
    const rows = [{ created_at: '2026-01-01' }, { created_at: '2026-03-01' }, { created_at: '2026-02-01' }];
    expect(byNewest(rows).map((r) => r.created_at)).toEqual(['2026-03-01', '2026-02-01', '2026-01-01']);
  });
});
