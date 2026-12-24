'use client';
import { useData } from '@/lib/useData';
import { Chip, Skel } from '@/components/ui';
export default function Riwayat() {
  const { data } = useData();
  if (!data) return <Skel />;
  return <><h1>Jejak Kocin</h1>{data.runs.length === 0 && <p className="muted">Belum ada perintah.</p>}
    {data.runs.map(r => <details key={r.id} className="card"><summary><span><b>{r.prompt}</b><small>{new Date(r.created_at).toLocaleString('id-ID')}</small></span><Chip c={r.status === 'DONE' ? 'mint' : r.status === 'FAILED' ? 'peach' : 'lilac'}>{r.status === 'DONE' ? 'Selesai' : r.status === 'FAILED' ? 'Gagal' : 'Berjalan'}</Chip></summary>
      <p className="pre">{r.summary}</p>{data.proposals.filter(p => p.run_id === r.id).map(p => <p key={p.id}><Chip c={p.status === 'EXECUTED' ? 'mint' : p.status === 'REJECTED' ? 'peach' : 'butter'}>{p.status === 'EXECUTED' ? 'Disetujui' : p.status === 'REJECTED' ? 'Ditolak' : 'Menunggu'}</Chip> {p.reason}</p>)}
      <pre className="mono">{data.logs.filter(l => l.run_id === r.id).map(l => `${l.tool} -> ${JSON.stringify(l.output)}`).join('\n')}</pre></details>)}</>;
}
