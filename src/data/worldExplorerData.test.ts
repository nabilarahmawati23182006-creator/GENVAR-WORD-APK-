import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAPABILITY_GROUPS,
  DB_ENTITIES_REGISTRY,
  EXPLORER_ROLES,
  INITIAL_EXPLORER_CABINETS,
  buildCapabilitiesForCabinet,
  getCapabilityCounts,
  paginateItems,
  validateNewCabinet,
} from './worldExplorerData';

test('all 18 primary cabinets exist with rich subcategories and no empty metadata', () => {
  assert.equal(INITIAL_EXPLORER_CABINETS.length, 18);
  const ids = new Set<string>();
  for (const cab of INITIAL_EXPLORER_CABINETS) {
    assert.ok(cab.id && !ids.has(cab.id), `duplicate id ${cab.id}`);
    ids.add(cab.id);
    assert.ok(cab.name.trim().length > 0);
    assert.ok(cab.description.trim().length > 0);
    assert.ok(cab.subcategories.length >= 10, `${cab.name} should have rich subcategories`);
  }
});

test('capability registry builds exactly 14 groups x 50 = 700 unique capabilities per cabinet with honest statuses', () => {
  assert.equal(CAPABILITY_GROUPS.length, 14);
  const sample = INITIAL_EXPLORER_CABINETS[0];
  const caps = buildCapabilitiesForCabinet(sample);
  assert.equal(caps.length, 700);
  const uniqueIds = new Set(caps.map((c) => c.id));
  assert.equal(uniqueIds.size, 700);

  const counts = getCapabilityCounts(caps);
  assert.equal(counts.total, 700);
  assert.equal(
    counts.AKTIF + counts.DALAM_PENGEMBANGAN + counts.BELUM_TERHUBUNG + counts.DINONAKTIFKAN,
    700
  );
  // Must stay honest: cannot claim all 700 are AKTIF without real backend integrations
  assert.ok(counts.AKTIF > 0 && counts.AKTIF < 150);
  assert.ok(counts.DALAM_PENGEMBANGAN > 0);
  assert.ok(counts.BELUM_TERHUBUNG > 0);
});

test('validateNewCabinet blocks empty and duplicate names/slugs', () => {
  const existing = INITIAL_EXPLORER_CABINETS.map((c) => ({ id: c.id, name: c.name }));
  assert.equal(
    validateNewCabinet(
      { name: 'A', description: 'Deskripsi valid panjang', parentCategory: 'Umum', subcategories: [] },
      existing
    ).valid,
    false
  );
  assert.equal(
    validateNewCabinet(
      { name: 'Hiburan', description: 'Duplikat lemari hiburan', parentCategory: 'Hiburan', subcategories: [] },
      existing
    ).valid,
    false
  );
  assert.equal(
    validateNewCabinet(
      { name: 'Komunitas Sukabumi', description: 'Ruang digital warga dan UMKM Sukabumi', parentCategory: 'Komunitas & Daerah', subcategories: ['Wisata'] },
      existing
    ).valid,
    true
  );
});

test('paginateItems slices correctly and handles out-of-range page', () => {
  const arr = Array.from({ length: 25 }, (_, i) => i + 1);
  const p1 = paginateItems(arr, 1, 10);
  assert.equal(p1.totalPages, 3);
  assert.deepEqual(p1.items, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const p9 = paginateItems(arr, 9, 10);
  assert.equal(p9.page, 3);
  assert.deepEqual(p9.items, [21, 22, 23, 24, 25]);
});

test('admin registry defines 8 RBAC roles and 15 database entities', () => {
  assert.equal(EXPLORER_ROLES.length, 8);
  assert.equal(DB_ENTITIES_REGISTRY.length, 15);
});
