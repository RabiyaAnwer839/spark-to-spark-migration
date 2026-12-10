/**
 * Checks whether Supabase environment variables are present in the current runtime
 * (either Vite client env vars or Node SSR process.env) without throwing.
 */
export function hasSupabaseConfig(): boolean {
  const viteUrl =
    typeof import.meta !== "undefined" && import.meta.env
      ? import.meta.env["VITE_SUPABASE_URL"]
      : undefined;
  const viteKey =
    typeof import.meta !== "undefined" && import.meta.env
      ? import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]
      : undefined;

  const nodeUrl = typeof process !== "undefined" ? process.env["SUPABASE_URL"] : undefined;
  const nodeKey =
    typeof process !== "undefined" ? process.env["SUPABASE_PUBLISHABLE_KEY"] : undefined;

  return Boolean((viteUrl || nodeUrl) && (viteKey || nodeKey));
}
