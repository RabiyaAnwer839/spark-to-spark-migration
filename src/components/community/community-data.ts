import { queryOptions } from '@tanstack/react-query';
import { hasSupabaseConfig } from '@/lib/supabase-safe';
import { ANONYMOUS, byNewest, cleanTextInput, displayName, safePublicName, type CommunityItem } from '@/lib/community';
import { validateShareableJpeg } from '@/lib/drawing';
import { BACKDROPS, STAMPS, POSTCARD_MAX, type Backdrop, type Stamp } from '@/lib/postcard';

const VALID_BACKDROPS = new Set<string>(BACKDROPS.map((b) => b.id));
const VALID_STAMPS = new Set<string>(STAMPS.map((s) => s.id));

function safeBackdrop(raw: string): Backdrop {
  return VALID_BACKDROPS.has(raw) ? (raw as Backdrop) : 'meadow';
}

function safeStamp(raw: string): Stamp {
  return VALID_STAMPS.has(raw) ? (raw as Stamp) : 'star';
}

/** Everything in these tables is public by design: private creations never leave the visitor's browser. */
export const communityQuery = queryOptions({
  queryKey: ['community'],
  staleTime: 60_000,
  refetchOnWindowFocus: false,
  retry: (failureCount) => hasSupabaseConfig() && failureCount < 2,
  queryFn: async () => {
    if (!hasSupabaseConfig()) {
      throw new Error('Shared square is unavailable because Supabase is not configured.');
    }
    const { supabase } = await import('@/integrations/supabase/client');
    const [dreams, wishes, drawings, postcards, notes, reactions] = await Promise.all([
      supabase.from('dreams').select('id,name,name_shared,message,color,created_at').order('created_at', { ascending: false }).limit(18),
      supabase.from('wishes').select('id,message,name,created_at').order('created_at', { ascending: false }).limit(18),
      supabase.from('shared_drawings').select('id,image,name,created_at').order('created_at', { ascending: false }).limit(12),
      supabase.from('shared_postcards').select('id,backdrop,stamp,message,name,created_at').order('created_at', { ascending: false }).limit(12),
      supabase.from('kindness_notes').select('id,message,sender,created_at').order('created_at', { ascending: false }).limit(12),
      supabase.from('reactions').select('item_kind,item_id,count').limit(1000),
    ]);
    const failed = [dreams, wishes, drawings, postcards, notes, reactions].find((r) => r.error);
    if (failed?.error) throw new Error(failed.error.message);

    const safeDrawings: CommunityItem[] = [];
    for (const d of drawings.data ?? []) {
      const checked = validateShareableJpeg(d.image);
      if (!checked.ok) continue;
      safeDrawings.push({
        kind: 'drawing',
        id: d.id,
        by: safePublicName(d.name),
        text: '',
        image: checked.dataUrl,
        created_at: d.created_at,
      });
    }

    const items: CommunityItem[] = byNewest([
      ...(dreams.data ?? []).map((d): CommunityItem => ({
        kind: 'dream',
        id: d.id,
        by: displayName(d.name, Boolean(d.name_shared)),
        text: cleanTextInput(d.message, 240),
        created_at: d.created_at,
        color: d.color,
      })),
      ...(wishes.data ?? []).map((w): CommunityItem => ({
        kind: 'wish',
        id: w.id,
        by: safePublicName(w.name),
        text: cleanTextInput(w.message, 160),
        created_at: w.created_at,
      })),
      ...safeDrawings,
      ...(postcards.data ?? []).map((p): CommunityItem => ({
        kind: 'postcard',
        id: p.id,
        by: safePublicName(p.name),
        text: cleanTextInput(p.message, POSTCARD_MAX),
        backdrop: safeBackdrop(p.backdrop),
        stamp: safeStamp(p.stamp),
        created_at: p.created_at,
      })),
      ...(notes.data ?? []).map((n): CommunityItem => ({
        kind: 'kindness',
        id: n.id,
        by: n.sender === 'someone kind' ? ANONYMOUS : safePublicName(n.sender),
        text: cleanTextInput(n.message, 180),
        created_at: n.created_at,
      })),
    ]);
    const counts: Record<string, number> = Object.fromEntries(
      (reactions.data ?? []).map((r) => [`${r.item_kind}:${r.item_id}`, Math.max(0, Number(r.count) || 0)]),
    );
    return { items, counts };
  },
});
