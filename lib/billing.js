export const RATE = 1500;
export const invoiceTotal = (rent, start, end) => rent + (end - start) * RATE;
export function fineFor(period, dueDay, today) {
  const late = Math.floor((Date.parse(today) - Date.parse(`${period}-${String(dueDay).padStart(2, '0')}`)) / 86400000);
  return Math.min(Math.max(late, 0) * 10000, 100000);
}
export function matchMutation(m, open) {
  const sender = m.sender.toUpperCase().split(/\W+/);
  const named = open.filter(i => sender.includes(i.tenants.name.split(' ')[0].toUpperCase()));
  const one = new Set(named.map(i => i.tenant_id)).size === 1;
  if (one && m.amount <= named[0].total - named[0].paid) return { type: 'PAY', invoice: named[0] };
  return { type: 'ASK', same: open.filter(i => i.total - i.paid === m.amount) };
}
