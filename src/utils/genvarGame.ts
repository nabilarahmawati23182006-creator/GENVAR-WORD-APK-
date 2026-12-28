export type GamePopularity = 'newest' | 'mostplayed' | 'hotgames' | 'bestgames';

export type CollectionGroupId = 'nostalgia' | 'cewek' | 'lainnya';

export interface GameCollectionDef {
  id: string;
  label: string;
  shortLabel: string;
  group: CollectionGroupId;
  isGroupParent?: boolean;
  /** Words matched against game title (highest weight). */
  titleTerms: string[];
  /** Extra priority title words to float exact gameplay matches to the top. */
  priorityTerms?: string[];
  /** Words matched against game tags & category. */
  tagTerms: string[];
  /** Category names that strongly qualify a game. */
  categoryMatch?: string[];
}

export interface GenvarGameItem {
  id: string;
  title: string;
  description: string;
  instructions: string;
  url: string;
  category: string;
  tags: string[];
  thumb: string;
  width: number;
  height: number;
}

export interface GamesApiResponse {
  page: number;
  amount: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
  popularity: GamePopularity;
  category: string;
  collection: string;
  query: string;
  sourceUrl: string;
  cachedAt: string;
  categories: { name: string; count: number }[];
  collectionCounts: Record<string, number>;
  games: GenvarGameItem[];
}

export const GAMEMONETIZE_BASE_URL = 'https://rss.gamemonetize.com/rssfeed.php';

export const ALLOWED_POPULARITIES: GamePopularity[] = [
  'newest',
  'mostplayed',
  'hotgames',
  'bestgames',
];

export const GAME_COLLECTION_GROUPS: { id: CollectionGroupId; title: string; subtitle: string }[] = [
  {
    id: 'nostalgia',
    title: 'A. Game Jadul Nostalgia',
    subtitle: 'GTA, Downhill, Football, Subway, Zombie, Mario, Tom & Angry Bird',
  },
  {
    id: 'cewek',
    title: 'B. Game Cewek',
    subtitle: 'Pilihan terbaik romansa, fashion, makeup, masak, bayi, putri & dekorasi',
  },
  {
    id: 'lainnya',
    title: 'C. Game Seru Lainnya, Lengkap',
    subtitle: 'Cacing, bola tumpuk, match 3, puzzle santai, balap, tembak, anak & 2 player',
  },
];

