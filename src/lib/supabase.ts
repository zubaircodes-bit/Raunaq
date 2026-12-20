import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigError = (!url || !anonKey)
  ? 'Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Set them in your hosting provider environment variables (not only in a local .env file).'
  : null;

function buildClient(): SupabaseClient {
  if (!url || !anonKey) {
    // Import-safe: never call createClient with empty credentials. Any module that
    // uses supabase at runtime gets a clear error instead of a silent crash.
    return new Proxy({}, {
      get: () => {
        throw new Error(supabaseConfigError ?? 'Missing Supabase configuration.');
      },
    }) as SupabaseClient;
  }
  return createClient(url, anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });
}

export const supabase: SupabaseClient = buildClient();
