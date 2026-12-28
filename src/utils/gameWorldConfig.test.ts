import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CARTOON_ANIME_ITEMS,
  EXTRA_GAME_CATEGORIES,
  INITIAL_GAME_SOURCES,
  NOSTALGIA_WORLD_ITEMS,
  VEHICLE_WORLD_GROUPS,
  isDuplicateGame,
  validateSafeHttpsUrl,
} from './gameWorldConfig';

test('all 7 required external sources plus GameMonetize use valid HTTPS URLs', () => {
  const requiredNames = ['Poki', 'CrazyGames', 'Y8', 'GameDistribution', 'itch.io', 'WASM Arcade', 'GamesMV'];
  for (const name of requiredNames) {
    const found = INITIAL_GAME_SOURCES.find((s) => s.name === name);
    assert.ok(found, `Missing source ${name}`);
    assert.equal(validateSafeHttpsUrl(found.url).valid, true);
    assert.equal(found.embedAllowed, false, `${name} must not falsely claim free iframe embed`);
  }
  const gm = INITIAL_GAME_SOURCES.find((s) => s.id === 'gamemonetize');
  assert.ok(gm);
  assert.equal(gm.embedAllowed, true);
});

test('Vehicle World covers Bus, Beko/Heavy Equipment, Motorcycle, Car, Truck, and extra transport', () => {
  assert.equal(VEHICLE_WORLD_GROUPS.length, 6);
  const titles = VEHICLE_WORLD_GROUPS.map((g) => g.title).join(' | ');
  assert.match(titles, /Bus World/i);
  assert.match(titles, /Beko/i);
  assert.match(titles, /Motorcycle/i);
  assert.match(titles, /Car World/i);
  assert.match(titles, /Truck World/i);
  assert.ok(VEHICLE_WORLD_GROUPS.reduce((sum, g) => sum + g.items.length, 0) >= 45);
});

test('Nostalgia, Cartoon, Anime, and Extra categories remain legal and non-ROM', () => {
  assert.ok(NOSTALGIA_WORLD_ITEMS.length >= 13);
  assert.equal(CARTOON_ANIME_ITEMS.filter((i) => i.group === 'kartun').length, 10);
  assert.equal(CARTOON_ANIME_ITEMS.filter((i) => i.group === 'anime').length, 8);
  assert.equal(EXTRA_GAME_CATEGORIES.length, 19);
  for (const item of [...NOSTALGIA_WORLD_ITEMS, ...CARTOON_ANIME_ITEMS]) {
    assert.equal(validateSafeHttpsUrl(item.officialUrl).valid, true);
  }
});

test('validateSafeHttpsUrl blocks non-HTTPS, dangerous schemes, and private/localhost IPs', () => {
  assert.equal(validateSafeHttpsUrl('https://poki.com/').valid, true);
  assert.equal(validateSafeHttpsUrl('http://poki.com/').valid, false);
  assert.equal(validateSafeHttpsUrl('javascript:alert(1)').valid, false);
  assert.equal(validateSafeHttpsUrl('https://localhost:3000/secret').valid, false);
  assert.equal(validateSafeHttpsUrl('https://127.0.0.1/admin').valid, false);
  assert.equal(validateSafeHttpsUrl('https://192.168.1.1/').valid, false);
});

test('isDuplicateGame catches duplicate title or URL while allowing edits on same id', () => {
  const list = [{ id: 'g1', title: 'City Bus Pro', url: 'https://example.com/bus/' }];
  assert.equal(isDuplicateGame(list, { title: 'city bus pro', url: 'https://other.com/x' }), true);
  assert.equal(isDuplicateGame(list, { title: 'Different', url: 'https://example.com/bus' }), true);
  assert.equal(isDuplicateGame(list, { title: 'City Bus Pro', url: 'https://example.com/bus/' }, 'g1'), false);
  assert.equal(isDuplicateGame(list, { title: 'Beko Sim', url: 'https://example.com/beko/' }), false);
});
