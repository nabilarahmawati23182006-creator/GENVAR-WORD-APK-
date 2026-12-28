import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateQrMatrix,
  EXTENDED_I18N,
  sortLeaderboard,
} from './featureHelpers';

test('generateQrMatrix produces deterministic 21x21 unique QR matrices with finder patterns', () => {
  const m1 = generateQrMatrix('https://genvarword.id/u/kreator.genvar');
  const m2 = generateQrMatrix('https://genvarword.id/u/kreator.genvar');
  const m3 = generateQrMatrix('https://genvarword.id/u/pengguna.lain');

  assert.equal(m1.length, 21);
  assert.equal(m1[0].length, 21);
  assert.deepEqual(m1, m2);
  assert.notDeepEqual(m1, m3);
  // Top-left finder corner must be filled
  assert.equal(m1[0][0], true);
  assert.equal(m1[2][2], true);
  assert.equal(m1[1][1], false);
});

test('EXTENDED_I18N defines all 4 languages cleanly', () => {
  const langs = ['id', 'su', 'jv', 'en'] as const;
  for (const lang of langs) {
    assert.ok(EXTENDED_I18N[lang].feedTabs['untuk-anda'].length > 0);
    assert.ok(EXTENDED_I18N[lang].leaderboardTitle.length > 0);
    assert.ok(EXTENDED_I18N[lang].profileVipBtn.length > 0);
    assert.ok(EXTENDED_I18N[lang].copilotTitle.length > 0);
  }
  assert.equal(EXTENDED_I18N.en.shopCartBtn, 'Cart');
  assert.equal(EXTENDED_I18N.su.shopTitle, 'Warung GENVAR WORD');
  assert.equal(EXTENDED_I18N.jv.studioPublishBtn, 'Unggah Saiki');
});

test('sortLeaderboard orders descending by metricValue', () => {
  const sorted = sortLeaderboard([
    { id: '1', name: 'A', handle: '@a', badgeId: 'b1', metricValue: 100, metricLabel: '100', subtitle: '' },
    { id: '2', name: 'B', handle: '@b', badgeId: 'b2', metricValue: 500, metricLabel: '500', subtitle: '' },
    { id: '3', name: 'C', handle: '@c', badgeId: 'b3', metricValue: 250, metricLabel: '250', subtitle: '' },
  ]);
  assert.deepEqual(
    sorted.map((s) => s.id),
    ['2', '3', '1']
  );
});