export const GAME_COLLECTIONS: GameCollectionDef[] = [
  // A. GAME JADUL NOSTALGIA
  {
    id: 'gta',
    label: 'GTA Kota Gangster',
    shortLabel: 'GTA Kota',
    group: 'nostalgia',
    priorityTerms: ['gta', 'gangster', 'mafia', 'san andreas', 'vice city', 'grand auto'],
    titleTerms: ['gta', 'gangster', 'mafia', 'crime', 'theft', 'vice city', 'grand auto', 'thug', 'robbery', 'heist', 'bandit', 'city driver', 'city driving', 'san andreas', 'open world'],
    tagTerms: ['gangster', 'mafia', 'crime', 'gta', 'robbery', 'open world', 'car driving', 'city'],
  },
  {
    id: 'downhill',
    label: 'Downhill Motor',
    shortLabel: 'Downhill',
    group: 'nostalgia',
    priorityTerms: ['downhill', 'motocross', 'dirt bike', 'hill climb'],
    titleTerms: ['downhill', 'motocross', 'dirt bike', 'bike race', 'bike racing', 'hill climb', 'mountain bike', 'bmx', 'moto x', 'moto', 'motorcycle', 'trial bike', 'stunt bike', 'wheelie'],
    tagTerms: ['downhill', 'motocross', 'dirt bike', 'bike', 'hill climb', 'bmx', 'motorcycle', 'moto'],
  },
  {
    id: 'football',
    label: 'Football',
    shortLabel: 'Football',
    group: 'nostalgia',
    priorityTerms: ['football', 'soccer', 'penalty'],
    titleTerms: ['football', 'soccer', 'penalty', 'goalkeeper', 'striker', 'free kick', 'world cup', 'futsal', 'goal'],
    tagTerms: ['football', 'soccer', 'penalty', 'goalkeeper', 'striker', 'fifa'],
    categoryMatch: ['soccer'],
  },
  {
    id: 'subway',
    label: 'Subway Runner',
    shortLabel: 'Subway',
    group: 'nostalgia',
    priorityTerms: ['subway', 'train run', 'endless runner', 'surfer'],
    titleTerms: ['subway', 'endless runner', 'train run', 'temple run', 'surfer', 'metro', 'rail rush', 'track run', 'runner', 'parkour run', 'dash run'],
    tagTerms: ['subway', 'endless runner', 'runner', 'running', 'surfer', 'train', 'dash'],
  },
  {
    id: 'zombie',
    label: 'Zombie',
    shortLabel: 'Zombie',
    group: 'nostalgia',
    priorityTerms: ['zombie', 'zombies', 'undead'],
    titleTerms: ['zombie', 'zombies', 'undead', 'apocalypse', 'walking dead'],
    tagTerms: ['zombie', 'zombies', 'undead', 'apocalypse'],
  },
  {
    id: 'mario',
    label: 'Super Mario Platformer',
    shortLabel: 'Mario',
    group: 'nostalgia',
    priorityTerms: ['mario', 'plumber', 'super jump', 'super boy', 'super bro', 'bros', 'platformer'],
    titleTerms: ['mario', 'platformer', 'jump adventure', 'super jump', 'plumber', 'pixel jump', 'super boy', 'super bro', 'bros', 'retro jump', 'jumping'],
    tagTerms: ['platformer', 'platform', 'mario', 'jump', 'jumping', 'pixel', 'retro'],
  },
  {
    id: 'tom',
    label: 'Tom Kucing Bicara',
    shortLabel: 'Tom Kucing',
    group: 'nostalgia',
    priorityTerms: ['talking tom', 'talking cat', 'talking', 'virtual pet', 'my pet', 'tom'],
    titleTerms: ['talking tom', 'talking cat', 'talking', 'virtual pet', 'my pet', 'tom', 'kitty', 'cat care', 'pet care', 'kitten', 'cat', 'cats', 'puppy', 'pet'],
    tagTerms: ['talking', 'virtual pet', 'pet', 'cat', 'cats', 'kitty', 'kitten', 'animal care'],
  },
  {
    id: 'angry-bird',
    label: 'Angry Bird Ketapel',
    shortLabel: 'Angry Bird',
    group: 'nostalgia',
    priorityTerms: ['angry bird', 'angry birds', 'slingshot', 'catapult', 'cannon', 'fling'],
    titleTerms: ['angry bird', 'angry birds', 'slingshot', 'catapult', 'fling', 'knock down', 'knockdown', 'cannon', 'wreck', 'smash tower', 'bird', 'birds', 'angry'],
    tagTerms: ['slingshot', 'catapult', 'angry', 'birds', 'bird', 'knockdown', 'launch'],
  },

  // B. GAME CEWEK (parent chip + 7 sub-collections)
  {
    id: 'game-cewek',
    label: 'Game Cewek',
    shortLabel: 'Semua Cewek',
    group: 'cewek',
    isGroupParent: true,
    priorityTerms: ['dress up', 'makeup', 'salon', 'princess', 'cooking', 'fashion', 'love', 'couple', 'doll', 'baby'],
    titleTerms: ['girl', 'girls', 'dress up', 'dressup', 'fashion', 'makeup', 'makeover', 'salon', 'nail', 'hair', 'spa', 'beauty', 'princess', 'mermaid', 'fairy', 'unicorn', 'doll', 'baby', 'cooking', 'cake', 'baking', 'love', 'couple', 'wedding', 'valentine', 'kiss', 'decor', 'organize', 'cleaning'],
    tagTerms: ['girls', 'girl', 'dress up', 'fashion', 'makeup', 'salon', 'nail', 'hair', 'spa', 'beauty', 'princess', 'mermaid', 'fairy', 'unicorn', 'doll', 'baby', 'cooking', 'cake', 'baking', 'love', 'couple', 'wedding', 'decor'],
    categoryMatch: ['girls', 'cooking'],
  },
  {
    id: 'love',
    label: 'Cocok Pasangan Love',
    shortLabel: 'Love Pasangan',
    group: 'cewek',
    priorityTerms: ['love', 'couple', 'dating', 'wedding', 'valentine', 'kiss', 'boyfriend', 'girlfriend', 'date'],
    titleTerms: ['love', 'couple', 'couples', 'dating', 'date', 'wedding', 'bride', 'groom', 'valentine', 'kiss', 'kissing', 'boyfriend', 'girlfriend', 'crush', 'romance', 'romantic', 'heart', 'hearts', 'perfect date'],
    tagTerms: ['love', 'couple', 'dating', 'wedding', 'valentine', 'kiss', 'romance', 'boyfriend', 'girlfriend', 'bride'],
  },
  {
    id: 'dress-up',
    label: 'Dress Up Fashion',
    shortLabel: 'Dress Up',
    group: 'cewek',
    priorityTerms: ['dress up', 'dressup', 'fashion', 'outfit', 'makeover'],
    titleTerms: ['dress up', 'dressup', 'fashion', 'outfit', 'outfits', 'makeover', 'wardrobe', 'stylist', 'runway', 'dress', 'clothing', 'prom', 'glam'],
    tagTerms: ['dress up', 'dressup', 'fashion', 'outfit', 'makeover', 'stylist', 'runway', 'clothes', 'princess'],
  },
  {
    id: 'makeup',
    label: 'Makeup Salon',
    shortLabel: 'Makeup Salon',
    group: 'cewek',
    priorityTerms: ['makeup', 'make up', 'salon', 'nail art', 'spa', 'beauty'],
    titleTerms: ['makeup', 'make up', 'salon', 'nail art', 'nails', 'nail', 'hairstyle', 'hair salon', 'haircut', 'spa', 'beauty', 'lipstick', 'manicure', 'pedicure', 'skincare', 'barber'],
    tagTerms: ['makeup', 'salon', 'nail', 'hair', 'spa', 'beauty', 'makeover', 'manicure', 'barber', 'skincare'],
  },
  {
    id: 'masak',
    label: 'Masak-Masakan',
    shortLabel: 'Masak',
    group: 'cewek',
    priorityTerms: ['cooking', 'kitchen', 'baking', 'cake', 'restaurant', 'pizza', 'burger', 'bakery'],
    titleTerms: ['cooking', 'cook', 'cake', 'cakes', 'kitchen', 'restaurant', 'baking', 'bake', 'baker', 'pizza', 'burger', 'chef', 'cupcake', 'donut', 'ice cream', 'sushi', 'bakery', 'recipe', 'food'],
    tagTerms: ['cooking', 'cake', 'kitchen', 'restaurant', 'baking', 'pizza', 'burger', 'chef', 'food', 'bakery'],
    categoryMatch: ['cooking'],
  },
  {
    id: 'boneka',
    label: 'Boneka & Bayi',
    shortLabel: 'Boneka & Bayi',
    group: 'cewek',
    priorityTerms: ['doll', 'baby', 'baby hazel', 'babysitter', 'babysitting', 'dollhouse'],
    titleTerms: ['doll', 'dolls', 'dollhouse', 'baby', 'baby hazel', 'babysitter', 'babysitting', 'newborn', 'nursery', 'toddler', 'daycare', 'chibi'],
    tagTerms: ['doll', 'baby', 'babysitter', 'babysitting', 'nursery', 'toddler', 'chibi'],
  },
  {
    id: 'putri',
    label: 'Putri & Peri',
    shortLabel: 'Putri & Peri',
    group: 'cewek',
    priorityTerms: ['princess', 'mermaid', 'fairy', 'unicorn', 'magic girl'],
    titleTerms: ['princess', 'mermaid', 'fairy', 'unicorn', 'magic girl', 'magical', 'royal', 'queen', 'tiara', 'barbie'],
    tagTerms: ['princess', 'mermaid', 'fairy', 'unicorn', 'magic', 'royal', 'queen'],
  },
  {
    id: 'dekorasi',
    label: 'Dekorasi Rumah',
    shortLabel: 'Dekorasi',
    group: 'cewek',
    priorityTerms: ['room decor', 'house design', 'home design', 'organizing', 'cleaning', 'tidy'],
    titleTerms: ['room decor', 'decor', 'decorate', 'decoration', 'house design', 'home design', 'interior', 'organize', 'organizing', 'cleaning', 'clean up', 'tidy', 'housekeeping', 'room makeover'],
    tagTerms: ['decor', 'decoration', 'house design', 'home design', 'interior', 'organizing', 'cleaning', 'clean', 'room'],
  },

  // C. GAME SERU LAINNYA, LENGKAP
  {
    id: 'cacing',
    label: 'Cacing',
    shortLabel: 'Cacing',
    group: 'lainnya',
    priorityTerms: ['worm', 'worms', 'snake', 'slither', 'worm zone'],
    titleTerms: ['worm', 'worms', 'snake', 'snakes', 'slither', 'worm zone', 'serpent', 'anaconda', 'caterpillar'],
    tagTerms: ['worm', 'snake', 'slither', 'snake.io', 'worms'],
  },
  {
    id: 'bola-tumpuk',
    label: 'Bola Tumpuk / Gabung Bola',
    shortLabel: 'Bola Tumpuk',
    group: 'lainnya',
    priorityTerms: ['stack ball', 'ball stack', 'merge ball', 'ball sort', '2048 ball', 'drop ball', 'helix'],
    titleTerms: ['ball stack', 'stack ball', 'merge ball', 'ball sort', '2048 ball', 'drop ball', 'helix', 'ball drop', 'ball bounce', 'bouncy ball', 'rolling ball', 'bubble pop', 'bubble'],
    tagTerms: ['stack ball', 'merge ball', 'ball sort', 'ball', 'balls', '2048', 'helix', 'bubble', 'stack'],
  },
  {
    id: 'match-3',
    label: 'Cocok 3 Permata',
    shortLabel: 'Match 3',
    group: 'lainnya',
    priorityTerms: ['match 3', 'match-3', 'match3', 'bejeweled', 'candy', 'jewel', 'gem', 'bubble shooter'],
    titleTerms: ['match 3', 'match-3', 'match3', 'bejeweled', 'candy', 'jewel', 'jewels', 'gem', 'gems', 'diamond', 'bubble shooter', 'tile match', 'triple match'],
    tagTerms: ['match 3', 'match-3', 'match3', 'bejeweled', 'candy', 'jewel', 'gem', 'bubble shooter', 'triple match'],
  },
  {
    id: 'puzzle-santai',
    label: 'Puzzle Santai',
    shortLabel: 'Puzzle Santai',
    group: 'lainnya',
    priorityTerms: ['block puzzle', 'jigsaw', 'sudoku', 'mahjong', 'sort', 'merge', 'tile'],
    titleTerms: ['puzzle', 'block puzzle', 'block', 'sort', 'sorting', 'merge', 'tile', 'tiles', 'jigsaw', 'sudoku', 'connect', 'unblock', 'brain', 'logic'],
    tagTerms: ['puzzle', 'block', 'sort', 'merge', 'tile', 'jigsaw', 'sudoku', 'brain', 'logic'],
    categoryMatch: ['puzzles'],
  },
  {
    id: 'balap-mobil',
    label: 'Balap Mobil',
    shortLabel: 'Balap Mobil',
    group: 'lainnya',
    priorityTerms: ['car racing', 'drift', 'drifting', 'parking', 'formula', 'rally', 'kart'],
    titleTerms: ['car racing', 'drift', 'drifting', 'parking', 'race', 'racing', 'kart', 'formula', 'gp', 'rally', 'highway', 'car', 'cars', 'speed', 'turbo', 'drive'],
    tagTerms: ['car', 'racing', 'race', 'drift', 'parking', 'driving', 'kart', 'rally', 'vehicle'],
    categoryMatch: ['racing'],
  },
  {
    id: 'tembak',
    label: 'Tembak-Tembakan',
    shortLabel: 'Tembak',
    group: 'lainnya',
    priorityTerms: ['sniper', 'fps', 'gun', 'shooter', 'shooting'],
    titleTerms: ['shooting', 'shooter', 'sniper', 'gun', 'guns', 'fps', 'commando', 'combat', 'army', 'war', 'tank', 'rifle', 'pistol', 'bullet', 'strike'],
    tagTerms: ['shooting', 'shooter', 'sniper', 'gun', 'fps', 'army', 'war', 'combat'],
    categoryMatch: ['shooting'],
  },
  {
    id: 'anak',
    label: 'Anak-Anak',
    shortLabel: 'Anak-Anak',
    group: 'lainnya',
    priorityTerms: ['kids', 'coloring', 'drawing', 'abc', 'alphabet', 'numbers', 'learning'],
    titleTerms: ['kids', 'kid', 'coloring', 'color', 'drawing', 'draw', 'paint', 'painting', 'abc', 'alphabet', 'numbers', 'math', 'memory', 'learning', 'educational', 'preschool'],
    tagTerms: ['kids', 'coloring', 'drawing', 'painting', 'educational', 'learning', 'memory', 'alphabet', 'math'],
  },
  {
    id: '2-player',
    label: '2 Player',
    shortLabel: '2 Player',
    group: 'lainnya',
    priorityTerms: ['2 player', '2-player', 'two player', 'multiplayer', 'versus', 'pvp'],
    titleTerms: ['2 player', '2-player', 'two player', 'multiplayer', 'versus', 'vs', 'pvp', 'co-op', 'coop', 'dual', 'battle royale'],
    tagTerms: ['2 player', '2-player', 'multiplayer', 'pvp', 'versus', 'co-op', '.io'],
    categoryMatch: ['2 player', 'multiplayer', '.io'],
  },
];

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function makeWordRegex(terms: string[]): RegExp | null {
  const clean = terms.map((t) => t.trim()).filter(Boolean);
  if (clean.length === 0) return null;
  return new RegExp(`\\b(?:${clean.map(escapeRegex).join('|')})\\b`, 'i');
}

