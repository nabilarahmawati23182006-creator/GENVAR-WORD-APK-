export type AppPhase = 'splash' | 'login' | 'dorr' | 'home';

export type MainTab = 'beranda' | 'jelajahi' | 'toko' | 'studio' | 'pesan' | 'profil';

export type HomeFeedTab =
  | 'saran'
  | 'mengikuti'
  | 'teman'
  | 'lokal'
  | 'komunitas'
  | 'mini-drama'
  | 'live'
  | 'untuk-anda'
  | 'video-panjang'
  | 'kartun'
  | 'berita'
  | 'browser';

export type AppLanguage = 'id' | 'su' | 'jv' | 'en';

export type BadgeShape = 'seal' | 'rosette' | 'shield' | 'hexagon' | 'diamond';

export type BadgeStyle = 'glossy' | 'metallic' | 'neon' | 'halo';

export interface BadgeItem {
  id: string;
  index: number;
  name: string;
  colorGroup: string;
  primaryColor: string;
  secondaryColor: string;
  checkColor: string;
  shape: BadgeShape;
  style: BadgeStyle;
}

export interface CommentReply {
  id: string;
  author: string;
  handle: string;
  text: string;
  timestamp: string;
  likes: number;
  badgeId?: string;
}

export interface CommentItem {
  id: string;
  author: string;
  handle: string;
  text: string;
  timestamp: string;
  likes: number;
  dislikes?: number;
  badgeId?: string;
  mediaUrl?: string;
  stickerLabel?: string;
  voiceNoteUrl?: string;
  voiceNoteDuration?: string;
  isCreator?: boolean;
  replies?: CommentReply[];
}

export interface MusicCreatorVideo {
  id: string;
  badge?: 'Orisinal' | 'Templat';
  trending?: boolean;
  title: string;
  creator: string;
  views: string;
  gradient: [string, string];
}

export interface LocalContentCard {
  id: string;
  title: string;
  creator: string;
  city: string;
  filter: 'Pesanan GO' | 'Promo' | 'Must Eat' | 'LIVE';
  likes: number;
  gradient: [string, string, string];
  tag: string;
  priceLabel?: string;
}

export interface TrendingSearchEntry {
  id: string;
  query: string;
  subtitle: string;
  isHot?: boolean;
  isRising?: boolean;
}

export interface ShopSearchSuggestion {
  id: string;
  label: string;
  isStore?: boolean;
  accentColor: string;
  query: string;
}

export type PostFormat = 'video-pendek' | 'foto' | 'berita' | 'video-panjang' | 'kartun';

export interface FeedPost {
  id: string;
  tab: HomeFeedTab;
  format: PostFormat;
  author: string;
  handle: string;
  authorBadgeId: string;
  location: string;
  caption: string;
  musicTitle: string;
  likes: number;
  comments: CommentItem[];
  shares: number;
  saves: number;
  liked?: boolean;
  saved?: boolean;
  isUserPost?: boolean;
  gradient: [string, string, string];
  accentColor: string;
  duration?: string;
  category: string;
  mediaUrl?: string;
  filterCss?: string;
  marqueeText?: string;
  stickerId?: string;
  viewCount: string;
  postedAt: string;
  isLive?: boolean;
  liveViewers?: number;
  songTitle?: string;
  artistName?: string;
  lyrics?: string[];
  lyricsSummary?: string;
  hashtags?: string[];
  playlistTitle?: string;
  // Blueprint Tahap Final & 9-Screen Creation metadata
  privacy?: 'Semua orang' | 'Teman' | 'Hanya Anda';
  coverStyle?: 'Tak ada' | 'Standar' | 'Vector' | 'Glitch' | 'Tint';
  coverImageUrl?: string;
  isAiGenerated?: boolean;
  isHighQualityHd?: boolean;
  allowComments?: boolean;
  allowReuse?: boolean;
  isTemplate?: boolean;
  saveToDevice?: boolean;
  downloadWithWatermark?: boolean;
  ageRestricted18?: boolean;
  visualSearchEnabled?: boolean;
  videoLanguage?: string;
  contentDisclosure?: string;
  linkedLiveEvent?: string;
  soundVolume?: { original: number; music: number };
  musicAudioUrl?: string;
  musicTrim?: { startSec: number; endSec: number };
  mediaKind?: 'video' | 'image';
  locationList?: string[];
  effectName?: string;
}

export interface ContentDraft {
  id: string;
  updatedAt: string;
  caption: string;
  location: string;
  locationList: string[];
  hashtags: string[];
  musicTitle: string;
  effectName: string;
  privacy: 'Semua orang' | 'Teman' | 'Hanya Anda';
  coverStyle: 'Tak ada' | 'Standar' | 'Vector' | 'Glitch' | 'Tint';
  mediaUrl?: string;
  filterCss?: string;
  duration: string;
  gradient: [string, string, string];
  coverText?: string;
}

