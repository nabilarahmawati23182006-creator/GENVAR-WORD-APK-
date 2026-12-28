import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  getAvailabilityLabel,
  getLicenseBadgeLabel,
  type GameCatalogEntry,
  type GameLicenseStatus,
  type GameLinkCheckEntry,
  type GameReportEntry,
  type GameSourceEntry,
} from '../../utils/gameWorldConfig';
import type { GameWorldStats } from '../../hooks/useGameWorld';

interface GameAdminPanelProps {
  customGames: GameCatalogEntry[];
  sources: GameSourceEntry[];
  reports: GameReportEntry[];
  linkChecks: GameLinkCheckEntry[];
  stats: GameWorldStats;
  checkingAll: boolean;
  onAddGame: (payload: {
    title: string;
    description?: string;
    instructions?: string;
    url: string;
    thumb?: string;
    category: string;
    sourceId: string;
    publisher?: string;
    licenseStatus: GameLicenseStatus;
    embedAllowed?: boolean;
    recommended?: boolean;
  }) => Promise<GameCatalogEntry>;
  onUpdateGame: (id: string, patch: Partial<GameCatalogEntry>) => Promise<GameCatalogEntry>;
  onDeleteGame: (id: string) => Promise<void>;
  onAddSource: (payload: {
    name: string;
    url: string;
    category: string;
    mode?: 'sdk_embed_ready' | 'external_catalog';
    apiNote?: string;
  }) => Promise<GameSourceEntry>;
  onCheckAllSources: () => Promise<GameSourceEntry[]>;
  onCheckUrl: (url: string, gameId?: string) => Promise<GameLinkCheckEntry>;
  onResolveReport: (id: string) => Promise<void>;
  onOpenToast?: (msg: string) => void;
}