interface CompiledCollection {
  def: GameCollectionDef;
  priorityRe: RegExp | null;
  titleRe: RegExp | null;
  tagRe: RegExp | null;
  categorySet: Set<string>;
}

const COMPILED_COLLECTIONS = new Map<string, CompiledCollection>(
  GAME_COLLECTIONS.map((def) => [
    def.id,
    {
      def,
      priorityRe: makeWordRegex(def.priorityTerms ?? []),
      titleRe: makeWordRegex(def.titleTerms),
      tagRe: makeWordRegex(def.tagTerms),
      categorySet: new Set((def.categoryMatch ?? []).map((c) => c.toLowerCase())),
    },
  ])
);

/** Smart Indonesian & English search alias map so user queries return relevant real games immediately. */
export const SMART_SEARCH_ALIASES: Record<string, string[]> = {
  gta: ['gta', 'gangster', 'mafia', 'crime', 'city', 'driver', 'robbery'],
  downhill: ['downhill', 'motocross', 'dirt bike', 'hill climb', 'bmx', 'moto'],
  football: ['football', 'soccer', 'penalty', 'goal', 'futsal'],
  bola: ['football', 'soccer', 'ball', 'penalty'],
  subway: ['subway', 'runner', 'surfer', 'train', 'dash', 'endless runner'],
  zombie: ['zombie', 'undead', 'apocalypse'],
  mario: ['mario', 'platformer', 'jump', 'bros', 'plumber', 'pixel'],
  tom: ['tom', 'talking', 'cat', 'kitty', 'kitten', 'pet'],
  kucing: ['cat', 'kitty', 'kitten', 'talking', 'pet'],
  'angry bird': ['angry', 'bird', 'slingshot', 'catapult', 'cannon', 'fling'],
  ketapel: ['slingshot', 'catapult', 'cannon', 'fling'],
  love: ['love', 'couple', 'dating', 'wedding', 'valentine', 'kiss', 'romance', 'heart'],
  pasangan: ['couple', 'love', 'dating', 'wedding', 'valentine', 'kiss'],
  'dress up': ['dress up', 'dressup', 'fashion', 'outfit', 'makeover', 'stylist'],
  baju: ['dress up', 'fashion', 'outfit'],
  makeup: ['makeup', 'salon', 'nail', 'hair', 'spa', 'beauty'],
  masak: ['cooking', 'cook', 'cake', 'kitchen', 'restaurant', 'baking', 'pizza', 'burger', 'chef'],
  boneka: ['doll', 'dollhouse', 'baby', 'babysitter'],
  bayi: ['baby', 'babysitter', 'toddler', 'newborn'],
  putri: ['princess', 'mermaid', 'fairy', 'unicorn', 'royal'],
  peri: ['fairy', 'mermaid', 'princess', 'unicorn', 'magic'],
  dekorasi: ['decor', 'decorate', 'house design', 'home design', 'organizing', 'cleaning', 'tidy'],
  cewek: ['girls', 'girl', 'dress up', 'makeup', 'salon', 'princess', 'cooking', 'love', 'fashion'],
  cacing: ['worm', 'snake', 'slither', 'serpent'],
  ular: ['snake', 'worm', 'slither'],
  'bola tumpuk': ['stack ball', 'ball stack', 'merge ball', 'ball sort', 'drop ball', 'helix', '2048', 'ball', 'bubble'],
  'gabung bola': ['merge ball', 'ball sort', '2048', 'stack ball', 'ball'],
  'match 3': ['match 3', 'match-3', 'match3', 'candy', 'jewel', 'gem', 'bubble shooter', 'bejeweled'],
  permata: ['jewel', 'gem', 'diamond', 'candy', 'match 3'],
  puzzle: ['puzzle', 'block', 'sort', 'merge', 'tile', 'jigsaw'],
  balap: ['racing', 'race', 'drift', 'car', 'kart', 'rally', 'parking'],
  tembak: ['shooting', 'shooter', 'sniper', 'gun', 'fps', 'commando'],
  anak: ['kids', 'coloring', 'drawing', 'abc', 'alphabet', 'numbers', 'learning'],
  '2 player': ['2 player', 'two player', 'multiplayer', 'versus', 'pvp'],
};

