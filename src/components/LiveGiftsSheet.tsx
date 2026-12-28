import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Coins,
  Crown,
  Gift,
  Heart,
  History,
  Music2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  GIFT_CATEGORIES,
  LIVE_GIFTS_1000,
  type GiftCategoryName,
  type LiveGiftItem,
} from '../data/liveGifts1000';
import { soundEngine } from '../utils/soundEngine';

export interface GiftHistoryEntry {
  id: string;
  giftName: string;
  icon: string;
  coins: number;
  combo: number;
  time: string;
}

interface LiveGiftsSheetProps {
  isOpen: boolean;
  hostName: string;
  balance: number;
  onClose: () => void;
  onSendGift: (gift: LiveGiftItem, combo: number) => void;
  onOpenTopUp: () => void;
  history: GiftHistoryEntry[];
}

export const LiveGiftsSheet: React.FC<LiveGiftsSheetProps> = ({
  isOpen,
  hostName,
  balance,
  onClose,
  onSendGift,
  onOpenTopUp,
  history,
}) => {
  const [drawerTab, setDrawerTab] = useState<'hadiah' | 'lagu' | 'interaktif' | 'riwayat'>('hadiah');
  const [activeCategory, setActiveCategory] = useState<'Semua' | 'Favorit' | 'VIP' | GiftCategoryName>('Semua');
  const [search, setSearch] = useState('');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(['gift-0001', 'gift-0051', 'gift-0701']);
  const [selectedGift, setSelectedGift] = useState<LiveGiftItem>(LIVE_GIFTS_1000[0]);
  const [comboCount, setComboCount] = useState(1);
  const [visibleLimit, setVisibleLimit] = useState(80);
  const [previewAnim, setPreviewAnim] = useState<LiveGiftItem | null>(null);

  const filteredGifts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LIVE_GIFTS_1000.filter((g) => {
      if (activeCategory === 'Favorit' && !favoriteIds.includes(g.id)) return false;
      if (activeCategory === 'VIP' && !g.isVip) return false;
      if (
        activeCategory !== 'Semua' &&
        activeCategory !== 'Favorit' &&
        activeCategory !== 'VIP' &&
        g.category !== activeCategory
      ) {
        return false;
      }
      if (q && !g.name.toLowerCase().includes(q) && !g.category.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activeCategory, favoriteIds, search]);

  if (!isOpen) return null;

  const shownGifts = filteredGifts.slice(0, visibleLimit);

  const toggleFav = (id: string) => {
    soundEngine.playClick();
    setFavoriteIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleTriggerSend = (gift: LiveGiftItem) => {
    setSelectedGift(gift);
    setPreviewAnim(gift);
    onSendGift(gift, comboCount);
    setTimeout(() => setPreviewAnim(null), 1600);
  };

  return (
    <div className="fixed inset-0 z-[75] flex flex-col justify-end bg-black/45">
      {/* Optional animation preview pop */}
      {previewAnim && (
        <div className="pointer-events-none fixed inset-x-0 top-1/4 z-[78] flex flex-col items-center justify-center animate-bounce">
          <div className="flex items-center gap-3 rounded-full border border-emerald-300 bg-gradient-to-r from-[#047857]/95 to-[#10b981]/95 px-6 py-3 text-white shadow-2xl">
            <span className="text-4xl">{previewAnim.icon}</span>
            <div>
              <p className="text-xs font-black">{previewAnim.name}</p>
              <p className="text-[11px] font-bold text-amber-300">x{comboCount} · Terkirim ke {hostName}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex max-h-[72dvh] w-full flex-col rounded-t-3xl border-t border-emerald-300/60 bg-white text-slate-900 shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#047857] to-[#10b981] text-white shrink-0">
              <Gift className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-slate-900">
                Katalog 1.000 Hadiah Virtual Unik
              </p>
              <p className="text-[10px] font-semibold text-[#059669]">
                {LIVE_GIFTS_1000.length.toLocaleString('id-ID')} hadiah · 20 kategori · Tanpa duplikasi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup hadiah"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search + Combo + VIP */}
        {drawerTab === 'hadiah' && (
          <div className="space-y-2 px-4 pt-2.5 shrink-0">
            <div className="flex items-center gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
                <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleLimit(80);
                  }}
                  placeholder="Cari 1.000 hadiah (Naga, Mawar, Kopi, VIP...)"
                  className="flex-1 bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                {search && (
                  <button type="button" onClick={() => setSearch('')} className="text-slate-400">
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setComboCount((c) => (c === 1 ? 5 : c === 5 ? 10 : c === 10 ? 99 : 1));
                }}
                className="shrink-0 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-black text-[#047857]"
              >
                Combo x{comboCount}
              </button>
            </div>

            {/* 20 Categories horizontal chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              {(['Semua', 'Favorit', 'VIP', ...GIFT_CATEGORIES] as const).map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveCategory(cat);
                      setVisibleLimit(80);
                    }}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      active
                        ? 'bg-[#059669] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-[#047857]'
                    }`}
                  >
                    {cat === 'VIP' && <Crown className="h-3 w-3 text-amber-300" />}
                    {cat === 'Favorit' && <Heart className="h-3 w-3" />}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Content body */}
        <div className="flex-1 overflow-y-auto px-3 py-2.5">
          {drawerTab === 'hadiah' && (
            <>
              <div className="grid grid-cols-4 gap-2">
                {shownGifts.map((gift) => {
                  const isSel = selectedGift.id === gift.id;
                  const isFav = favoriteIds.includes(gift.id);
                  return (
                    <div
                      key={gift.id}
                      onClick={() => setSelectedGift(gift)}
                      className={`relative flex cursor-pointer flex-col items-center rounded-2xl border p-2 text-center transition ${
                        isSel
                          ? 'border-[#059669] bg-emerald-50/80 shadow-sm'
                          : 'border-slate-100 bg-white hover:border-emerald-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFav(gift.id);
                        }}
                        aria-label={`Favorit ${gift.name}`}
                        className="absolute right-1 top-1 text-slate-300 hover:text-[#059669]"
                      >
                        <Heart
                          className={`h-3 w-3 ${isFav ? 'fill-[#059669] text-[#059669]' : ''}`}
                        />
                      </button>
                      {gift.isVip && (
                        <Crown className="absolute left-1 top-1 h-3 w-3 text-amber-500" />
                      )}
                      <span className="mt-1 text-2xl leading-none">{gift.icon}</span>
                      <p className="mt-1 line-clamp-1 text-[10px] font-bold text-slate-800">
                        {gift.name}
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[#047857]">
                        {gift.isFree ? (
                          'Gratis'
                        ) : (
                          <>
                            <Coins className="h-2.5 w-2.5 text-amber-500" />
                            <span>{gift.coins}</span>
                          </>
                        )}
                      </p>
                    </div>
                  );
                })}
              </div>

              {filteredGifts.length > shownGifts.length && (
                <button
                  type="button"
                  onClick={() => setVisibleLimit((n) => n + 120)}
                  className="mt-3 w-full rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-xs font-extrabold text-[#047857]"
                >
                  Muat lebih banyak ({filteredGifts.length - shownGifts.length} tersisa dari {filteredGifts.length})
                </button>
              )}

              {filteredGifts.length === 0 && (
                <p className="py-10 text-center text-xs text-slate-500">
                  Tidak ada hadiah sesuai pencarian.
                </p>
              )}
            </>
          )}

          {drawerTab === 'lagu' && (
            <div className="space-y-2">
              {['Cahaya Hijau Emerald', 'Aku tersungkur merindu', 'Senja di Pelabuhan Ratu', 'Remix JJ 2026'].map(
                (t) => (
                  <div
                    key={t}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669]">
                        <Music2 className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-extrabold text-slate-900">{t}</p>
                        <p className="text-[10px] text-slate-500">Minta Host putar lagu ini saat LIVE</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onSendGift({ ...LIVE_GIFTS_1000[400], name: `Request: ${t}` }, 1);
                      }}
                      className="rounded-full bg-[#059669] px-3 py-1 text-[10px] font-extrabold text-white"
                    >
                      Request
                    </button>
                  </div>
                )
              )}
            </div>
          )}

          {drawerTab === 'interaktif' && (
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { title: 'Boost PK 2x', desc: 'Gandakan skor Battle selama 30 detik', icon: '⚡' },
                { title: 'Hujan Koin Room', desc: 'Bagikan kejutan koin untuk penonton aktif', icon: '🪙' },
                { title: 'Lampu Sorot Host', desc: 'Animasi sorotan Emerald layar penuh', icon: '🔦' },
                { title: 'Confetti Nusantara', desc: 'Taburan konfeti hijau-emas perayaan', icon: '🎊' },
              ].map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    handleTriggerSend({ ...LIVE_GIFTS_1000[800], name: item.title, icon: item.icon, coins: 15 });
                  }}
                  className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3 text-left hover:bg-emerald-100/70"
                >
                  <span className="text-2xl">{item.icon}</span>
                  <p className="mt-1 text-xs font-extrabold text-slate-900">{item.title}</p>
                  <p className="text-[10px] text-slate-500">{item.desc}</p>
                </button>
              ))}
            </div>
          )}

          {drawerTab === 'riwayat' && (
            <div className="space-y-2">
              {history.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  Belum ada riwayat pengiriman hadiah di sesi ini.
                </p>
              ) : (
                history.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{h.icon}</span>
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {h.giftName} <span className="text-[#059669]">x{h.combo}</span>
                        </p>
                        <p className="text-[10px] text-slate-400">{h.time}</p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-[#047857]">
                      {h.coins === 0 ? 'Gratis' : `${h.coins * h.combo} Koin`}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Bottom action bar matching PDF Gambar 6: Hadiah | Lagu | Interaktif + Isi ulang > + Kirim */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-3 py-2.5 shrink-0">
          <div className="flex items-center gap-3 text-xs font-extrabold">
            {(
              [
                ['hadiah', 'Hadiah'],
                ['lagu', 'Lagu'],
                ['interaktif', 'Interaktif'],
                ['riwayat', 'Log'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setDrawerTab(k)}
                className={`inline-flex items-center gap-1 pb-0.5 transition ${
                  drawerTab === k
                    ? 'border-b-2 border-[#059669] text-[#047857]'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {k === 'riwayat' && <History className="h-3 w-3" />}
                {k === 'interaktif' && <Sparkles className="h-3 w-3" />}
                <span>{lbl}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenTopUp}
              className="inline-flex items-center gap-0.5 rounded-full border border-emerald-200 bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#047857]"
            >
              <Coins className="h-3 w-3 text-amber-500" />
              <span>{balance.toLocaleString('id-ID')}</span>
              <span className="ml-0.5 text-slate-400">Isi ulang</span>
              <ChevronRight className="h-3 w-3" />
            </button>
            {drawerTab === 'hadiah' && (
              <button
                type="button"
                onClick={() => handleTriggerSend(selectedGift)}
                className="rounded-full bg-gradient-to-r from-[#047857] to-[#10b981] px-4 py-1.5 text-xs font-extrabold text-white shadow-sm hover:brightness-110"
              >
                Kirim
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
