import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase client initialized strictly from environment variables.
 * Uses only the public anon/publishable key (never service_role).
 */
const SUPABASE_URL =
  import.meta.env.SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY =
  import.meta.env.SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const SITE_ID =
  import.meta.env.NEXT_PUBLIC_SITE_ID || 'b88e5f09-34c7-4b38-a9f2-7ed467ae5f7f';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

console.log('Supabase env check:', {
  SUPABASE_URL: Boolean(SUPABASE_URL),
  SUPABASE_ANON_KEY: Boolean(SUPABASE_ANON_KEY),
});

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
