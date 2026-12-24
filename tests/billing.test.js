import test from 'node:test';
import assert from 'node:assert';
import { invoiceTotal, fineFor, matchMutation } from '../lib/billing.js';
const inv = (tenant_id, name) => ({ tenant_id, total: 990000, paid: 0, tenants: { name } });
test('total dan denda', () => {
  assert.equal(invoiceTotal(900000, 100, 160), 990000);
  assert.equal(fineFor('2026-12', 5, '2026-12-04'), 0);
  assert.equal(fineFor('2026-11', 5, '2026-12-14'), 100000);
});
test('pencocokan', () => {
  const open = [inv(1, 'Andi Fiktif'), inv(2, 'Budi Fiktif')];
  assert.equal(matchMutation({ sender: 'ANDI FIKTIF', amount: 500000 }, open).type, 'PAY');
  assert.equal(matchMutation({ sender: 'TRF 8812', amount: 990000 }, open).same.length, 2);
  assert.equal(matchMutation({ sender: 'ANDIKA', amount: 990000 }, open).type, 'ASK');
});
