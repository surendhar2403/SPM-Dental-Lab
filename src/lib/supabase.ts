import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Supabase is used only when explicitly switched on and fully configured. */
export const isSupabaseEnabled =
  process.env.NEXT_PUBLIC_USE_SUPABASE === "true" && Boolean(url) && Boolean(anonKey);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseEnabled) return null;
  if (!client) client = createClient(url as string, anonKey as string);
  return client;
}
