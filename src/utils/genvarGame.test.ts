import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GAME_COLLECTIONS,
  buildCategoryCounts,
  buildCollectionCounts,
  buildGameMonetizeRssUrl,
  decodeHtmlEntities,
  expandSearchTerms,
  filterAndPaginateGames,
  isSafeHttpUrl,
  mergeUniqueGames,
  normalizeGameMonetizeList,
  scoreGameForCollection,
} from './genvarGame';

test('decodeHtmlEntities resolves double and triple-encoded entities from GameMonetize titles', () => {
  assert.equal(decodeHtmlEntities('Rolim&amp;atilde; Rush'), 'Rolimã Rush');
  assert.equal(decodeHtmlEntities('Bus &amp;amp; Subway Rush'), 'Bus & Subway Rush');
  assert.equal(decodeHtmlEntities('Ear Care &amp;amp;ndash; Clinic'), 'Ear Care – Clinic');
  assert.equal(decodeHtmlEntities('Hero&amp;#39;s Quest'), "Hero's Quest");
  assert.equal(decodeHtmlEntities('Plain Title'), 'Plain Title');
});

test('isSafeHttpUrl allows http/https and rejects javascript/data schemes', () => {
  assert.equal(isSafeHttpUrl('https://html5.gamemonetize.co/abc/'), true);
  assert.equal(isSafeHttpUrl('http://example.com/game'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>x</script>'), false);
  assert.equal(isSafeHttpUrl(''), false);
});

test('normalizeGameMonetizeList deduplicates by id and skips unsafe entries', () => {
  const normalized = normalizeGameMonetizeList([
    {
      id: '101',
      title: 'Rolim&amp;atilde; Rush',
      url: 'https://html5.gamemonetize.co/a/',
      thumb: 'https://img.gamemonetize.com/a/512x384.jpg',
      category: 'Racing',
      tags: '3D, Arcade, Car',
      width: '1280',
      height: '720',
    },
    {
      id: '101',
      title: 'Duplicate Game',
      url: 'https://html5.gamemonetize.co/dup/',
      category: 'Racing',
    },
    {
      id: '102',
      title: 'Bad Url',
      url: 'javascript:alert(1)',
      category: 'Action',
    },
  ]);

  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].title, 'Rolimã Rush');
  assert.deepEqual(normalized[0].tags, ['3D', 'Arcade', 'Car']);
  assert.equal(normalized[0].width, 1280);
});

test('collection scoring avoids false substring matches and ranks exact gameplay titles higher', () => {
  const catGame = {
    id: '1',
    title: 'Education Quiz',
    description: 'Learn about categories',
    instructions: '',
    url: 'https://html5.gamemonetize.co/1/',
    category: 'Puzzles',
    tags: ['quiz', 'education'],
    thumb: 'https://img.gamemonetize.com/1/512x384.jpg',
    width: 1280,
    height: 720,
  };
  const talkingCatGame = {
    id: '2',
    title: 'Talking Cat Virtual Pet',
    description: '',
    instructions: '',
    url: 'https://html5.gamemonetize.co/2/',
    category: 'Girls',
    tags: ['cat', 'virtual pet'],
    thumb: 'https://img.gamemonetize.com/2/512x384.jpg',
    width: 1280,
    height: 720,
  };
  const loveGame = {
    id: '3',
    title: 'Wedding Couple Love Story',
    description: '',
    instructions: '',
    url: 'https://html5.gamemonetize.co/3/',
    category: 'Girls',
    tags: ['love', 'wedding', 'couple'],
    thumb: 'https://img.gamemonetize.com/3/512x384.jpg',
    width: 1280,
    height: 720,
  };
  const gloveGame = {
    id: '4',
    title: 'Boxing Glove Master',
    description: '',
    instructions: '',
    url: 'https://html5.gamemonetize.co/4/',
    category: 'Fighting',
    tags: ['boxing', 'glove'],
    thumb: 'https://img.gamemonetize.com/4/512x384.jpg',
    width: 1280,
    height: 720,
  };

  assert.equal(scoreGameForCollection(catGame, 'tom'), 0);
  assert.ok(scoreGameForCollection(talkingCatGame, 'tom') > 15);
  assert.equal(scoreGameForCollection(gloveGame, 'love'), 0);
  assert.ok(scoreGameForCollection(loveGame, 'love') > 15);
  assert.ok(scoreGameForCollection(loveGame, 'game-cewek') > 10);

  const counts = buildCollectionCounts([catGame, talkingCatGame, loveGame, gloveGame]);
  assert.equal(counts.tom, 1);
  assert.equal(counts.love, 1);
  assert.equal(counts['game-cewek'], 2);
  assert.ok(GAME_COLLECTIONS.length === 24); // 23 collections + parent Game Cewek
});

