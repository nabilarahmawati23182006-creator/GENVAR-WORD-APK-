import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateProfileUpdate,
  validateWalletTx,
  validatePinFormat,
  maskAccountNumber,
  validateQrTargetUrl,
  detectSwipeDirection,
  computeWalletSummary,
  PAYMENT_GATEWAYS,
} from './profileWalletHelpers.ts';
import { filterLanguages, getUiDict } from '../data/languages.ts';

test('validateProfileUpdate rejects invalid/duplicate usernames and accepts clean input', () => {
  const dup = validateProfileUpdate({
    name: 'Kreator Baru',
    handle: '@raka.dev',
    bio: 'Halo',
    existingHandles: ['@raka.dev'],
    currentHandle: '@kreator.genvar',
  });
  assert.equal(dup.valid, false);
  assert.match(dup.error || '', /sudah dipakai/i);

  const bad = validateProfileUpdate({ name: 'A', handle: 'ab', bio: '' });
  assert.equal(bad.valid, false);

  const ok = validateProfileUpdate({
    name: 'Kreator Nusantara',
    handle: '@Kreator.Baru_01',
    bio: 'Founder PT GENVAR WORD',
    existingHandles: ['@raka.dev'],
    currentHandle: '@kreator.genvar',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.cleanHandle, '@kreator.baru_01');
});

test('validatePinFormat and maskAccountNumber protect sensitive credentials', () => {
  assert.equal(validatePinFormat('1234').valid, true);
  assert.equal(validatePinFormat('123456').valid, true);
  assert.equal(validatePinFormat('12ab').valid, false);
  assert.equal(validatePinFormat('12').valid, false);
  assert.equal(maskAccountNumber('8820192831'), '••••••2831');
});

test('validateWalletTx enforces limits and available balance server-side logic', () => {
  assert.equal(validateWalletTx({ amount: 500, availableBalance: 100000, kind: 'topup' }).valid, false);
  assert.equal(validateWalletTx({ amount: 200000, availableBalance: 100000, kind: 'withdraw' }).valid, false);
  assert.equal(validateWalletTx({ amount: 50000, availableBalance: 100000, kind: 'transfer_out', recipient: '' }).valid, false);
  assert.equal(validateWalletTx({ amount: 50000, availableBalance: 100000, kind: 'transfer_out', recipient: '@raka.dev' }).valid, true);

  const sum = computeWalletSummary([
    { kind: 'topup', amount: 100000, status: 'simulasi' },
    { kind: 'payment', amount: 25000, status: 'simulasi' },
    { kind: 'withdraw', amount: 99000, status: 'gagal' },
  ]);
  assert.deepEqual(sum, { totalIn: 100000, totalOut: 25000 });
  assert.ok(PAYMENT_GATEWAYS.every((g) => g.status === 'belum_terhubung'));
});

test('validateQrTargetUrl blocks unsafe schemes and flags external URLs', () => {
  assert.equal(validateQrTargetUrl('javascript:alert(1)').allowed, false);
  assert.equal(validateQrTargetUrl('data:text/html,<script>').allowed, false);
  const internal = validateQrTargetUrl('https://genvarword.id/vip/kreator.genvar');
  assert.equal(internal.allowed, true);
  assert.equal(internal.isInternal, true);
  const ext = validateQrTargetUrl('https://example.com/promo');
  assert.equal(ext.allowed, true);
  assert.equal(ext.isInternal, false);
});

test('detectSwipeDirection ignores vertical scrolls and accepts intentional horizontal swipes', () => {
  assert.equal(detectSwipeDirection({ dx: -15, dy: -120, durationMs: 200 }), null);
  assert.equal(detectSwipeDirection({ dx: -85, dy: 90, durationMs: 220 }), null);
  assert.equal(detectSwipeDirection({ dx: -95, dy: 12, durationMs: 200 }), 'left');
  assert.equal(detectSwipeDirection({ dx: 95, dy: 10, durationMs: 200 }), 'right');
});

test('Global Language Center separates sovereign flags from regional labels and falls back honestly', () => {
  const regional = filterLanguages('', 'daerah');
  assert.ok(regional.length >= 16);
  assert.ok(regional.every((l) => !l.flagEmoji && Boolean(l.regionLabel)));

  const intl = filterLanguages('', 'internasional');
  assert.ok(intl.length >= 20);
  assert.ok(intl.every((l) => Boolean(l.flagEmoji)));

  assert.equal(getUiDict('su').settingsTitle, 'Setélan jeung privasi');
  assert.equal(getUiDict('en').walletTitle, 'GENVAR WORD Wallet');
  // Fallback cleanly to Bahasa Indonesia for unlocalized keys
  assert.equal(getUiDict('pap').settingsTitle, 'Pengaturan dan privasi');
});
