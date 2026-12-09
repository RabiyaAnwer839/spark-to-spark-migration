import type { CommunityItem } from './community';

/** Sections that create public things announce them, so Community shows them without a reload. */
const EVENT = 'wonderloop:shared';

export function announceShared(item: CommunityItem) {
  window.dispatchEvent(new CustomEvent<CommunityItem>(EVENT, { detail: item }));
}

export function onShared(fn: (item: CommunityItem) => void) {
  const h = (e: Event) => fn((e as CustomEvent<CommunityItem>).detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}