const NAMED_HTML_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  rsquo: "'",
  lsquo: "'",
  rdquo: '"',
  ldquo: '"',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  copy: '©',
  reg: '®',
  trade: '™',
  atilde: 'ã',
  Atilde: 'Ã',
  aacute: 'á',
  Aacute: 'Á',
  agrave: 'à',
  Agrave: 'À',
  acirc: 'â',
  Acirc: 'Â',
  auml: 'ä',
  Auml: 'Ä',
  eacute: 'é',
  Eacute: 'É',
  egrave: 'è',
  Egrave: 'È',
  ecirc: 'ê',
  Ecirc: 'Ê',
  iacute: 'í',
  Iacute: 'Í',
  oacute: 'ó',
  Oacute: 'Ó',
  ocirc: 'ô',
  Ocirc: 'Ô',
  otilde: 'õ',
  Otilde: 'Õ',
  ouml: 'ö',
  Ouml: 'Ö',
  uacute: 'ú',
  Uacute: 'Ú',
  uuml: 'ü',
  Uuml: 'Ü',
  ccedil: 'ç',
  Ccedil: 'Ç',
  ntilde: 'ñ',
  Ntilde: 'Ñ',
};

function decodeHtmlPass(str: string): string {
  return str
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : _m;
    })
    .replace(/&#(\d+);/g, (_m, dec: string) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : _m;
    })
    .replace(/&([a-zA-Z]+);/g, (m, name: string) => NAMED_HTML_ENTITIES[name] ?? m);
}

