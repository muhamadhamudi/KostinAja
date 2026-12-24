// Pemanggil AI dengan percobaan ulang dan cadangan:
// 1) GEMMA_MODEL, diulang sekali  2) GEMMA_FALLBACK_MODEL  3) API kompatibel OpenAI (LLM_*), jika diisi
const sleep = ms => new Promise(r => setTimeout(r, ms));

function toOpenAI(body) {
  const messages = [], queue = {};
  let n = 0;
  if (body.systemInstruction) messages.push({ role: 'system', content: body.systemInstruction.parts.map(p => p.text).join('') });
  for (const c of body.contents) {
    if (c.role === 'model') {
      const calls = c.parts.filter(p => p.functionCall);
      const text = c.parts.filter(p => p.text && !p.thought).map(p => p.text).join('');
      const tool_calls = calls.map(p => {
        const id = p.functionCall.id || `call_${n++}`;
        (queue[p.functionCall.name] ??= []).push(id);
        return { id, type: 'function', function: { name: p.functionCall.name, arguments: JSON.stringify(p.functionCall.args || {}) } };
      });
      messages.push({ role: 'assistant', content: text || null, ...(tool_calls.length && { tool_calls }) });
    } else for (const p of c.parts) {
      if (p.functionResponse) messages.push({ role: 'tool', tool_call_id: p.functionResponse.id || queue[p.functionResponse.name]?.shift() || 'call_0', content: JSON.stringify(p.functionResponse.response) });
      else if (p.text) messages.push({ role: 'user', content: p.text });
    }
  }
  const decl = body.tools?.[0]?.functionDeclarations;
  return { model: process.env.LLM_MODEL, messages, ...(decl && { tools: decl.map(d => ({ type: 'function', function: { name: d.name, description: d.description, parameters: d.parameters || { type: 'object', properties: {} } } })) }) };
}

function fromOpenAI(json) {
  const m = json.choices?.[0]?.message;
  if (!m) return null;
  const parts = [];
  if (m.content) parts.push({ text: m.content });
  for (const t of m.tool_calls || []) {
    let args = {};
    try { args = JSON.parse(t.function.arguments || '{}'); } catch {}
    parts.push({ functionCall: { name: t.function.name, id: t.id, args } });
  }
  return { role: 'model', parts };
}

async function call(a, body) {
  const oa = a.type === 'oa';
  const url = oa ? `${process.env.LLM_BASE_URL.replace(/\/+$/, '')}/chat/completions` : `https://generativelanguage.googleapis.com/v1beta/models/${a.model}:generateContent`;
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(oa ? { authorization: `Bearer ${process.env.LLM_API_KEY}` } : { 'x-goog-api-key': process.env.GEMINI_API_KEY }) },
      body: JSON.stringify(oa ? toOpenAI(body) : body),
      signal: AbortSignal.timeout(+process.env.LLM_TIMEOUT_MS || 45000),
    });
  } catch (e) { return { error: 'AI tidak terjangkau: ' + e.message }; }
  if (res.ok) {
    const json = await res.json().catch(() => ({}));
    const content = oa ? fromOpenAI(json) : json.candidates?.[0]?.content;
    return content?.parts ? { content } : { error: 'AI tidak memberi jawaban' };
  }
  return { status: res.status, error: `AI gagal (${res.status}): ${(await res.text()).slice(0, 200)}` };
}

export async function askGemma(body, quick = false) {
  const models = process.env.GEMINI_API_KEY ? [process.env.GEMMA_MODEL, process.env.GEMMA_FALLBACK_MODEL || 'gemma-4-31b-it'].filter((m, i, l) => m && l.indexOf(m) === i) : [];
  const plan = [];
  models.forEach((model, i) => { plan.push({ type: 'gemini', model }); if (i === 0) plan.push({ type: 'gemini', model, wait: 3000 }); });
  if (process.env.LLM_BASE_URL && process.env.LLM_API_KEY) { if (process.env.LLM_FIRST === '1') plan.unshift({ type: 'oa' }); else plan.push({ type: 'oa' }); }
  let last = { error: 'AI belum diatur: isi GEMINI_API_KEY dan GEMMA_MODEL di .env.local' };
  for (const a of quick ? plan.slice(0, 1) : plan) {
    if (a.wait) await sleep(a.wait);
    const r = await call(a, body);
    if (r.content) return r.content;
    last = r;
  }
  if (last.status === 503 || last.status === 429) throw new Error(`Gemma sedang ramai (kode ${last.status}). Kocin sudah mencoba beberapa kali. Coba lagi dalam beberapa detik.`);
  throw new Error(last.error);
}
