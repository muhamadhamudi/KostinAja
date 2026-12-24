import { createClient } from '@supabase/supabase-js';
export const db = () => createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
export async function must(query) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}