export interface StudioPrefill {
  tag?: string;
  location?: string;
  mode?: 'kamera' | 'buat' | 'live' | 'drama';
  soundTitle?: string;
  dramaScript?: string;
  dramaSeriesId?: string;
  dramaFilter?: DramaFilterKey;
}

export type DramaFilterKey = 'Romantis' | 'Melankolis' | 'Tegang' | 'Komedi';

export interface DramaEpisode {
  id: string;
  number: number;
  title: string;
  duration: string;
  script: string;
  scenes: string[];
  filterKey: DramaFilterKey;
  musicTitle: string;
  mediaUrl?: string;
  gradient: [string, string, string];
  views: string;
  likes: number;
  postedAt: string;
}

export interface DramaSeries {
  id: string;
  title: string;
  creator: string;
  handle: string;
  genre: DramaFilterKey;
  synopsis: string;
  posterGradient: [string, string, string];
  followersCount: number;
  isUserCreated?: boolean;
  linkedLive?: boolean;
  episodes: DramaEpisode[];
}

export interface CabinetCategory {
  id: string;
  name: string;
  topicCountLabel: string;
  doorColor: string;
  accentColor: string;
  description: string;
  iconKey: string;
  trendingTopics: string[];
  featuredCreators: { name: string; handle: string; followers: string }[];
}

export interface ProductItem {
  id: string;
  title: string;
  seller: string;
  sellerBadgeId: string;
  price: number;
  originalPrice: number;
  stock: number;
  sold: number;
  rating: number;
  reviewCount: number;
  category: string;
  description: string;
  gradient: [string, string];
  iconKey: string;
  imageUrl?: string;
  isUserProduct?: boolean;
  flashSale?: boolean;
  cod?: boolean;
  fastShipLabel?: string;
  freeReturn?: boolean;
}

export interface CartItem {
  product: ProductItem;
  qty: number;
}

export interface WithdrawalRecord {
  id: string;
  methodId: string;
  methodName: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  timestamp: string;
  status: 'Berhasil' | 'Diproses';
}

export type ChatSection = 'masuk' | 'whatsapp' | 'grup' | 'panggilan';

export interface ChatMessage {
  id: string;
  sender: 'me' | 'other';
  authorName?: string;
  text: string;
  timestamp: string;
  type: 'text' | 'voice' | 'image' | 'sticker';
  voiceDuration?: string;
  imageUrl?: string;
  stickerId?: string;
}

export interface ChatThread {
  id: string;
  section: Exclude<ChatSection, 'panggilan'>;
  name: string;
  handleOrPhone: string;
  badgeId?: string;
  online: boolean;
  unread: number;
  accentColor: string;
  memberCount?: number;
  messages: ChatMessage[];
}

export interface CallLog {
  id: string;
  name: string;
  type: 'suara' | 'video';
  direction: 'masuk' | 'keluar' | 'terlewat';
  timestamp: string;
  duration: string;
  accentColor: string;
}

export interface UserProfile {
  name: string;
  handle: string;
  bio: string;
  location: string;
  followers: number;
  following: number;
  totalLikes: number;
  activeBadgeId: string;
  avatarColor: string;
  avatarUrl?: string;
  bannerGradient: [string, string, string];
  bannerUrl?: string;
  provider?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  kind: 'like' | 'coin' | 'shop' | 'system' | 'message';
}

export interface UserAccountRecord {
  id: string;
  name: string;
  handle: string;
  birthDate?: string;
  avatarColor: string;
  activeBadgeId: string;
}

export interface AppSettings {
  language: AppLanguage;
  privateAccount: boolean;
  showActivityStatus: boolean;
  allowMessagesFromEveryone: boolean;
  reducedMotion: boolean;
  themeMode: 'emerald-dark' | 'emerald-light';
  savedPattern: number[];
  fingerprintEnabled: boolean;
  faceIdEnabled: boolean;
  shareProfileOnLink?: boolean;
  allowDownloads?: boolean;
  followingListVisibility?: 'Semua orang' | 'Teman' | 'Hanya Anda';
  likedVideosVisibility?: 'Semua orang' | 'Teman' | 'Hanya Anda';
  profileViewersEnabled?: boolean;
  liteMode?: boolean;
  dataSaver?: boolean;
  offlineCacheMb?: number;
  emailNotifications?: boolean;
}

export interface BankMethod {
  id: string;
  name: string;
  kind: 'bank' | 'ewallet';
  brandColor: string;
  accentColor: string;
  shortLabel: string;
  feeLabel: string;
}
