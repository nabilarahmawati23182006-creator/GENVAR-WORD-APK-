import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GENMART_100_DOMAINS,
  GENMART_11_RBAC_ROLES,
  GENMART_44_SECTORS,
  GENMART_DB_ENTITIES,
  INITIAL_VOUCHERS,
  ORDER_26_STATUSES,
  PACKAGING_16_STEPS,
  TRACKING_15_STAGES,
  buildAll5000Capabilities,
  calcProductMargin,
  calcVolumetricWeightKg,
  computeGenmartCheckout,
  getGenmartCapCounts,
  paginateGenmart,
  resolvePaymentState,
} from './genmartUltimateData.ts';

test('GENMART registry has exactly 100 domains x 50 = 5000 unique capabilities with honest statuses', () => {
  assert.equal(GENMART_100_DOMAINS.length, 100);
  const caps = buildAll5000Capabilities();
  assert.equal(caps.length, 5000);
  const ids = new Set(caps.map((c) => c.id));
  assert.equal(ids.size, 5000);
  const counts = getGenmartCapCounts(caps);
  assert.equal(counts.total, 5000);
  assert.ok(counts.AKTIF > 0 && counts.AKTIF < 150, `expected honest AKTIF count, got ${counts.AKTIF}`);
  assert.ok(counts.BELUM_TERHUBUNG > 0, 'external API domains must be marked BELUM_TERHUBUNG');
  assert.equal(counts.AKTIF + counts.DALAM_PENGEMBANGAN + counts.BELUM_TERHUBUNG, 5000);
});

test('GENMART operational registries match blueprint exact counts', () => {
  assert.ok(GENMART_44_SECTORS.length >= 44);
  assert.equal(ORDER_26_STATUSES.length, 26);
  assert.equal(PACKAGING_16_STEPS.length, 16);
  assert.equal(TRACKING_15_STAGES.length, 15);
  assert.equal(GENMART_11_RBAC_ROLES.length, 11);
  assert.ok(GENMART_DB_ENTITIES.length >= 32);
});

test('computeGenmartCheckout calculates shipping, protection, vouchers and honest payment state', () => {
  const shippingVoucher = INITIAL_VOUCHERS.find((v) => v.type === 'shipping')!;
  const res = computeGenmartCheckout({
    subtotal: 100000,
    protectionEnabled: true,
    shippingFee: 15000,
    voucher: shippingVoucher,
    promoDiscount: 5000,
  });
  assert.equal(res.protectionFee, 2000);
  assert.equal(res.shippingDiscount, 15000);
  assert.equal(res.totalSavings, 20000);
  assert.equal(res.total, 100000 + 2000 + 15000 - 15000 - 5000);

  assert.equal(resolvePaymentState('COD'), 'COD_DIKONFIRMASI');
  assert.equal(resolvePaymentState('Saldo Koin GN'), 'TERKONFIRMASI_LOKAL');
  assert.equal(resolvePaymentState('Transfer Bank'), 'MENUNGGU_PEMBAYARAN');
});

test('volumetric weight, product margin, and pagination helpers work accurately', () => {
  assert.equal(calcVolumetricWeightKg(30, 20, 10), 1);
  const margin = calcProductMargin(60000, 100000);
  assert.equal(margin.profit, 40000);
  assert.equal(margin.marginPct, 40);

  const page = paginateGenmart([1, 2, 3, 4, 5], 9, 2);
  assert.equal(page.page, 3);
  assert.deepEqual(page.items, [5]);
});
