import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Guard against invalid/placeholder URL
export const isConfigured = supabaseUrl.startsWith('http') && supabaseAnonKey.length > 20;

export const supabase = isConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;
