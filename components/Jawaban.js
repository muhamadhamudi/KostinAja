// Merapikan teks model: tanda markdown (**, #, -) dibuang dan disusun menjadi paragraf serta daftar.
const clean = t => t.replace(/\*\*|__|`|^#+\s*/g, '').replace(/(^|\s)\*(\S[^*]*)\*/g, '$1$2').trim();
export default function Jawaban({ text }) {
  const out = [];
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim();
    if (!line || /^[-*_|: ]+$/.test(line)) continue;
    const m = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)/);
    if (!m) { out.push({ p: clean(line) }); continue; }
    if (!out.at(-1)?.list) out.push({ list: [] });
    out.at(-1).list.push(clean(m[1]));
  }
  if (!out.length) return <p>Belum ada ringkasan.</p>;
  return <div className="jawab">{out.map((b, i) => b.list
    ? <ul key={i}>{b.list.map((x, j) => <li key={j}>{x}</li>)}</ul>
    : <p key={i}>{b.p}</p>)}</div>;
}
