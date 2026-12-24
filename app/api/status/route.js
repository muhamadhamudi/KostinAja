import { db, must } from '@/lib/db';
import { askGemma } from '@/lib/gemma';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const result = {};
  const ai = process.env.GEMINI_API_KEY || !process.env.LLM_BASE_URL ? ['GEMINI_API_KEY', 'GEMMA_MODEL'] : ['LLM_BASE_URL', 'LLM_API_KEY', 'LLM_MODEL'];
  const missing = ['SUPABASE_URL', 'SUPABASE_SECRET_KEY', ...ai].filter(k => !process.env[k]);
  result.pengaturan = missing.length ? 'Belum diisi: ' + missing.join(', ') : 'OK';
  try { await must(db().from('rooms').select('id').limit(1)); result.database = 'OK'; }
  catch (e) { result.database = 'Gagal: ' + e.message; }
  if (new URL(req.url).searchParams.has('ai')) {
    try { await askGemma({ contents: [{ role: 'user', parts: [{ text: 'Balas: OK' }] }] }, true); result.gemma = 'OK'; }
    catch (e) { result.gemma = 'Gagal: ' + e.message; }
  }
  return Response.json(result);
}
