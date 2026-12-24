import { askGemma } from './gemma.js';
import { declarations, handlers } from './tools.js';
import { db, must } from './db.js';

export async function runAgent(runId, prompt) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
  const system = `Kamu Kocin, agen pengelola kos yang ramah. Hari ini ${today}. Jawab dalam Bahasa Indonesia, singkat dan jelas.
Pemilik boleh memberi perintah bebas: bertanya, meminta ringkasan, menyusun pesan, atau menyiapkan tindakan.
Aturan:
1. Untuk pertanyaan, ambil data dengan query_data atau get_summary. Jangan mengarang data atau angka.
2. Kamu tidak bisa mengubah data langsung. Perubahan apa pun dibuat lewat tool propose_*, lalu pemilik menyetujuinya.
3. Tagihan bulanan: create_invoice_drafts, lalu match_payments. Denda, cicilan, dan pengingat hanya jika diminta.
4. Jika permintaan di luar pengelolaan kos atau datanya kurang, jelaskan singkat dan tanyakan.
5. Setelah selesai, rangkum hasilnya dalam beberapa kalimat.`;
  const contents = [{ role: 'user', parts: [{ text: prompt }] }];
  for (let turn = 0; turn < 10; turn++) {
    const content = await askGemma({ systemInstruction: { parts: [{ text: system }] }, contents, tools: [{ functionDeclarations: declarations }] });
    contents.push(content);
    const calls = content.parts.filter(p => p.functionCall);
    if (!calls.length) {
      const summary = content.parts.filter(p => p.text && !p.thought).map(p => p.text).join('');
      await must(db().from('agent_runs').update({ status: 'DONE', summary: summary.trim() || 'Beres! Cek Kotak Setuju untuk melihat usulan Kocin.' }).eq('id', runId));
      return;
    }
    const parts = [];
    for (const { functionCall: { name, id, args = {} } } of calls) {
      let result;
      try {
        if (!Object.hasOwn(handlers, name)) throw new Error('Tool tidak ada');
        result = await handlers[name](args, runId);
      } catch (e) { result = { error: e.message }; }
      await must(db().from('tool_logs').insert({ run_id: runId, tool: name, input: args, output: result }));
      parts.push({ functionResponse: { name, ...(id && { id }), response: { result } } });
    }
    contents.push({ role: 'user', parts });
  }
  await must(db().from('agent_runs').update({ status: 'DONE', summary: 'Kocin sudah selesai memproses. Cek Kotak Setuju untuk melihat usulannya.' }).eq('id', runId));
}
