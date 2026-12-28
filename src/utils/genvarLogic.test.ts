import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generate400Badges,
  formatRupiah,
  formatCompactNumber,
  validateWithdrawal,
  validateProductInput,
  computeCartTotals,
  computePatternMatch,
  getSmartChatReply,
  safeUrl,
} from './genvarLogic';

test('generate400Badges creates exactly 400 unique badges', () => {
  const badges = generate400Badges();
  assert.equal(badges.length, 400);
  const uniqueIds = new Set(badges.map((b) => b.id));
  assert.equal(uniqueIds.size, 400);
  const groups = new Set(badges.map((b) => b.colorGroup));
  assert.equal(groups.size, 20);
});

test('formatRupiah and formatCompactNumber format Indonesian values cleanly', () => {
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(formatRupiah(1500000), 'Rp 1.500.000');
  assert.equal(formatCompactNumber(850), '850');
  assert.equal(formatCompactNumber(12500), '12.5rb');
  assert.equal(formatCompactNumber(2400000), '2.4jt');
});

test('validateWithdrawal enforces account, name, min amount, and balance', () => {
  assert.equal(
    validateWithdrawal({
      methodId: '',
      accountNumber: '12345678',
      accountName: 'Budi',
      amount: 50000,
      balance: 200000,
    }).valid,
    false
  );
  assert.equal(
    validateWithdrawal({
      methodId: 'bca',
      accountNumber: '123',
      accountName: 'Budi',
      amount: 50000,
      balance: 200000,
    }).valid,
    false
  );
  assert.equal(
    validateWithdrawal({
      methodId: 'bca',
      accountNumber: '12345678',
      accountName: 'Budi',
      amount: 5000,
      balance: 200000,
    }).valid,
    false
  );
  assert.equal(
    validateWithdrawal({
      methodId: 'bca',
      accountNumber: '12345678',
      accountName: 'Budi',
      amount: 500000,
      balance: 200000,
    }).valid,
    false
  );
  assert.equal(
    validateWithdrawal({
      methodId: 'bca',
      accountNumber: '8820192831',
      accountName: 'Nabila Rahmawati',
      amount: 150000,
      balance: 200000,
    }).valid,
    true
  );
});

test('validateProductInput enforces title, price, stock, and category', () => {
  assert.equal(validateProductInput({ title: 'ab', price: 10000, stock: 5, category: 'Tech' }).valid, false);
  assert.equal(validateProductInput({ title: 'Headset Pro', price: 500, stock: 5, category: 'Tech' }).valid, false);
  assert.equal(validateProductInput({ title: 'Headset Pro', price: 50000, stock: 0, category: 'Tech' }).valid, false);
  assert.equal(validateProductInput({ title: 'Headset Pro', price: 50000, stock: 10, category: 'Tech' }).valid, true);
});

test('computeCartTotals calculates subtotal, savings, and item count', () => {
  const result = computeCartTotals([
    {
      qty: 2,
      product: {
        id: 'p1',
        title: 'Item A',
        seller: 'Seller',
        sellerBadgeId: 'badge-001',
        price: 100000,
        originalPrice: 150000,
        stock: 10,
        sold: 5,
        rating: 4.9,
        reviewCount: 10,
        category: 'Tech',
        description: 'Desc',
        gradient: ['#047857', '#0f172a'],
        iconKey: 'cpu',
      },
    },
  ]);
  assert.equal(result.subtotal, 200000);
  assert.equal(result.originalTotal, 300000);
  assert.equal(result.savings, 100000);
  assert.equal(result.itemCount, 2);
});

test('computePatternMatch validates 3x3 pattern sequences', () => {
  assert.equal(computePatternMatch([0, 1, 2], [0, 1, 2]), false); // < 4 dots
  assert.equal(computePatternMatch([0, 1, 2, 5], []), true); // any >= 4 when unset
  assert.equal(computePatternMatch([0, 1, 2, 5], [0, 1, 2, 5]), true);
  assert.equal(computePatternMatch([0, 1, 4, 7], [0, 1, 2, 5]), false);
});

test('getSmartChatReply and safeUrl behave safely', () => {
  const reply = getSmartChatReply('Halo, cek harga toko', 'Raka');
  assert.ok(reply.length > 10);
  assert.equal(safeUrl('javascript:alert(1)'), null);
  assert.equal(safeUrl('genvarword.id'), 'https://genvarword.id/');
});