/** Decode single, double, or triple-encoded HTML entities from GameMonetize RSS titles/descriptions. */
export function decodeHtmlEntities(input: string): string {
  if (!input || !input.includes('&')) return input;
  let current = input;
  for (let pass = 0; pass < 3; pass++) {
    const next = decodeHtmlPass(current);
    if (next === current || !next.includes('&')) return next;
    current = next;
  }
  return current;
}

export function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizePopularity(raw: unknown): GamePopularity {
  if (typeof raw === 'string' && ALLOWED_POPULARITIES.includes(raw as GamePopularity)) {
    return raw as GamePopularity;
  }
  return 'newest';
}

export function normalizeGameMonetizeList(raw: unknown): GenvarGameItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: GenvarGameItem[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    const id = String(item.id ?? '').trim();
    if (!id || seen.has(id)) continue;
    if (!isSafeHttpUrl(item.url)) continue;

    const title = decodeHtmlEntities(String(item.title ?? '').trim());
    if (!title) continue;

    const thumb = isSafeHttpUrl(item.thumb) ? item.thumb.trim() : '';
    const category = decodeHtmlEntities(String(item.category ?? 'Umum').trim()) || 'Umum';
    const description = decodeHtmlEntities(String(item.description ?? '').trim());
    const instructions = decodeHtmlEntities(String(item.instructions ?? '').trim());
    const rawTags = String(item.tags ?? '');
    const tags = rawTags
      ? rawTags
          .split(',')
          .map((t) => decodeHtmlEntities(t.trim()))
          .filter(Boolean)
          .slice(0, 10)
      : [];

    const width = Number.parseInt(String(item.width ?? ''), 10) || 1280;
    const height = Number.parseInt(String(item.height ?? ''), 10) || 720;

    seen.add(id);
    result.push({
      id,
      title,
      description,
      instructions,
      url: item.url.trim(),
      category,
      tags,
      thumb,
      width,
      height,
    });
  }

  return result;
}

