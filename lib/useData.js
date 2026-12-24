'use client';
import { toast } from './toast';
import { useCallback, useEffect, useState } from 'react';
export function useData() {
  const [data, setData] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const x = await fetch('/api/data').then(r => r.json()).catch(() => ({ error: 'Server tidak merespons' }));
    x.error ? setError(x.error) : setData(x);
  }, []);
  useEffect(() => { load(); }, []);
  useEffect(() => { document.body.classList.toggle('is-busy', busy); return () => document.body.classList.remove('is-busy'); }, [busy]);
  const send = async (url, body) => {
    setBusy(true); setError('');
    const x = await fetch(url, { method: 'POST', body: JSON.stringify(body) }).then(r => r.json()).catch(() => ({ error: 'Server tidak merespons' }));
    await load(); setBusy(false);
    if (x.error) { setError(x.error); toast(x.error, 'err'); }
    return x;
  };
  return { data, error, busy, send, reload: load };
}
