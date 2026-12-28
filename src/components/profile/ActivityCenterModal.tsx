import React, { useMemo, useState } from 'react';
import { CheckCheck, ChevronLeft, Clock, Trash2 } from 'lucide-react';
import type { AccountActivityItem, ActivityCategory } from '../../types/account';
import { soundEngine } from '../../utils/soundEngine';

interface ActivityCenterModalProps {
  isOpen: boolean;
  activities: AccountActivityItem[];
  onClose: () => void;
  onMarkRead: (id?: string) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
}

const FILTERS: { id: ActivityCategory; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'suka', label: 'Suka' },
  { id: 'komentar', label: 'Komentar' },
  { id: 'pengikut', label: 'Pengikut' },
  { id: 'sebutan', label: 'Sebutan' },
  { id: 'akun', label: 'Akun' },
  { id: 'keamanan', label: 'Keamanan' },
  { id: 'login', label: 'Login' },
  { id: 'pesanan', label: 'Pesanan' },
  { id: 'transaksi', label: 'Transaksi' },
];

function formatRelTime(ts: number): string {
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const h = Math.floor(diffMin / 60);
  if (h < 24) return `${h} jam lalu`;
  return new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

export const ActivityCenterModal: React.FC<ActivityCenterModalProps> = ({
  isOpen,
  activities,
  onClose,
  onMarkRead,
  onDelete,
}) => {
  const [filter, setFilter] = useState<ActivityCategory>('semua');

  const items = useMemo(
    () => (filter === 'semua' ? activities : activities.filter((a) => a.category === filter)),
    [activities, filter]
  );

  const unreadCount = activities.filter((a) => !a.read).length;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pusat Aktivitas"
    >
      <div className="flex h-full sm:max-h-[90dvh] w-full sm:max-w-[540px] flex-col bg-slate-50 text-slate-900 sm:rounded-3xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between bg-white px-4 py-3.5 border-b border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Kembali"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="text-center">
            <h2 className="font-display text-sm font-extrabold text-slate-950">Pusat Aktivitas</h2>
            <p className="text-[11px] text-slate-500">
              {unreadCount > 0 ? `${unreadCount} belum dibaca` : 'Semua sudah dibaca'}
            </p>
          </div>
          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={() => {
              soundEngine.playClick();
              void onMarkRead();
            }}
            aria-label="Tandai semua sudah dibaca"
            className="flex h-9 w-9 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-50 disabled:opacity-40"
          >
            <CheckCheck className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto bg-white px-4 py-2.5 border-b border-slate-200 shrink-0">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                filter === f.id
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-slate-400">
              <Clock className="h-8 w-8" />
              <p className="text-sm font-semibold text-slate-600">Belum ada aktivitas</p>
              <p className="text-xs">Filter kategori lain atau mulai berinteraksi di GENVAR WORD.</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 transition ${
                  item.read ? 'border-slate-200 bg-white' : 'border-emerald-300 bg-emerald-50/70'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (!item.read) void onMarkRead(item.id);
                  }}
                  className="flex-1 min-w-0 text-left"
                >
                  <div className="flex items-center gap-2">
                    {!item.read && <span className="h-2 w-2 rounded-full bg-emerald-600 shrink-0" />}
                    <span className="truncate text-sm font-bold text-slate-900">{item.title}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 leading-snug">{item.detail}</p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {item.category} · {formatRelTime(item.timestamp)}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    void onDelete(item.id);
                  }}
                  aria-label={`Hapus aktivitas ${item.title}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
