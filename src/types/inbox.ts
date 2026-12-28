export type ChatMediaType =
  | 'text'
  | 'voice'
  | 'image'
  | 'video'
  | 'document'
  | 'location'
  | 'contact'
  | 'sticker'
  | 'gif'
  | 'product';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface MessageReaction {
  emoji: string;
  by: string; // handle
}

export interface ProductAttachment {
  productId: string;
  title: string;
  price: number;
  seller: string;
  imageUrl?: string;
}

export interface LocationAttachment {
  lat: number;
  lng: number;
  label: string;
}

export interface ContactAttachment {
  handle: string;
  name: string;
  accentColor: string;
}

export interface DocumentAttachment {
  name: string;
  sizeLabel: string;
  dataUrl: string;
  mimeType: string;
}

export interface InboxMessage {
  id: string;
  threadId: string;
  senderHandle: string;
  senderName: string;
  text: string;
  type: ChatMediaType;
  timestamp: string;
  createdAt: number;
  status: MessageStatus;
  readBy: string[];
  deliveredTo: string[];
  replyTo?: {
    id: string;
    senderName: string;
    text: string;
  };
  forwarded?: boolean;
  starredBy?: string[];
  reactions?: MessageReaction[];
  deletedForAll?: boolean;
  voiceDuration?: string;
  mediaUrl?: string;
  stickerId?: string;
  gifId?: string;
  document?: DocumentAttachment;
  location?: LocationAttachment;
  contact?: ContactAttachment;
  product?: ProductAttachment;
}

export interface InboxThread {
  id: string;
  kind: 'dm' | 'group' | 'seller';
  name: string;
  handleOrLabel: string;
  avatarColor: string;
  badgeId?: string;
  participants: string[]; // handles
  admins: string[]; // handles (for groups)
  description?: string;
  productId?: string; // for seller chats
  productTitle?: string;
  productPrice?: number;
  pinnedBy?: string[];
  mutedBy?: string[];
  archivedBy?: string[];
  lockedBy?: string[];
  unreadBy: Record<string, number>;
  updatedAt: number;
  lastMessage?: InboxMessage | null;
  messages: InboxMessage[];
}

export interface DirectoryUser {
  handle: string;
  name: string;
  bio: string;
  location: string;
  avatarColor: string;
  badgeId?: string;
  online: boolean;
  lastSeen: number;
  isOfficial?: boolean;
  isSeller?: boolean;
  sellerStore?: string;
  verified?: boolean;
}

export interface FriendRequestItem {
  id: string;
  fromHandle: string;
  toHandle: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: number;
}

export interface InboxStory {
  id: string;
  authorHandle: string;
  authorName: string;
  avatarColor: string;
  kind: 'text' | 'image';
  text: string;
  imageUrl?: string;
  bgColor: string;
  createdAt: number;
  expiresAt: number;
  viewedBy: string[];
}

export interface InboxCallRecord {
  id: string;
  roomId?: string;
  fromHandle: string;
  fromName: string;
  toHandle: string;
  toName: string;
  type: 'suara' | 'video';
  isGroup?: boolean;
  participantHandles?: string[];
  status: 'terjawab' | 'terlewat' | 'ditolak' | 'sibuk' | 'offline';
  durationSec: number;
  createdAt: number;
  accentColor: string;
}

export interface InboxSystemNotif {
  id: string;
  category: 'genvar' | 'akun' | 'publik';
  source: string;
  title: string;
  summary: string;
  detail: string;
  timeLabel: string;
  createdAt: number;
  actionLabel: string;
  readBy: string[];
  icon: 'brand' | 'mail' | 'public' | 'shield';
}

export interface InboxActivityNotif {
  id: string;
  kind: 'like' | 'comment' | 'reply' | 'mention' | 'follow';
  actorHandle: string;
  actorName: string;
  actorColor: string;
  targetPostId?: string;
  targetCommentId?: string;
  targetHandle?: string;
  text: string;
  timeLabel: string;
  createdAt: number;
  readBy: string[];
}

export interface PublicAspirationComment {
  id: string;
  authorHandle: string;
  authorName: string;
  text: string;
  createdAt: number;
  flagged?: boolean;
}

export interface PublicAspirationPost {
  id: string;
  authorHandle: string;
  authorName: string;
  roleLabel: string;
  channel: string;
  title: string;
  body: string;
  likes: string[]; // handles
  shares: number;
  comments: PublicAspirationComment[];
  createdAt: number;
  isLive?: boolean;
}

export interface InboxUserPrefs {
  handle: string;
  activeVisibility: 'publik' | 'teman' | 'tidak';
  blockedHandles: string[];
  followingHandles: string[];
  pinHash?: string; // server-stored salted hash
  hasPin: boolean;
  martLinked: boolean;
  soundEnabled: boolean;
  readReceipts: boolean;
  dataSaver: boolean;
}

export interface InboxBootstrapPayload {
  me: DirectoryUser;
  prefs: InboxUserPrefs;
  users: DirectoryUser[];
  threads: InboxThread[];
  stories: InboxStory[];
  calls: InboxCallRecord[];
  friendRequests: FriendRequestItem[];
  systemNotifs: InboxSystemNotif[];
  activityNotifs: InboxActivityNotif[];
  publicPosts: PublicAspirationPost[];
}