/** Score a game for a given collection. Higher score = stronger match & lighter for Redmi A5. Returns 0 if unmatched. */
export function scoreGameForCollection(game: GenvarGameItem, collectionId: string): number {
  const compiled = COMPILED_COLLECTIONS.get(collectionId);
  if (!compiled) return 0;

  let score = 0;
  const tagsJoined = game.tags.join(', ');
  const catLower = game.category.toLowerCase();

  if (compiled.priorityRe?.test(game.title)) score += 10;
  if (compiled.titleRe?.test(game.title)) score += 10;
  if (compiled.tagRe?.test(tagsJoined)) score += 6;
  if (compiled.categorySet.has(catLower) || compiled.tagRe?.test(game.category)) score += 5;

  if (score === 0) return 0;

  // Redmi A5 polish: prefer sharp thumbnails & lightweight 2D/casual builds when relevance ties.
  if (game.thumb && /512x384/i.test(game.thumb)) score += 1.5;
  else if (game.thumb) score += 0.5;
  if (!/\b3d\b/i.test(game.title) && !game.tags.some((t) => /^3d$/i.test(t))) {
    score += 1;
  }
  return score;
}

export function buildCategoryCounts(games: GenvarGameItem[]): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const g of games) {
    if (!g.category) continue;
    map.set(g.category, (map.get(g.category) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function buildCollectionCounts(games: GenvarGameItem[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const col of GAME_COLLECTIONS) {
    let total = 0;
    for (const g of games) {
      if (scoreGameForCollection(g, col.id) > 0) total++;
    }
    counts[col.id] = total;
  }
  return counts;
}

export function expandSearchTerms(rawQuery: string): string[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const terms = new Set<string>([q]);
  if (SMART_SEARCH_ALIASES[q]) {
    for (const alias of SMART_SEARCH_ALIASES[q]) terms.add(alias);
  } else {
    // Also expand partial phrase matches (e.g., "angry bird", "dress up", "bola tumpuk")
    for (const [key, aliases] of Object.entries(SMART_SEARCH_ALIASES)) {
      if (q === key || (key.length >= 4 && q.includes(key))) {
        for (const alias of aliases) terms.add(alias);
      }
    }
  }
  return Array.from(terms);
}

export interface FilterPaginateOptions {
  category?: string;
  collection?: string;
  query?: string;
  page?: number;
  amount?: number;
}

export function filterAndPaginateGames(
  games: GenvarGameItem[],
  options: FilterPaginateOptions
): {
  total: number;
  totalPages: number;
  page: number;
  amount: number;
  hasMore: boolean;
  games: GenvarGameItem[];
} {
  const amount = Math.min(100, Math.max(1, Math.floor(options.amount ?? 100)));
  const requestedPage = Math.max(1, Math.floor(options.page ?? 1));
  const category = (options.category ?? 'All').trim();
  const collection = (options.collection ?? '').trim();
  const query = (options.query ?? '').trim().toLowerCase();

  let filtered: GenvarGameItem[] = games;
  const scores = new Map<string, number>();

  if (collection && COMPILED_COLLECTIONS.has(collection)) {
    const scored: { g: GenvarGameItem; s: number }[] = [];
    for (const g of filtered) {
      const s = scoreGameForCollection(g, collection);
      if (s > 0) {
        scored.push({ g, s });
        scores.set(g.id, s);
      }
    }
    scored.sort((a, b) => b.s - a.s);
    filtered = scored.map((x) => x.g);
  }

  if (category && category.toLowerCase() !== 'all') {
    const target = category.toLowerCase();
    filtered = filtered.filter((g) => g.category.toLowerCase() === target);
  }

  if (query) {
    const terms = expandSearchTerms(query);
    const termRe = makeWordRegex(terms);
    const exactWordRe = query.length <= 3 ? makeWordRegex([query]) : null;
    const scoredQuery: { g: GenvarGameItem; s: number }[] = [];
    for (const g of filtered) {
      const titleLower = g.title.toLowerCase();
      const catLower = g.category.toLowerCase();
      const tagsLower = g.tags.join(' ').toLowerCase();
      let s = 0;

      // Exact literal match in title gets highest rank (word-bounded for short terms like "tom" / "gta").
      const exactTitleHit = exactWordRe ? exactWordRe.test(g.title) : titleLower.includes(query);
      if (exactTitleHit) s += 20;
      else if (termRe && termRe.test(g.title)) s += 12;

      const exactCatHit = exactWordRe ? exactWordRe.test(g.category) : catLower.includes(query);
      if (exactCatHit || (termRe && termRe.test(g.category))) s += 6;
      const exactTagHit = exactWordRe ? exactWordRe.test(tagsLower) : tagsLower.includes(query);
      if (exactTagHit || (termRe && termRe.test(tagsLower))) s += 6;

      if (s > 0) {
        if (g.thumb && /512x384/i.test(g.thumb)) s += 1;
        if (!/\b3d\b/i.test(g.title)) s += 0.5;
        s += scores.get(g.id) ?? 0;
        scoredQuery.push({ g, s });
      }
    }
    scoredQuery.sort((a, b) => b.s - a.s);
    filtered = scoredQuery.map((x) => x.g);
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / amount));
  const start = (requestedPage - 1) * amount;
  const slice = start >= total ? [] : filtered.slice(start, start + amount);
  const hasMore = start + slice.length < total;

  return {
    total,
    totalPages,
    page: requestedPage,
    amount,
    hasMore,
    games: slice,
  };
}

export function buildGameMonetizeRssUrl(params: {
  page?: number;
  category?: string;
  popularity?: GamePopularity;
  amount?: number | 'All';
}): string {
  const page = Math.max(1, Math.floor(params.page ?? 1));
  const category = params.category?.trim() || 'All';
  const popularity = normalizePopularity(params.popularity);
  const amount = params.amount ?? 100;
  const sp = new URLSearchParams({
    format: 'json',
    category,
    type: 'html5',
    popularity,
    company: 'All',
    amount: String(amount),
    page: String(page),
  });
  return `${GAMEMONETIZE_BASE_URL}?${sp.toString()}`;
}

export function mergeUniqueGames(
  existing: GenvarGameItem[],
  incoming: GenvarGameItem[]
): GenvarGameItem[] {
  if (incoming.length === 0) return existing;
  const seen = new Set(existing.map((g) => g.id));
  const added: GenvarGameItem[] = [];
  for (const g of incoming) {
    if (!seen.has(g.id)) {
      seen.add(g.id);
      added.push(g);
    }
  }
  return added.length > 0 ? [...existing, ...added] : existing;
}
