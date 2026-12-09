import { describe, expect, it } from 'vitest';
import { ANONYMOUS, REGIONS, blockCreator, displayName, hideItem, markerSpot, visibleItems, type CommunityItem } from '@/lib/community';

const item = (id: string, by = ANONYMOUS): CommunityItem => ({ kind: 'dream', id, by, text: 'x', created_at: '' });

describe('community rules', () => {
  it('shows Anonymous unless the creator chose to share their name', () => {
    expect(displayName('Rabiya', false)).toBe(ANONYMOUS);
    expect(displayName('Rabiya', true)).toBe('Rabiya');
    expect(displayName('  ', true)).toBe(ANONYMOUS);
  });

  it('places markers only in invented neighborhoods', () => {
    const names = REGIONS.map((r) => r.name);
    for (const id of ['a', 'b', 'c1', '9f2e']) expect(names).toContain(markerSpot(id).region);
  });

  it('hiding removes just that item', () => {
    const p = hideItem({ hidden: [], blocked: [] }, item('1'));
    expect(visibleItems([item('1'), item('2')], p).map((i) => i.id)).toEqual(['2']);
  });

  it('blocking a named creator removes all of their items', () => {
    const p = blockCreator({ hidden: [], blocked: [] }, item('1', 'Mo'));
    expect(visibleItems([item('1', 'Mo'), item('2', 'Mo'), item('3')], p).map((i) => i.id)).toEqual(['3']);
  });

  it('blocking an anonymous creator hides only that item', () => {
    const p = blockCreator({ hidden: [], blocked: [] }, item('1'));
    expect(visibleItems([item('1'), item('2')], p).map((i) => i.id)).toEqual(['2']);
  });
});
