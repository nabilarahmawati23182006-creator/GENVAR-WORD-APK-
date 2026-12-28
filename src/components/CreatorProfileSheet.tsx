import React, { useMemo } from 'react';
import { Check, Grid, Heart, MessageCircle, Play, UserPlus, X } from 'lucide-react';
import { BadgeIcon } from './BadgeIcon';
import { formatCompactNumber } from '../utils/genvarLogic';
import { soundEngine } from '../utils/soundEngine';
import type { BadgeItem, FeedPost } from '../types';

interface CreatorProfileSheetProps {
  creator: {
    author: string;
    handle: string;
    accentColor: string;
    badgeId?: string;
    location?: string;
  } | null;
  posts: FeedPost[];
  badges: BadgeItem[];
  isFollowed: boolean;
  onToggleFollow: (handle: string, name: string) => void;
  onOpenChat: (creator: { author: string; handle: string }) => void;
  onSelectPost: (postId: string) => void;
  onClose: () => void;
}

export const CreatorProfileSheet: React.FC<CreatorProfileSheetProps> = ({
  creator,
  posts,
  badges,
  isFollowed,
  onToggleFollow,
  onOpenChat,
  onSelectPost,
  onClose,
}) => {
  const badgeMap = useMemo(() => new Map(badges.map((b) => [b.id, b])), [badges]);

  const creatorPosts = useMemo(() => {
    if (!creator) return [];
    return posts.filter((p) => p.handle === creator.handle);
  }, [posts, creator]);

  const totalLikes = useMemo(
    () => creatorPosts.reduce((sum, p) => sum + p.likes, 0),
    [creatorPosts]
  );

  if (!creator) return null;
  const badge = creator.badgeId ? badgeMap.get(creator.badgeId) : undefined;
  const pseudoFollowers = 12400 + creatorPosts.length * 820 + (isFollowed ? 1 : 0);

  return (
    <div
      className="fixed inset-0 z-[72] flex flex-col justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Profil ${creator.author}`}
    >
      <button
        type="button"
        aria-label="Tutup profil pengguna"
        className="flex-1 w-full"
        onClick={onClose}
      />
      <div className="mx-auto flex max-h-[82dvh] w-full max-w-lg flex-col rounded-t-3xl bg-[#041410] text-white border-t border-emerald-400/35 shadow-2xl overflow-hidden">
        {/* Top Cover */}
        <div
          className="relative px-5 pt-5 pb-4 shrink-0"
          style={{
            background: `linear-gradient(135deg, ${creator.accentColor}, #064e3b 65%, #020605)`,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white hover:bg-black/70"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3.5 pr-10">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-white font-display text-2xl font-black text-white shadow-xl"
              style={{ backgroundColor: creator.accentColor }}
            >
              {creator.author.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate font-display text-lg font-extrabold text-white">
                  {creator.author}
                </h2>
                {badge && <BadgeIcon badge={badge} size={15} />}
              </div>
              <p className="truncate text-xs font-semibold text-emerald-200">
                {creator.handle}
              </p>
              {creator.location && (
                <p className="mt-0.5 text-[11px] text-white/75">{creator.location}</p>
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-black/35 px-3 py-2.5 text-center">
            <div>
              <p className="font-display text-sm font-black tabular-nums">
                {creatorPosts.length}
              </p>
              <p className="text-[10px] text-emerald-200/80">Postingan</p>
            </div>
            <div>
              <p className="font-display text-sm font-black tabular-nums">
                {formatCompactNumber(pseudoFollowers)}
              </p>
              <p className="text-[10px] text-emerald-200/80">Pengikut</p>
            </div>
            <div>
              <p className="font-display text-sm font-black tabular-nums">
                {formatCompactNumber(totalLikes)}
              </p>
              <p className="text-[10px] text-emerald-200/80">Suka</p>
            </div>
          </div>

          <div className="mt-3 flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onToggleFollow(creator.handle, creator.author);
              }}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-extrabold transition ${
                isFollowed
                  ? 'border border-emerald-400/50 bg-emerald-950/70 text-emerald-200'
                  : 'bg-[#059669] text-white hover:bg-[#047857]'
              }`}
            >
              {isFollowed ? <Check className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              <span>{isFollowed ? 'Mengikuti' : 'Ikuti'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenChat({ author: creator.author, handle: creator.handle });
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-white/25 bg-white/10 py-2.5 text-xs font-extrabold text-white hover:bg-white/20 transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Kirim Pesan</span>
            </button>
          </div>
        </div>

        {/* Posts Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-3 flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
            <Grid className="h-4 w-4" />
            <span>Karya {creator.author} ({creatorPosts.length})</span>
          </div>

          {creatorPosts.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              Belum ada postingan publik lainnya dari kreator ini.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {creatorPosts.map((p) => {
                const isVideo = Boolean(
                  p.mediaUrl && (p.mediaKind === 'video' || p.mediaUrl.startsWith('data:video/'))
                );
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectPost(p.id);
                    }}
                    className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-white/10 text-left"
                    style={{
                      background: `linear-gradient(155deg, ${p.gradient[0]}, ${p.gradient[1]}, ${p.gradient[2]})`,
                    }}
                  >
                    {p.mediaUrl && !isVideo && (
                      <img
                        src={p.mediaUrl}
                        alt={p.caption}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/15" />
                    {isVideo && (
                      <Play className="absolute right-1.5 top-1.5 h-3.5 w-3.5 fill-white text-white drop-shadow" />
                    )}
                    <div className="absolute inset-x-1.5 bottom-1.5 space-y-0.5">
                      <p className="line-clamp-2 text-[9px] font-bold leading-tight text-white">
                        {p.caption}
                      </p>
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-200 tabular-nums">
                        <Heart className="h-2.5 w-2.5 fill-emerald-300 text-emerald-300" />
                        {formatCompactNumber(p.likes)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