export const GameAdminPanel: React.FC<GameAdminPanelProps> = ({
  customGames,
  sources,
  reports,
  linkChecks,
  stats,
  checkingAll,
  onAddGame,
  onUpdateGame,
  onDeleteGame,
  onAddSource,
  onCheckAllSources,
  onCheckUrl,
  onResolveReport,
  onOpenToast,
}) => {
  // Add game form state
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [thumb, setThumb] = useState('');
  const [category, setCategory] = useState('Bus World');
  const [sourceId, setSourceId] = useState('gamemonetize');
  const [publisher, setPublisher] = useState('');
  const [licenseStatus, setLicenseStatus] = useState<GameLicenseStatus>('tautan_resmi');
  const [embedAllowed, setEmbedAllowed] = useState(false);
  const [recommended, setRecommended] = useState(false);
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [savingGame, setSavingGame] = useState(false);

  // Add source form state
  const [srcName, setSrcName] = useState('');
  const [srcUrl, setSrcUrl] = useState('');
  const [srcCat, setSrcCat] = useState('Katalog Eksternal');
  const [srcErr, setSrcErr] = useState<string | null>(null);
  const [savingSrc, setSavingSrc] = useState(false);

  // Quick URL checker state
  const [probeUrl, setProbeUrl] = useState('');
  const [probeResult, setProbeResult] = useState<GameLinkCheckEntry | null>(null);
  const [probeError, setProbeError] = useState<string | null>(null);
  const [probing, setProbing] = useState(false);

  const handleSubmitGame = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavingGame(true);
    try {
      const saved = await onAddGame({
        title,
        url,
        thumb: thumb || undefined,
        category,
        sourceId,
        publisher: publisher || undefined,
        licenseStatus,
        embedAllowed: licenseStatus === 'resmi_embed' ? embedAllowed : false,
        recommended,
        description: description || undefined,
      });
      setTitle('');
      setUrl('');
      setThumb('');
      setPublisher('');
      setDescription('');
      setEmbedAllowed(false);
      setRecommended(false);
      onOpenToast?.(`Game "${saved.title}" ditambahkan ke database.`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menambah game.');
    } finally {
      setSavingGame(false);
    }
  };

  const handleSubmitSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setSrcErr(null);
    setSavingSrc(true);
    try {
      const created = await onAddSource({
        name: srcName,
        url: srcUrl,
        category: srcCat,
        mode: 'external_catalog',
      });
      setSrcName('');
      setSrcUrl('');
      onOpenToast?.(`Sumber "${created.name}" berhasil ditambahkan.`);
    } catch (err) {
      setSrcErr(err instanceof Error ? err.message : 'Gagal menambah sumber.');
    } finally {
      setSavingSrc(false);
    }
  };

  const handleProbe = async (e: React.FormEvent) => {
    e.preventDefault();
    setProbeError(null);
    setProbeResult(null);
    setProbing(true);
    try {
      const res = await onCheckUrl(probeUrl.trim());
      setProbeResult(res);
    } catch (err) {
      setProbeError(err instanceof Error ? err.message : 'URL tidak valid.');
    } finally {
      setProbing(false);
    }
  };

  return (
    <section className="space-y-4">
      {/* Header Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-2xl border border-emerald-500/25 bg-[#071611] p-3.5">
          <p className="text-[10px] font-bold text-emerald-300/75">Game Tambahan Admin</p>
          <p className="font-display text-xl font-black text-white mt-0.5 tabular-nums">
            {stats.enabledCustomGames}/{stats.totalCustomGames}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-500/25 bg-[#071611] p-3.5">
          <p className="text-[10px] font-bold text-emerald-300/75">Sumber Online</p>
          <p className="font-display text-xl font-black text-[#00ff88] mt-0.5 tabular-nums">
            {stats.onlineSources}/{stats.totalSources}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-500/25 bg-[#071611] p-3.5">
          <p className="text-[10px] font-bold text-emerald-300/75">Laporan Terbuka</p>
          <p className="font-display text-xl font-black text-amber-300 mt-0.5 tabular-nums">
            {stats.openReports}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-500/25 bg-[#071611] p-3.5 flex flex-col justify-between gap-2">
          <p className="text-[10px] font-bold text-emerald-300/75">Pengecekan Massal</p>
          <button
            type="button"
            disabled={checkingAll}
            onClick={() => onCheckAllSources()}
            className="inline-flex min-h-[32px] items-center justify-center gap-1 rounded-lg bg-[#00ff88] px-2.5 text-[11px] font-black text-[#03140c] disabled:opacity-60"
          >
            {checkingAll ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
            <span>Cek Sumber</span>
          </button>
        </div>
      </div>

      {/* Add Game + Quick Checker */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form
          onSubmit={handleSubmitGame}
          className="rounded-2xl border border-[#00ff88]/30 bg-[#061510] p-4 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#00ff88]" />
            <h3 className="font-display text-sm font-black text-white">Tambah Game Baru</h3>
          </div>
          <p className="text-[11px] text-emerald-100/75">
            Validasi otomatis menolak URL non-HTTPS, alamat lokal/privat, dan judul/URL duplikat.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nama game *"
              className="min-h-[40px] rounded-xl border border-emerald-500/30 bg-[#030b08] px-3 text-xs text-white placeholder:text-slate-400 focus:border-[#00ff88] focus:outline-none"
            />
            <input
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="URL HTTPS resmi *"
              className="min-h-[40px] rounded-xl border border-emerald-500/30 bg-[#030b08] px-3 text-xs text-white placeholder:text-slate-400 focus:border-[#00ff88] focus:outline-none"
            />
            <input
              value={thumb}
              onChange={(e) => setThumb(e.target.value)}
              placeholder="URL Cover HTTPS (opsional)"
              className="min-h-[40px] rounded-xl border border-emerald-500/30 bg-[#030b08] px-3 text-xs text-white placeholder:text-slate-400 focus:border-[#00ff88] focus:outline-none"
            />
            <input
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              placeholder="Publisher / Pemilik"
              className="min-h-[40px] rounded-xl border border-emerald-500/30 bg-[#030b08] px-3 text-xs text-white placeholder:text-slate-400 focus:border-[#00ff88] focus:outline-none"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-[40px] rounded-xl border border-emerald-500/30 bg-[#030b08] px-3 text-xs text-white focus:border-[#00ff88] focus:outline-none"
            >
              <option value="Bus World">Bus World</option>
              <option value="Beko & Heavy Equipment">Beko &amp; Heavy Equipment</option>
              <option value="Motorcycle World">Motorcycle World</option>
              <option value="Car World">Car World</option>
              <option value="Truck World">Truck World</option>
              <option value="Nostalgia World">Nostalgia World</option>
              <option value="Arcade">Arcade</option>
              <option value="Action">Action</option>
              <option value="Racing">Racing</option>
              <option value="Educational">Educational</option>
            </select>
            <select
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="min-h-[40px] rounded-xl border border-emerald-500/30 bg-[#030b08] px-3 text-xs text-white focus:border-[#00ff88] focus:outline-none"
            >
              {sources.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <select
            value={licenseStatus}
            onChange={(e) => setLicenseStatus(e.target.value as GameLicenseStatus)}
            className="min-h-[40px] w-full rounded-xl border border-emerald-500/30 bg-[#030b08] px-3 text-xs text-white focus:border-[#00ff88] focus:outline-none"
          >
            <option value="tautan_resmi">Tautan Resmi (buka eksternal aman)</option>
            <option value="resmi_embed">Embed Resmi (izin iframe penuh)</option>
            <option value="info_resmi_non_rom">Info Resmi Non-ROM</option>
            <option value="menunggu_izin">Menunggu Izin Partner</option>
          </select>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Deskripsi singkat game..."
            className="w-full rounded-xl border border-emerald-500/30 bg-[#030b08] p-2.5 text-xs text-white placeholder:text-slate-400 focus:border-[#00ff88] focus:outline-none"
          />

          <div className="flex flex-wrap gap-4 text-xs text-emerald-100">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={recommended}
                onChange={(e) => setRecommended(e.target.checked)}
                className="accent-[#00ff88]"
              />
              <span>Tandai Rekomendasi</span>
            </label>
            {licenseStatus === 'resmi_embed' && (
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={embedAllowed}
                  onChange={(e) => setEmbedAllowed(e.target.checked)}
                  className="accent-[#00ff88]"
                />
                <span>Izinkan iframe resmi</span>
              </label>
            )}
          </div>

          {formError && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={savingGame}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#00ff88] text-xs font-black text-[#03140c] hover:bg-[#33ff9f] disabled:opacity-60"
          >
            {savingGame ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            <span>Simpan ke Katalog</span>
          </button>
        </form>

        {/* Right Column: Add Source + URL Health Probe */}
        <div className="space-y-4">
          <form
            onSubmit={handleSubmitSource}
            className="rounded-2xl border border-emerald-500/25 bg-[#061510] p-4 space-y-2.5"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#00ff88]" />
              <h3 className="font-display text-sm font-black text-white">Tambah Sumber Game Baru</h3>
            </div>
            <input
              required
              value={srcName}
              onChange={(e) => setSrcName(e.target.value)}
              placeholder="Nama portal (contoh: Armor Games)"
              className="min-h-[38px] w-full rounded-xl border border-emerald-500/30 bg-[#030b08] px-3 text-xs text-white placeholder:text-slate-400 focus:border-[#00ff88] focus:outline-none"
            />
            <input
              required
              value={srcUrl}
              onChange={(e) => setSrcUrl(e.target.value)}
              placeholder="URL HTTPS (contoh: https://armorgames.com/)"
              className="min-h-[38px] w-full rounded-xl border border-emerald-500/30 bg-[#030b08] px-3 text-xs text-white placeholder:text-slate-400 focus:border-[#00ff88] focus:outline-none"
            />
            <input
              value={srcCat}
              onChange={(e) => setSrcCat(e.target.value)}
              placeholder="Kategori portal"
              className="min-h-[38px] w-full rounded-xl border border-emerald-500/30 bg-[#030b08] px-3 text-xs text-white placeholder:text-slate-400 focus:border-[#00ff88] focus:outline-none"
            />
            {srcErr && <p className="text-xs text-rose-300">{srcErr}</p>}
            <button
              type="submit"
              disabled={savingSrc}
              className="inline-flex min-h-[38px] w-full items-center justify-center rounded-xl border border-[#00ff88]/50 bg-[#0b261c] text-xs font-black text-[#8effc8] hover:bg-[#10382a] disabled:opacity-60"
            >
              {savingSrc ? 'Menyimpan...' : 'Tambah Sumber'}
            </button>
          </form>

          <form
            onSubmit={handleProbe}
            className="rounded-2xl border border-emerald-500/25 bg-[#061510] p-4 space-y-2.5"
          >
            <h3 className="font-display text-sm font-black text-white">Cek Keamanan &amp; Status Link HTTPS</h3>
            <div className="flex gap-2">
              <input
                required
                value={probeUrl}
                onChange={(e) => setProbeUrl(e.target.value)}
                placeholder="https://poki.com/"
                className="min-h-[38px] flex-1 rounded-xl border border-emerald-500/30 bg-[#030b08] px-3 text-xs text-white placeholder:text-slate-400 focus:border-[#00ff88] focus:outline-none"
              />
              <button
                type="submit"
                disabled={probing}
                className="shrink-0 rounded-xl bg-emerald-600 px-3.5 text-xs font-black text-white hover:bg-emerald-500 disabled:opacity-60"
              >
                {probing ? 'Cek...' : 'Uji'}
              </button>
            </div>
            {probeError && <p className="text-xs text-rose-300">{probeError}</p>}
            {probeResult && (
              <div className="rounded-xl border border-emerald-500/25 bg-[#030b08] p-2.5 text-[11px] space-y-0.5">
                <p className="font-bold text-[#66ffb5]">
                  Status: {getAvailabilityLabel(probeResult.status)}
                  {probeResult.httpStatus ? ` (HTTP ${probeResult.httpStatus})` : ''}
                </p>
                {probeResult.error && <p className="text-amber-200">{probeResult.error}</p>}
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Custom Games Table */}
      <div className="rounded-2xl border border-emerald-500/25 bg-[#071611] p-4 space-y-3">
        <h3 className="font-display text-sm font-black text-white">
          Daftar Game Tambahan Admin ({customGames.length})
        </h3>
        {customGames.length === 0 ? (
          <p className="text-xs text-emerald-100/70">
            Belum ada game tambahan manual. Katalog utama 5.000+ game asli GameMonetize tetap aktif otomatis.
          </p>
        ) : (
          <div className="space-y-2">
            {customGames.map((g) => (
              <div
                key={g.id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${
                  g.enabled
                    ? 'border-emerald-500/25 bg-[#04100b]'
                    : 'border-rose-500/30 bg-rose-950/20 opacity-80'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-white">{g.title}</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-emerald-200">
                      {g.category}
                    </span>
                    <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] text-sky-200">
                      {getLicenseBadgeLabel(g.licenseStatus)}
                    </span>
                    {!g.enabled && (
                      <span className="rounded bg-rose-500/25 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                        Nonaktif
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[10px] text-slate-400">{g.url}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateGame(g.id, { recommended: !g.recommended })}
                    title="Tandai rekomendasi"
                    className={`rounded-lg border p-1.5 ${
                      g.recommended
                        ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                        : 'border-white/15 bg-white/5 text-slate-300'
                    }`}
                  >
                    <Star className={`h-3.5 w-3.5 ${g.recommended ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateGame(g.id, { enabled: !g.enabled })}
                    title={g.enabled ? 'Nonaktifkan game' : 'Aktifkan game'}
                    className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-emerald-200 hover:border-[#00ff88]"
                  >
                    {g.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGame(g.id)}
                    title="Hapus game"
                    className="rounded-lg border border-rose-500/35 bg-rose-950/40 p-1.5 text-rose-300 hover:bg-rose-900/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Played & Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-emerald-500/25 bg-[#071611] p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-300" />
            <h3 className="font-display text-sm font-black text-white">Statistik Paling Sering Dimainkan</h3>
          </div>
          {stats.topPlayed.length === 0 ? (
            <p className="text-xs text-emerald-100/70">Belum ada catatan sesi bermain.</p>
          ) : (
            <div className="space-y-1.5">
              {stats.topPlayed.map((item, idx) => (
                <div
                  key={item.gameId}
                  className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/15 bg-[#04100b] px-3 py-2 text-xs"
                >
                  <span className="truncate text-white">
                    <span className="font-black text-[#00ff88] mr-1.5">#{idx + 1}</span>
                    {item.title}
                  </span>
                  <span className="shrink-0 rounded-full bg-[#00ff88]/15 px-2 py-0.5 text-[10px] font-bold text-[#8effc8] tabular-nums">
                    {item.playCount}× main
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-emerald-500/25 bg-[#071611] p-4 space-y-2.5">
          <h3 className="font-display text-sm font-black text-white">
            Antrean Laporan Pengguna ({reports.length})
          </h3>
          {reports.length === 0 ? (
            <p className="text-xs text-emerald-100/70">Tidak ada laporan game bermasalah.</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-amber-500/25 bg-[#04100b] p-2.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white truncate">{r.gameTitle}</span>
                    {r.resolved ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> Selesai
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onResolveReport(r.id)}
                        className="rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white"
                      >
                        Tandai Selesai
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-amber-100/85">{r.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Link Check History */}
      {linkChecks.length > 0 && (
        <div className="rounded-2xl border border-emerald-500/20 bg-[#05120d] p-4 space-y-2">
          <h3 className="font-display text-xs font-black text-[#66ffb5]">
            Log Pemeriksaan Link Terbaru ({Math.min(linkChecks.length, 8)})
          </h3>
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {linkChecks.slice(0, 8).map((c) => (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-300">
                <span className="truncate max-w-[65%]">{c.url}</span>
                <span className="font-bold text-emerald-200">
                  {getAvailabilityLabel(c.status)}
                  {c.httpStatus ? ` (${c.httpStatus})` : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
