import { createClient } from '@supabase/supabase-js';

// Strip accidental quotes or spaces that are often included when pasting into Vercel/Netlify
const originalSupabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/['"]/g, '').trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.replace(/['"]/g, '').trim();

if (!originalSupabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables. Check .env file.');
}

// We use a relative API proxy to bypass ISP DNS blocks (e.g. Jio blocking .supabase.co).
// The hosting provider (Vercel/Netlify/Vite) receives this and securely forwards it Server-Side.
const supabaseUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/api/supabase`
    : originalSupabaseUrl;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
