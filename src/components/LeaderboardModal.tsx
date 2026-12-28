import React, { useMemo, useState } from 'react';
import { Award, Coins, Medal, Store, Trophy, Users, X } from 'lucide-react';
import { BadgeIcon } from './BadgeIcon';
import { GoldCoinSvg } from './BrandAssets';
import { EXTENDED_I18N, sortLeaderboard } from '../utils/featureHelpers';
import { formatCompactNumber, formatRupiah } from '../utils/genvarLogic';
import { soundEngine } from '../utils/soundEngine';
import type { AppLanguage, BadgeItem, ProductItem, UserProfile } from '../types';

interface LeaderboardModalProps {
  isOpen: boolean;
  language: AppLanguage;
  user: UserProfile;
  balance: number;
  badges: BadgeItem[];
  products: ProductItem[];
  onClose: () => void;
}

type BoardTab = 'kreator' | 'toko' | 'koin';

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  language,
  user,
  balance,
  badges,
  products,
  onClose,
}) => {
  const t = EXTENDED_I18N[language];
  const [tab, setTab] = useState<BoardTab>('kreator');

  const badgeMap = useMemo(() => {
    const m = new Map<string, BadgeItem>();
    for (const b of badges) m.set(b.id, b);
    return m;
  }, [badges]);

  const rankedCreators = useMemo(
    () =>
      sortLeaderboard([
        { id: 'cr-1', name: 'PT GENVAR WORD Official', handle: '@genvarword.id', badgeId: 'badge-021', metricValue: 4_820_000, metricLabel: '4.8jt', subtitle: '482.3rb suka · Jakarta' },
        { id: 'cr-2', name: 'Kartun GENVAR TV', handle: '@kartun.genvartv', badgeId: 'badge-101', metricValue: 2_140_000, metricLabel: '2.1jt', subtitle: '215rb suka · Studio Animasi' },
        { id: 'cr-3', name: 'Dina Kuliner Nusantara', handle: '@dinakuliner', badgeId: 'badge-043', metricValue: 1_310_000, metricLabel: '1.3jt', subtitle: '129.4rb suka · Bandung' },
        { id: 'cr-4', name: 'Arif Teknologi', handle: '@ariftech.id', badgeId: 'badge-005', metricValue: 940_000, metricLabel: '940rb', subtitle: '94.1rb suka · Surabaya' },
        {
          id: 'cr-me',
          name: `${user.name} (Anda)`,
          handle: user.handle,
          badgeId: user.activeBadgeId,
          metricValue: user.followers,
          metricLabel: formatCompactNumber(user.followers),
          subtitle: `${formatCompactNumber(user.totalLikes)} suka · ${user.location}`,
          isCurrentUser: true,
        },
      ]),
    [user]
  );

  const rankedStores = useMemo(() => {
    const salesBySeller = new Map<string, { sold: number; badgeId: string }>();
    for (const p of products) {
      const prev = salesBySeller.get(p.seller);
      salesBySeller.set(p.seller, {
        sold: (prev?.sold || 0) + p.sold,
        badgeId: p.sellerBadgeId,
      });
    }
    const list = Array.from(salesBySeller.entries()).map(([seller, info], i) => ({
      id: `st-${i}`,
      name: seller === user.name ? `${seller} (Toko Anda)` : seller,
      handle: info.sold >= 1000 ? 'Toko Unggulan' : 'Toko Kreator',
      badgeId: info.badgeId,
      metricValue: info.sold,
      metricLabel: `${formatCompactNumber(info.sold)} terjual`,
      subtitle: 'Penilaian rata-rata 4.9 / 5.0',
      isCurrentUser: seller === user.name,
    }));
    return sortLeaderboard(list);
  }, [products, user.name]);

  const rankedCoins = useMemo(
    () =>
      sortLeaderboard([
        { id: 'kn-1', name: 'Bima Pratama', handle: '@bima.gold', badgeId: 'badge-041', metricValue: 14_850_000, metricLabel: formatRupiah(14_850_000), subtitle: 'Kreator Live · Jakarta' },
        { id: 'kn-2', name: 'Siti Aisyah', handle: '@aisyah.umkm', badgeId: 'badge-042', metricValue: 9_420_000, metricLabel: formatRupiah(9_420_000), subtitle: 'Juragan UMKM · Solo' },
        { id: 'kn-3', name: 'Raka Pratama', handle: '@raka.dev', badgeId: 'badge-001', metricValue: 5_180_000, metricLabel: formatRupiah(5_180_000), subtitle: 'Kreator Tekno · Bandung' },
        {
          id: 'kn-me',
          name: `${user.name} (Anda)`,
          handle: user.handle,
          badgeId: user.activeBadgeId,
          metricValue: balance,
          metricLabel: formatRupiah(balance),
          subtitle: 'Saldo real-time aktif',
          isCurrentUser: true,
        },
        { id: 'kn-4', name: 'Larasati Dewi', handle: '@larasati.d', badgeId: 'badge-081', metricValue: 2_210_000, metricLabel: formatRupiah(2_210_000), subtitle: 'Kreator Seni · Yogyakarta' },
      ]),
    [balance, user]
  );

  if (!isOpen) return null;

  const activeList = tab === 'kreator' ? rankedCreators : tab === 'toko' ? rankedStores : rankedCoins;

  const renderRankBadge = (rank: number) => {
    if (rank === 1) return <Trophy className="h-5 w-5 text-amber-300" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-slate-200" />;
    if (rank === 3) return <Award className="h-5 w-5 text-amber-600" />;
    return <span className="font-mono text-sm font-bold text-slate-400 tabular-nums">#{rank}</span>;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.leaderboardTitle}
    >
      <div className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-amber-400/35 bg-[#071914] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-emerald-900 via-amber-800/70 to-blue-950 px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300 border border-amber-300/40">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-white">{t.leaderboardTitle}</h2>
              <p className="text-xs text-amber-100/90">Peringkat diperbarui secara real-time</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Tutup papan peringkat"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1 border-b border-white/10 bg-[#0b201a] p-2">
          {[
            { id: 'kreator' as BoardTab, label: 'Top Kreator', icon: Users },
            { id: 'toko' as BoardTab, label: 'Top Toko', icon: Store },
            { id: 'koin' as BoardTab, label: 'Top Koin', icon: Coins },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTab(item.id);
                }}
                className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition-colors whitespace-nowrap ${
                  active ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Ranked Rows */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {activeList.map((entry, idx) => {
            const rank = idx + 1;
            const b = badgeMap.get(entry.badgeId);
            return (
              <div
                key={entry.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
                  entry.isCurrentUser
                    ? 'border-emerald-400 bg-emerald-500/20'
                    : rank === 1
                    ? 'border-amber-400/50 bg-amber-400/10'
                    : 'border-white/10 bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/30">
                    {renderRankBadge(rank)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-white">{entry.name}</span>
                      {b && <BadgeIcon badge={b} size={15} />}
                    </div>
                    <p className="truncate text-xs text-slate-400">
                      {entry.handle} · {entry.subtitle}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 text-right">
                  {tab === 'koin' && <GoldCoinSvg size={18} />}
                  <span className="font-mono text-xs sm:text-sm font-extrabold text-amber-300 tabular-nums">
                    {entry.metricLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
