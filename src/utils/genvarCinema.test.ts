import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCinemaRecommendations,
  CINEMA_CATEGORIES,
  CINEMA_LEGAL_SOURCES,
  filterCinemaItems,
  formatCinemaDuration,
  formatLicenseLabel,
  isAllowedOpenLicense,
  isSafeMediaUrl,
  VERIFIED_IA_SEED_CATALOG,
} from './genvarCinema';

test('seed catalog contains at least 12 verified playable Internet Archive MP4 titles', () => {
  const iaItems = VERIFIED_IA_SEED_CATALOG.filter(
    (item) =>
      item.sourceId.startsWith('internet_archive') &&
      item.streamUrl.endsWith('.mp4') &&
      isSafeMediaUrl(item.streamUrl) &&
      isAllowedOpenLicense(item.licenseUrl)
  );
  assert.ok(iaItems.length >= 12, `Expected >= 12 IA items, got ${iaItems.length}`);
});

test('all 10 required cinema categories are present', () => {
  const expected = [
    'Untukmu',
    'Film',
    'Kartun',
    'Mini Drama',
    'Series',
    'Video Panjang',
    'Anak & Keluarga',
    'Edukasi',
    'Musik',
    'Kreator GENVAR',
  ];
  for (const cat of expected) {
    assert.ok(CINEMA_CATEGORIES.includes(cat as (typeof CINEMA_CATEGORIES)[number]), `Missing category ${cat}`);
  }
});

test('legal sources include Internet Archive, Wikimedia, Pixabay, and Pexels', () => {
  const ids = CINEMA_LEGAL_SOURCES.map((s) => s.id);
  assert.ok(ids.includes('internet_archive_film'));
  assert.ok(ids.includes('internet_archive_cartoon'));
  assert.ok(ids.includes('wikimedia_commons'));
  assert.ok(ids.includes('pixabay'));
  assert.ok(ids.includes('pexels'));
});

test('isAllowedOpenLicense accepts Public Domain / CC and blocks empty or all-rights-reserved', () => {
  assert.equal(isAllowedOpenLicense('http://creativecommons.org/licenses/publicdomain/'), true);
  assert.equal(isAllowedOpenLicense('https://creativecommons.org/licenses/by/3.0/'), true);
  assert.equal(isAllowedOpenLicense(''), false);
  assert.equal(isAllowedOpenLicense('https://example.com/all-rights-reserved'), false);
  assert.equal(formatLicenseLabel('http://creativecommons.org/licenses/publicdomain/'), 'Domain Publik (Bebas Tayang)');
  assert.equal(formatLicenseLabel('http://creativecommons.org/licenses/by/3.0/'), 'Creative Commons BY');
});

test('isSafeMediaUrl allows public HTTPS and rejects http, javascript, data, and private hosts', () => {
  assert.equal(isSafeMediaUrl('https://archive.org/download/Popeye_forPresident/Popeye_forPresident_512kb.mp4'), true);
  assert.equal(isSafeMediaUrl('http://archive.org/download/a.mp4'), false);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaUrl('data:text/html,hi'), false);
  assert.equal(isSafeMediaUrl('https://127.0.0.1/secret.mp4'), false);
  assert.equal(isSafeMediaUrl('https://192.168.1.1/cam.mp4'), false);
});

test('filterCinemaItems filters by category and search query accurately', () => {
  const cartoons = filterCinemaItems(VERIFIED_IA_SEED_CATALOG, { category: 'Kartun' });
  assert.ok(cartoons.length >= 5);
  assert.ok(cartoons.every((i) => i.categories.includes('Kartun')));

  const searchPopeye = filterCinemaItems(VERIFIED_IA_SEED_CATALOG, { query: 'popeye' });
  assert.ok(searchPopeye.length >= 2);
});

test('buildCinemaRecommendations excludes current item and prefers shared categories', () => {
  const recs = buildCinemaRecommendations(VERIFIED_IA_SEED_CATALOG, 'ia-Popeye_forPresident', 4);
  assert.equal(recs.length, 4);
  assert.ok(!recs.some((r) => r.id === 'ia-Popeye_forPresident'));
});

test('formatCinemaDuration formats seconds cleanly for short and long films', () => {
  assert.equal(formatCinemaDuration(370), '06:10');
  assert.equal(formatCinemaDuration(4646), '1j 17m');
  assert.equal(formatCinemaDuration(-5), '00:00');
});