test('smart Indonesian search aliases match cooking, snake, and stack ball games', () => {
  const sample = [
    {
      id: '10',
      title: 'Kids Kitchen Cozy Cooking',
      description: '',
      instructions: '',
      url: 'https://html5.gamemonetize.co/10/',
      category: 'Cooking',
      tags: ['kitchen', 'cake'],
      thumb: 'https://img.gamemonetize.com/10/512x384.jpg',
      width: 1280,
      height: 720,
    },
    {
      id: '11',
      title: 'Snake Warz IO',
      description: '',
      instructions: '',
      url: 'https://html5.gamemonetize.co/11/',
      category: 'Arcade',
      tags: ['snake', 'worm'],
      thumb: 'https://img.gamemonetize.com/11/512x384.jpg',
      width: 1280,
      height: 720,
    },
    {
      id: '12',
      title: 'Helix Stack Ball Drop',
      description: '',
      instructions: '',
      url: 'https://html5.gamemonetize.co/12/',
      category: 'Hypercasual',
      tags: ['stack ball', 'ball'],
      thumb: 'https://img.gamemonetize.com/12/512x384.jpg',
      width: 1280,
      height: 720,
    },
  ];

  assert.ok(expandSearchTerms('cacing').includes('snake'));
  assert.equal(filterAndPaginateGames(sample, { query: 'masak' }).games[0]?.id, '10');
  assert.equal(filterAndPaginateGames(sample, { query: 'cacing' }).games[0]?.id, '11');
  assert.equal(filterAndPaginateGames(sample, { query: 'bola tumpuk' }).games[0]?.id, '12');
});

test('filterAndPaginateGames slices pages accurately and reports hasMore', () => {
  const sample = Array.from({ length: 250 }, (_, i) => ({
    id: String(i + 1),
    title: i % 2 === 0 ? `Race ${i + 1}` : `Puzzle ${i + 1}`,
    description: '',
    instructions: '',
    url: `https://html5.gamemonetize.co/g${i + 1}/`,
    category: i % 2 === 0 ? 'Racing' : 'Puzzles',
    tags: [],
    thumb: '',
    width: 1280,
    height: 720,
  }));

  const p1 = filterAndPaginateGames(sample, { page: 1, amount: 100 });
  assert.equal(p1.games.length, 100);
  assert.equal(p1.total, 250);
  assert.equal(p1.totalPages, 3);
  assert.equal(p1.hasMore, true);

  const p3 = filterAndPaginateGames(sample, { page: 3, amount: 100 });
  assert.equal(p3.games.length, 50);
  assert.equal(p3.hasMore, false);

  const p4 = filterAndPaginateGames(sample, { page: 4, amount: 100 });
  assert.equal(p4.games.length, 0);
  assert.equal(p4.hasMore, false);

  const racing = filterAndPaginateGames(sample, { category: 'Racing', query: 'race 1', page: 1, amount: 100 });
  assert.ok(racing.games.length > 0);
  assert.ok(racing.games.every((g) => g.category === 'Racing'));
});

test('buildCategoryCounts and mergeUniqueGames behave deterministically', () => {
  const a = [
    { id: '1', title: 'A', description: '', instructions: '', url: 'https://x.com/1', category: 'Action', tags: [], thumb: '', width: 1, height: 1 },
    { id: '2', title: 'B', description: '', instructions: '', url: 'https://x.com/2', category: 'Action', tags: [], thumb: '', width: 1, height: 1 },
  ];
  const b = [
    { id: '2', title: 'B dup', description: '', instructions: '', url: 'https://x.com/2', category: 'Action', tags: [], thumb: '', width: 1, height: 1 },
    { id: '3', title: 'C', description: '', instructions: '', url: 'https://x.com/3', category: 'Racing', tags: [], thumb: '', width: 1, height: 1 },
  ];
  const merged = mergeUniqueGames(a, b);
  assert.equal(merged.length, 3);
  assert.deepEqual(buildCategoryCounts(merged), [
    { name: 'Action', count: 2 },
    { name: 'Racing', count: 1 },
  ]);
  assert.ok(buildGameMonetizeRssUrl({ page: 2, category: 'All', popularity: 'newest', amount: 100 }).includes('page=2'));
});
