/** Community rules: pure so privacy, anonymity and local safety controls are testable. */

export type ItemKind = 'dream' | 'wish' | 'drawing' | 'postcard' | 'kindness';

export interface CommunityItem {
  kind: ItemKind;
  id: string;
  /** what visitors see as the creator, never an email or account detail */
  by: string;
  text: string;
  created_at: string;
  image?: string;
  color?: string;
  backdrop?: string;
  stamp?: string;
}

export const ANONYMOUS = 'Anonymous';

/** Invented neighborhoods of the Wonder Map, in map coordinates (0–100). No real places. */
export const REGIONS = [
  { name: 'the misty hills', x: 18, y: 30 },
  { name: 'teacup harbor', x: 34, y: 62 },
  { name: 'lantern valley', x: 52, y: 38 },
  { name: 'the sleepy isles', x: 74, y: 66 },
  { name: 'fern hollow', x: 66, y: 22 },
  { name: 'cloud orchard', x: 86, y: 40 },
  { name: 'pebble shore', x: 14, y: 72 },
] as const;

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Each creation gets a made-up neighborhood picked from its id, never from where the creator is. */
export function regionFor(id: string) {
  return REGIONS[hash(id) % REGIONS.length] ?? REGIONS[0];
}

/** A small, stable wobble around the region so markers don't stack. */
export function markerSpot(id: string): { x: number; y: number; region: string } {
  const r = regionFor(id);
  const h = hash(id + '~');
  return { x: r.x + ((h % 9) - 4), y: r.y + (((h >> 4) % 9) - 4), region: r.name };
}

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\uFEFF]/g;

/** Strip invisible control characters, trim, and cap length before persisting or displaying. */
export function cleanTextInput(raw: unknown, maxLength: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(CONTROL_CHARS_RE, '').trim().slice(0, maxLength);
}

/** Normalize a stored public creator name so blank/control-only names fall back to Anonymous. */
export function safePublicName(name: unknown): string {
  const cleaned = cleanTextInput(name, 40);
  return cleaned || ANONYMOUS;
}

/** A name shows only when the creator explicitly chose to share it. */
export function displayName(name: string | null | undefined, shared: boolean): string {
  const n = cleanTextInput(name, 40);
  return shared && n ? n : ANONYMOUS;
}

export interface SafetyPrefs {
  hidden: string[]; // `${kind}:${id}`
  blocked: string[]; // creator names (anonymous items are hidden one by one instead)
}

export function parseStringArray(raw: unknown, maxItems = 500): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is string => typeof v === 'string').slice(0, maxItems);
}

export function parseSafetyPrefs(raw: unknown): SafetyPrefs {
  if (!raw || typeof raw !== 'object') return { hidden: [], blocked: [] };
  const obj = raw as { hidden?: unknown; blocked?: unknown };
  return {
    hidden: parseStringArray(obj.hidden, 500),
    blocked: parseStringArray(obj.blocked, 200),
  };
}

export const itemKey = (i: { kind: ItemKind; id: string }) => `${i.kind}:${i.id}`;

/** Hide one item. */
export const hideItem = (p: SafetyPrefs, i: CommunityItem): SafetyPrefs =>
  p.hidden.includes(itemKey(i)) ? p : { ...p, hidden: [...p.hidden, itemKey(i)] };

/** Block a named creator; an Anonymous creator can't be told apart, so only that item goes. */
export function blockCreator(p: SafetyPrefs, i: CommunityItem): SafetyPrefs {
  if (i.by === ANONYMOUS) return hideItem(p, i);
  return p.blocked.includes(i.by) ? p : { ...p, blocked: [...p.blocked, i.by] };
}

export function visibleItems<T extends CommunityItem>(items: T[], p: SafetyPrefs): T[] {
  return items.filter((i) => !p.hidden.includes(itemKey(i)) && !p.blocked.includes(i.by));
}

/** A visitor's "I felt this" counts once per item from this browser. */
export const feelOnce = (felt: string[], i: { kind: ItemKind; id: string }): string[] | null =>
  felt.includes(itemKey(i)) ? null : [...felt, itemKey(i)];

/** Newest first, across every kind. */
export const byNewest = <T extends { created_at: string }>(items: T[]): T[] =>
  [...items].sort((a, b) => b.created_at.localeCompare(a.created_at));
