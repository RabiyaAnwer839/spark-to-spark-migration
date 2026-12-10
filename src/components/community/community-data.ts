import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ANONYMOUS, byNewest, displayName, type CommunityItem } from '@/lib/community';

/** Everything in these tables is public by design: private creations never leave the visitor's browser. */
export const communityQuery = queryOptions({
  queryKey: ['community'],
  queryFn: async () => {
    const [dreams, wishes, drawings, postcards, notes, reactions] = await Promise.all([
      supabase.from('dreams').select('id,name,name_shared,message,color,created_at').order('created_at', { ascending: false }).limit(18),
      supabase.from('wishes').select('*').order('created_at', { ascending: false }).limit(18),
      supabase.from('shared_drawings').select('*').order('created_at', { ascending: false }).limit(12),
      supabase.from('shared_postcards').select('*').order('created_at', { ascending: false }).limit(12),
      supabase.from('kindness_notes').select('*').order('created_at', { ascending: false }).limit(12),
      supabase.from('reactions').select('*').limit(1000),
    ]);
    const failed = [dreams, wishes, drawings, postcards, notes, reactions].find((r) => r.error);
    if (failed?.error) throw new Error(failed.error.message);

    const items: CommunityItem[] = byNewest([
      ...(dreams.data ?? []).map((d): CommunityItem => ({ kind: 'dream', id: d.id, by: displayName(d.name, d.name_shared), text: d.message, created_at: d.created_at, color: d.color })),
      ...(wishes.data ?? []).map((w): CommunityItem => ({ kind: 'wish', id: w.id, by: w.name || ANONYMOUS, text: w.message, created_at: w.created_at })),
      ...(drawings.data ?? []).map((d): CommunityItem => ({ kind: 'drawing', id: d.id, by: d.name || ANONYMOUS, text: '', image: d.image, created_at: d.created_at })),
      ...(postcards.data ?? []).map((p): CommunityItem => ({ kind: 'postcard', id: p.id, by: p.name || ANONYMOUS, text: p.message, backdrop: p.backdrop, stamp: p.stamp, created_at: p.created_at })),
      ...(notes.data ?? []).map((n): CommunityItem => ({ kind: 'kindness', id: n.id, by: n.sender === 'someone kind' ? ANONYMOUS : n.sender, text: n.message, created_at: n.created_at })),
    ]);
    const counts: Record<string, number> = Object.fromEntries((reactions.data ?? []).map((r) => [`${r.item_kind}:${r.item_id}`, r.count]));
    return { items, counts };
  },
});
