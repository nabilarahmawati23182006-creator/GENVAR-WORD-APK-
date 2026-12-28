import React, { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Database,
  FilePlus2,
  Flag,
  History,
  Layers,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CABINET_TEMPLATES,
  CAPABILITY_GROUPS,
  DB_ENTITIES_REGISTRY,
  EXPLORER_ROLES,
  buildCapabilitiesForCabinet,
  getCapabilityCounts,
  paginateItems,
  slugifyCabinetId,
  validateNewCabinet,
  type CabinetContentItem,
  type CabinetPublishStatus,
  type CabinetReportItem,
  type CabinetVisibility,
  type CapabilityStatus,
  type ExplorerAuditLog,
  type ExplorerCabinet,
  type ExplorerRole,
} from '../data/worldExplorerData';
import type { CabinetCategory } from '../types';
import { EXPLORER_ICON_OPTIONS, STATUS_BADGE_MAP, renderExplorerIcon } from './WorldExplorerIcons';

const COLOR_PRESETS = [
  { door: '#065f46', accent: '#34d399', label: 'Emerald' },
  { door: '#1e3a8a', accent: '#38bdf8', label: 'Biru' },
  { door: '#991b1b', accent: '#fb7185', label: 'Merah' },
  { door: '#9a3412', accent: '#fbbf24', label: 'Amber' },
  { door: '#5b21b6', accent: '#c084fc', label: 'Ungu' },
  { door: '#0e7490', accent: '#67e8f9', label: 'Toska' },
  { door: '#3f6212', accent: '#bef264', label: 'Zaitun' },
  { door: '#831843', accent: '#fda4af', label: 'Mawar' },
];

interface CabinetFormModalProps {
  existingCabinets: ExplorerCabinet[];
  editingCabinet?: ExplorerCabinet | null;
  onClose: () => void;
  onSave: (cabinet: ExplorerCabinet, mode: 'create' | 'edit') => void;
  onDelete?: (cabinetId: string) => void;
}

export const CabinetFormModal: React.FC<CabinetFormModalProps> = ({
  existingCabinets,
  editingCabinet,
  onClose,
  onSave,
  onDelete,
}) => {
  const isEdit = Boolean(editingCabinet);
  const [name, setName] = useState(editingCabinet?.name || '');
  const [description, setDescription] = useState(editingCabinet?.description || '');
  const [parentCategory, setParentCategory] = useState(editingCabinet?.parentCategory || 'Komunitas & Daerah');
  const [subcategoriesText, setSubcategoriesText] = useState(
    editingCabinet?.subcategories.join(', ') || 'Umum, Panduan, Diskusi, Karya'
  );
  const [iconKey, setIconKey] = useState<CabinetCategory['iconKey']>(editingCabinet?.iconKey || 'compass');
  const [doorColor, setDoorColor] = useState(editingCabinet?.doorColor || '#065f46');
  const [accentColor, setAccentColor] = useState(editingCabinet?.accentColor || '#34d399');
  const [coverUrl, setCoverUrl] = useState(editingCabinet?.coverUrl || '');
  const [language, setLanguage] = useState(editingCabinet?.language || 'Indonesia');
  const [visibility, setVisibility] = useState<CabinetVisibility>(editingCabinet?.visibility || 'publik');
  const [manager, setManager] = useState(editingCabinet?.manager || 'Pengelola Lemari');
  const [accessScope, setAccessScope] = useState(editingCabinet?.accessScope || 'Semua Pengguna');
  const [keywordsText, setKeywordsText] = useState(editingCabinet?.keywords.join(', ') || '');
  const [publishStatus, setPublishStatus] = useState<CabinetPublishStatus>(editingCabinet?.publishStatus || 'terbit');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const applyTemplate = (tplId: string) => {
    const tpl = CABINET_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    setParentCategory(tpl.parentCategory);
    setDoorColor(tpl.doorColor);
    setAccentColor(tpl.accentColor);
    setIconKey(tpl.iconKey);
    setSubcategoriesText(tpl.subcategories.join(', '));
    if (!description.trim()) setDescription(tpl.description);
    setErrorMsg(null);
  };

  const submitWithStatus = (status: CabinetPublishStatus) => {
    const subcategories = subcategoriesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const keywords = keywordsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const validation = validateNewCabinet(
      { name, description, parentCategory, subcategories },
      existingCabinets,
      editingCabinet?.id
    );
    if (!validation.valid) {
      setErrorMsg(validation.error || 'Periksa kembali data lemari.');
      return;
    }

    const nextCabinet: ExplorerCabinet = {
      id: editingCabinet?.id || slugifyCabinetId(name),
      name: name.trim(),
      description: description.trim(),
      topicCountLabel: editingCabinet?.topicCountLabel || 'Lemari baru',
      doorColor,
      accentColor,
      iconKey,
      coverUrl: coverUrl.trim() || undefined,
      parentCategory: parentCategory.trim(),
      subcategories: subcategories.length > 0 ? subcategories : ['Umum'],
      language,
      visibility,
      manager: manager.trim() || 'Pengelola Lemari',
      accessScope: accessScope.trim() || 'Semua Pengguna',
      keywords: keywords.length > 0 ? keywords : [name.trim().toLowerCase()],
      publishStatus: status,
      isCustom: editingCabinet?.isCustom ?? true,
      trendingTopics:
        editingCabinet?.trendingTopics ||
        (subcategories.slice(0, 3).length > 0 ? subcategories.slice(0, 3) : [name.trim()]),
      featuredCreators: editingCabinet?.featuredCreators || [
        { name: manager.trim() || 'Pengelola Lemari', handle: `@${slugifyCabinetId(name)}`, followers: 'Baru' },
      ],
      specialTools: editingCabinet?.specialTools || [
        { id: `${slugifyCabinetId(name)}-col`, label: 'Koleksi & Bookmark Lemari', desc: 'Simpan konten pilihan secara lokal.', status: 'AKTIF' },
      ],
      notice: editingCabinet?.notice,
    };

    onSave(nextCabinet, isEdit ? 'edit' : 'create');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'Edit Lemari Kategori' : 'Tambah Lemari Baru'}
    >
      <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-emerald-400/35 bg-[#081b16] text-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <Plus className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-extrabold">
                {isEdit ? `Edit Lemari: ${editingCabinet?.name}` : 'Tambah Lemari Baru'}
              </h2>
              <p className="text-xs text-emerald-200/80">
                Otomatis dilengkapi halaman dalam, pencarian, koleksi, dan 700 registri kapabilitas
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form lemari"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {!isEdit && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Mulai dari Template Cepat</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {CABINET_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl.id)}
                    className="rounded-xl border border-emerald-400/25 bg-white/5 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/20 transition"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {errorMsg && (
            <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-200">Nama Lemari *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Komunitas Sukabumi"
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-200">Kategori Induk *</span>
              <input
                type="text"
                value={parentCategory}
                onChange={(e) => setParentCategory(e.target.value)}
                placeholder="Contoh: Komunitas & Daerah"
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-200">Deskripsi *</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan isi dunia, topik utama, dan manfaat lemari ini..."
              className="w-full rounded-xl border border-white/15 bg-[#04120e] p-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-200">Subkategori (pisahkan dengan koma)</span>
            <input
              type="text"
              value={subcategoriesText}
              onChange={(e) => setSubcategoriesText(e.target.value)}
              placeholder="Wisata, Kuliner, UMKM, Agenda Lokal"
              className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </label>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-200">Pilih Ikon Lemari</span>
            <div className="flex flex-wrap gap-1.5">
              {EXPLORER_ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setIconKey(opt.key)}
                  aria-label={`Ikon ${opt.label}`}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                    iconKey === opt.key
                      ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {renderExplorerIcon(opt.key, 'h-4 w-4')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-200">Warna Pintu & Aksen</span>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setDoorColor(p.door);
                    setAccentColor(p.accent);
                  }}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    doorColor === p.door
                      ? 'border-white bg-white/15 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/30"
                    style={{ background: `linear-gradient(135deg, ${p.door}, ${p.accent})` }}
                  />
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-200">Gambar Sampul (URL opsional)</span>
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://..."
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-200">Bahasa Utama</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
              >
                <option value="Indonesia">Indonesia</option>
                <option value="Inggris">Inggris</option>
                <option value="Multi-bahasa">Multi-bahasa</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-200">Status Visibilitas</span>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as CabinetVisibility)}
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
              >
                <option value="publik">Publik (Muncul di Jelajahi)</option>
                <option value="privat">Privat (Hanya Pengelola / Izin)</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-200">Pengelola</span>
              <input
                type="text"
                value={manager}
                onChange={(e) => setManager(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-200">Hak Akses</span>
              <input
                type="text"
                value={accessScope}
                onChange={(e) => setAccessScope(e.target.value)}
                placeholder="Semua Pengguna / Anggota Terverifikasi"
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-200">Kata Kunci Pencarian</span>
              <input
                type="text"
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="komunitas, lokal, info"
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-200">Status Publikasi</span>
            <div className="flex flex-wrap gap-2">
              {(['draft', 'pratinjau', 'terbit', 'arsip'] as CabinetPublishStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setPublishStatus(st)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold capitalize transition ${
                    publishStatus === st
                      ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                      : 'border-white/10 bg-white/5 text-slate-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {isEdit && editingCabinet?.isCustom && onDelete && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-950/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-rose-200">Hapus Lemari Kustom</p>
                <p className="text-[11px] text-rose-200/75">
                  Tindakan ini menghapus lemari buatan pengguna dari penyimpanan lokal.
                </p>
              </div>
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-600/30 px-3 py-1.5 text-xs font-bold text-rose-100 hover:bg-rose-600/50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(editingCabinet.id)}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
                  >
                    Ya, Hapus Lemari
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#061511] px-5 py-3.5">
          <button
            type="button"
            onClick={() => submitWithStatus('draft')}
            className="rounded-xl border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
          >
            Simpan Draft
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => submitWithStatus('pratinjau')}
              className="rounded-xl border border-sky-400/35 bg-sky-500/15 px-3.5 py-2 text-xs font-bold text-sky-200 hover:bg-sky-500/25"
            >
              Pratinjau
            </button>
            <button
              type="button"
              onClick={() => submitWithStatus('arsip')}
              className="inline-flex items-center gap-1 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>Arsipkan</span>
            </button>
            <button
              type="button"
              onClick={() => submitWithStatus('terbit')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 shadow-lg"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isEdit ? 'Simpan & Terbitkan' : 'Terbitkan Lemari'}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

interface CabinetContentComposerModalProps {
  cabinet: ExplorerCabinet;
  onClose: () => void;
  onSubmit: (item: CabinetContentItem) => void;
}

export const CabinetContentComposerModal: React.FC<CabinetContentComposerModalProps> = ({
  cabinet,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [type, setType] = useState<CabinetContentItem['type']>('artikel');
  const [subcategory, setSubcategory] = useState(cabinet.subcategories[0] || cabinet.name);
  const [verificationLabel, setVerificationLabel] = useState<CabinetContentItem['verificationLabel']>(
    cabinet.id === 'berita-viral' ? 'Belum Terverifikasi' : 'Resmi'
  );
  const [err, setErr] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setErr('Judul konten minimal 3 karakter.');
      return;
    }
    if (summary.trim().length < 8) {
      setErr('Ringkasan isi minimal 8 karakter.');
      return;
    }
    onSubmit({
      id: `u-cnt-${Date.now()}`,
      cabinetId: cabinet.id,
      subcategory,
      type,
      title: title.trim(),
      summary: summary.trim(),
      authorName: 'Anda (Kreator Lokal)',
      authorHandle: '@kreator.lokal',
      createdAt: 'Baru saja',
      language: cabinet.language,
      likes: 0,
      viewsLabel: 'Baru terbit',
      verificationLabel,
      comments: [],
      isUserCreated: true,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Buat Konten di ${cabinet.name}`}
    >
      <form
        onSubmit={handleSave}
        className="w-full max-w-lg rounded-3xl border border-emerald-400/35 bg-[#081b16] p-5 text-white shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FilePlus2 className="h-5 w-5 text-emerald-400" />
            <h3 className="font-display text-lg font-extrabold">Buat Konten di {cabinet.name}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup form konten" className="rounded-full bg-white/10 p-1.5 hover:bg-white/20">
            <X className="h-4 w-4" />
          </button>
        </div>

        {err && <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-3 py-2 text-xs text-rose-200">{err}</div>}

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-300">Jenis Konten</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as CabinetContentItem['type'])}
              className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-xs text-white"
            >
              <option value="artikel">Artikel</option>
              <option value="tutorial">Tutorial</option>
              <option value="diskusi">Diskusi</option>
              <option value="koleksi">Koleksi</option>
              <option value="event">Event</option>
              <option value="portofolio">Portofolio</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-300">Subkategori</span>
            <select
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-xs text-white"
            >
              {cabinet.subcategories.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-300">Label Verifikasi</span>
          <select
            value={verificationLabel}
            onChange={(e) => setVerificationLabel(e.target.value as CabinetContentItem['verificationLabel'])}
            className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-xs text-white"
          >
            <option value="Resmi">Resmi / Katalog</option>
            <option value="Fakta">Fakta Terverifikasi</option>
            <option value="Opini">Opini Berlabel</option>
            <option value="Rumor">Rumor</option>
            <option value="Belum Terverifikasi">Belum Terverifikasi</option>
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-300">Judul Konten *</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tulis judul yang jelas dan menarik..."
            className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#04120e] px-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-300">Isi / Ringkasan *</span>
          <textarea
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Bagikan panduan, berita, ulasan, atau informasi bermanfaat..."
            className="w-full rounded-xl border border-white/15 bg-[#04120e] p-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </label>

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white">
            Batal
          </button>
          <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-500">
            Publikasikan ke Lemari
          </button>
        </div>
      </form>
    </div>
  );
};

interface WorldExplorerAdminModalProps {
  cabinets: ExplorerCabinet[];
  activeRole: ExplorerRole;
  onChangeRole: (role: ExplorerRole) => void;
  capOverrides: Record<string, CapabilityStatus>;
  onSetCapStatus: (capId: string, status: CapabilityStatus) => void;
  reports: CabinetReportItem[];
  onUpdateReportStatus: (id: string, status: CabinetReportItem['status']) => void;
  auditLogs: ExplorerAuditLog[];
  onClose: () => void;
  onEditCabinet: (cab: ExplorerCabinet) => void;
}

type AdminTab = 'ringkasan' | 'lemari' | 'kapabilitas' | 'laporan' | 'audit' | 'database';

export const WorldExplorerAdminModal: React.FC<WorldExplorerAdminModalProps> = ({
  cabinets,
  activeRole,
  onChangeRole,
  capOverrides,
  onSetCapStatus,
  reports,
  onUpdateReportStatus,
  auditLogs,
  onClose,
  onEditCabinet,
}) => {
  const [tab, setTab] = useState<AdminTab>('ringkasan');
  const [selectedCabId, setSelectedCabId] = useState(cabinets[0]?.id || 'hiburan');
  const [groupFilter, setGroupFilter] = useState<number>(0);
  const [capQuery, setCapQuery] = useState('');
  const [capPage, setCapPage] = useState(1);

  const selectedCab = cabinets.find((c) => c.id === selectedCabId) || cabinets[0];
  const cabCaps = useMemo(
    () => (selectedCab ? buildCapabilitiesForCabinet(selectedCab, capOverrides) : []),
    [selectedCab, capOverrides]
  );
  const counts = useMemo(() => getCapabilityCounts(cabCaps), [cabCaps]);

  const filteredCaps = useMemo(() => {
    const q = capQuery.trim().toLowerCase();
    return cabCaps.filter((c) => {
      if (groupFilter > 0 && c.groupId !== groupFilter) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.description.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [cabCaps, groupFilter, capQuery]);

  const paged = paginateItems(filteredCaps, capPage, 8);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Control Center World Explorer"
    >
      <div className="flex h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-emerald-400/35 bg-[#061511] text-white shadow-2xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-extrabold">Admin Control Center · World Explorer</h2>
              <p className="text-[11px] text-emerald-200/80">
                Manajemen {cabinets.length} lemari · 14 kelompok × 50 = 700 kapabilitas terdaftar per lemari
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/30 px-2.5 py-1.5 text-xs">
              <Lock className="h-3.5 w-3.5 text-amber-300" />
              <select
                value={activeRole}
                onChange={(e) => onChangeRole(e.target.value as ExplorerRole)}
                aria-label="Pratinjau peran RBAC"
                className="bg-transparent text-xs font-bold text-white focus:outline-none"
              >
                {EXPLORER_ROLES.map((r) => (
                  <option key={r} value={r} className="bg-slate-900 text-white">{r}</option>
                ))}
              </select>
            </label>
            <button type="button" onClick={onClose} aria-label="Tutup Admin Control" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-white/10 px-4 py-2 gw-no-scrollbar">
          {[
            { id: 'ringkasan' as AdminTab, label: 'Ringkasan', icon: Sparkles },
            { id: 'lemari' as AdminTab, label: `Lemari (${cabinets.length})`, icon: Layers },
            { id: 'kapabilitas' as AdminTab, label: '700 Kapabilitas', icon: CheckCircle2 },
            { id: 'laporan' as AdminTab, label: `Laporan (${reports.length})`, icon: Flag },
            { id: 'audit' as AdminTab, label: `Audit Log (${auditLogs.length})`, icon: History },
            { id: 'database' as AdminTab, label: 'Database (15)', icon: Database },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  tab === item.id ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2 text-[11px] text-amber-100">
            <strong>Transparansi Sistem:</strong> Peran aktif (<strong>{activeRole}</strong>) adalah pratinjau lokal. Penegakan RBAC produksi dan sinkronisasi lintas perangkat memerlukan backend server.
          </div>

          {tab === 'ringkasan' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-4">
                  <p className="text-[11px] text-slate-400">Total Lemari</p>
                  <p className="mt-1 font-display text-2xl font-black text-white tabular-nums">{cabinets.length}</p>
                </div>
                <div className="rounded-2xl border border-emerald-400/25 bg-[#0b1f1a] p-4">
                  <p className="text-[11px] text-emerald-300">Aktif ({selectedCab?.name})</p>
                  <p className="mt-1 font-display text-2xl font-black text-emerald-300 tabular-nums">{counts.AKTIF}</p>
                </div>
                <div className="rounded-2xl border border-amber-400/25 bg-[#0b1f1a] p-4">
                  <p className="text-[11px] text-amber-300">Pengembangan</p>
                  <p className="mt-1 font-display text-2xl font-black text-amber-300 tabular-nums">{counts.DALAM_PENGEMBANGAN}</p>
                </div>
                <div className="rounded-2xl border border-sky-400/25 bg-[#0b1f1a] p-4">
                  <p className="text-[11px] text-sky-300">Belum Terhubung</p>
                  <p className="mt-1 font-display text-2xl font-black text-sky-300 tabular-nums">{counts.BELUM_TERHUBUNG}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-4 space-y-2">
                <h3 className="text-sm font-bold text-white">8 Peran RBAC Terdaftar</h3>
                <div className="flex flex-wrap gap-2">
                  {EXPLORER_ROLES.map((r) => (
                    <span
                      key={r}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        r === activeRole ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-white/10 bg-white/5 text-slate-300'
                      }`}
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">Distribusi 14 Kelompok Kapabilitas ({selectedCab?.name})</h3>
                  <span className="text-[11px] text-slate-400">14 × 50 = 700 terdaftar · dihitung dinamis</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {CAPABILITY_GROUPS.map((grp) => {
                    const grpCaps = cabCaps.filter((c) => c.groupId === grp.id);
                    const activeCount = grpCaps.filter((c) => c.status === 'AKTIF').length;
                    const unconnCount = grpCaps.filter((c) => c.status === 'BELUM_TERHUBUNG').length;
                    return (
                      <div key={grp.id} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white">{grp.id}. {grp.name}</p>
                          <p className="text-[10px] text-slate-400">{grpCaps.length} item</p>
                        </div>
                        <div className="shrink-0 text-right text-[10px] font-bold tabular-nums">
                          {activeCount > 0 && <span className="block text-emerald-300">{activeCount} aktif</span>}
                          {unconnCount > 0 ? (
                            <span className="block text-sky-300">{unconnCount} belum</span>
                          ) : (
                            <span className="block text-amber-300">{grpCaps.length - activeCount} dev</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'lemari' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {cabinets.map((cab) => (
                <div key={cab.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#0b1f1a] p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-white">{cab.name}</span>
                      <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                        {cab.publishStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{cab.description}</p>
                    <p className="mt-2 text-[11px] text-emerald-200/80">
                      {cab.subcategories.length} subkategori · {cab.visibility}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditCabinet(cab)}
                    className="w-full rounded-xl border border-emerald-400/35 bg-emerald-500/15 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    Kelola / Edit
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'kapabilitas' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedCabId}
                  onChange={(e) => {
                    setSelectedCabId(e.target.value);
                    setCapPage(1);
                  }}
                  aria-label="Pilih lemari"
                  className="min-h-[38px] rounded-xl border border-white/15 bg-[#0b1f1a] px-3 text-xs font-bold text-white"
                >
                  {cabinets.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <select
                  value={groupFilter}
                  onChange={(e) => {
                    setGroupFilter(Number(e.target.value));
                    setCapPage(1);
                  }}
                  aria-label="Filter kelompok"
                  className="min-h-[38px] rounded-xl border border-white/15 bg-[#0b1f1a] px-3 text-xs text-white"
                >
                  <option value={0}>Semua 14 Kelompok ({counts.total})</option>
                  {CAPABILITY_GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>{g.id}. {g.name} (50)</option>
                  ))}
                </select>
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="search"
                    value={capQuery}
                    onChange={(e) => {
                      setCapQuery(e.target.value);
                      setCapPage(1);
                    }}
                    placeholder="Cari kapabilitas..."
                    className="min-h-[38px] w-full rounded-xl border border-white/15 bg-[#0b1f1a] pl-9 pr-3 text-xs text-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                {paged.items.map((cap) => (
                  <div key={cap.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0b1f1a] px-3.5 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white">{cap.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {cap.id} · {cap.groupName} · {cap.backendNeed}
                      </p>
                    </div>
                    <select
                      value={cap.status}
                      onChange={(e) => onSetCapStatus(cap.id, e.target.value as CapabilityStatus)}
                      aria-label={`Status ${cap.name}`}
                      className={`rounded-lg border px-2 py-1 text-[11px] font-bold ${STATUS_BADGE_MAP[cap.status].cls}`}
                    >
                      <option value="AKTIF" className="bg-slate-900">Aktif</option>
                      <option value="DALAM_PENGEMBANGAN" className="bg-slate-900">Pengembangan</option>
                      <option value="BELUM_TERHUBUNG" className="bg-slate-900">Belum Terhubung</option>
                      <option value="DINONAKTIFKAN" className="bg-slate-900">Dinonaktifkan</option>
                    </select>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Halaman {paged.page} dari {paged.totalPages} ({paged.totalItems} item)</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={paged.page <= 1}
                    onClick={() => setCapPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-1 disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    disabled={paged.page >= paged.totalPages}
                    onClick={() => setCapPage((p) => Math.min(paged.totalPages, p + 1))}
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-1 disabled:opacity-40"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'laporan' && (
            <div className="space-y-2.5">
              {reports.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-6 text-center text-sm text-slate-400">
                  Belum ada laporan moderasi masuk.
                </div>
              ) : (
                reports.map((rep) => (
                  <div key={rep.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0b1f1a] p-4">
                    <div>
                      <p className="text-xs font-bold text-white">{rep.targetTitle}</p>
                      <p className="text-[11px] text-slate-400">
                        Alasan: {rep.reason} · Pelapor: {rep.reporter} · {rep.createdAt}
                      </p>
                    </div>
                    <select
                      value={rep.status}
                      onChange={(e) => onUpdateReportStatus(rep.id, e.target.value as CabinetReportItem['status'])}
                      aria-label={`Status laporan ${rep.targetTitle}`}
                      className="rounded-xl border border-emerald-400/30 bg-black/40 px-2.5 py-1.5 text-xs font-bold text-emerald-200"
                    >
                      <option value="Menunggu">Menunggu</option>
                      <option value="Ditinjau">Ditinjau</option>
                      <option value="Selesai">Selesai</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'audit' && (
            <div className="space-y-2">
              {auditLogs.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-6 text-center text-sm text-slate-400">
                  Belum ada aktivitas audit tercatat pada sesi ini.
                </div>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0b1f1a] px-4 py-2.5 text-xs">
                    <div>
                      <span className="font-bold text-emerald-300">{log.action}</span>
                      <span className="text-slate-300"> — {log.target}</span>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-400">{log.actorRole} · {log.timestamp}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'database' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {DB_ENTITIES_REGISTRY.map((ent) => (
                <div key={ent.name} className="rounded-2xl border border-white/10 bg-[#0b1f1a] p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-white">{ent.name}</span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                        ent.storageMode === 'Tersimpan Lokal'
                          ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                          : 'border-sky-400/40 bg-sky-500/15 text-sky-200'
                      }`}
                    >
                      {ent.storageMode}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{ent.purpose}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
