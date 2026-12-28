import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Camera,
  ChevronLeft,
  ChevronRight,
  Copy,
  HeartHandshake,
  Link2,
  Mail,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { MAX_PROFILE_IMAGE_BYTES, validateProfileUpdate } from '../utils/profileWalletHelpers';
import { compressImageFile } from '../utils/inboxHelpers';
import type { UserProfile } from '../types';
import type { FullProfileExtras } from '../types/account';

interface EditProfileSheetProps {
  isOpen: boolean;
  user: UserProfile;
  extras?: FullProfileExtras;
  emailNotifEnabled: boolean;
  onClose: () => void;
  onSaveProfile: (patch: Partial<UserProfile> & Partial<FullProfileExtras>) => Promise<void> | void;
  onToggleEmailNotif: () => void;
  onOpenToast: (msg: string) => void;
}

export const EditProfileSheet: React.FC<EditProfileSheetProps> = ({
  isOpen,
  user,
  extras,
  emailNotifEnabled,
  onClose,
  onSaveProfile,
  onToggleEmailNotif,
  onOpenToast,
}) => {
  const [name, setName] = useState(user.name);
  const [handle, setHandle] = useState(user.handle.replace(/^@/, ''));
  const [bio, setBio] = useState(user.bio);
  const [experience, setExperience] = useState(extras?.experience || '');
  const [professionalInfo, setProfessionalInfo] = useState(extras?.professionalInfo || '');
  const [fundraisingTitle, setFundraisingTitle] = useState(extras?.fundraisingTitle || '');
  const [socialLinks, setSocialLinks] = useState<{ label: string; url: string }[]>(extras?.socialLinks || []);
  const [previewAvatar, setPreviewAvatar] = useState<string | undefined>(user.avatarUrl);
  const [previewBanner, setPreviewBanner] = useState<string | undefined>(user.bannerUrl);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [showEmailCard, setShowEmailCard] = useState(true);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);
  const bannerRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(user.name);
    setHandle(user.handle.replace(/^@/, ''));
    setBio(user.bio);
    setExperience(extras?.experience || '');
    setProfessionalInfo(extras?.professionalInfo || '');
    setFundraisingTitle(extras?.fundraisingTitle || '');
    setSocialLinks(extras?.socialLinks || []);
    setPreviewAvatar(user.avatarUrl);
    setPreviewBanner(user.bannerUrl);
    setErrorMsg(null);
    setConfirmDiscard(false);
  }, [isOpen, user.name, user.handle, user.bio, user.avatarUrl, user.bannerUrl, extras]);

  if (!isOpen) return null;

  const isDirty =
    name !== user.name ||
    handle !== user.handle.replace(/^@/, '') ||
    bio !== user.bio ||
    experience !== (extras?.experience || '') ||
    professionalInfo !== (extras?.professionalInfo || '') ||
    fundraisingTitle !== (extras?.fundraisingTitle || '') ||
    previewAvatar !== user.avatarUrl ||
    previewBanner !== user.bannerUrl ||
    JSON.stringify(socialLinks) !== JSON.stringify(extras?.socialLinks || []);

  const profileUrl = `genvarword.id/@${handle || 'kreator'}`;

  const requestClose = () => {
    soundEngine.playClick();
    if (isDirty) setConfirmDiscard(true);
    else onClose();
  };

  const handleImagePick = async (file: File, target: 'avatar' | 'banner') => {
    if (file.size > MAX_PROFILE_IMAGE_BYTES) {
      setErrorMsg('Ukuran foto maksimal 2 MB. Pilih gambar lebih kecil.');
      return;
    }
    setErrorMsg(null);
    try {
      const compressed = await compressImageFile(file, target === 'avatar' ? 480 : 960, 0.8);
      if (target === 'avatar') setPreviewAvatar(compressed);
      else setPreviewBanner(compressed);
      onOpenToast(
        target === 'avatar'
          ? 'Pratinjau foto profil siap. Tekan Simpan Perubahan.'
          : 'Pratinjau sampul siap. Tekan Simpan Perubahan.'
      );
    } catch {
      setErrorMsg('Gagal membaca file gambar. Coba file JPG/PNG lain.');
    }
  };

  const handleSave = async () => {
    soundEngine.playClick();
    const check = validateProfileUpdate({ name, handle, bio, currentHandle: user.handle });
    if (!check.valid) {
      setErrorMsg(check.error || 'Periksa kembali data profil.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      await onSaveProfile({
        name: name.trim(),
        handle: check.cleanHandle,
        bio: bio.trim(),
        avatarUrl: previewAvatar,
        bannerUrl: previewBanner,
        experience: experience.trim(),
        professionalInfo: professionalInfo.trim(),
        fundraisingTitle: fundraisingTitle.trim(),
        socialLinks,
      });
      onOpenToast('Perubahan profil tersimpan ke server!');
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUrl = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(`https://${profileUrl}`);
    } catch {
      // Ignore clipboard failures
    }
    onOpenToast(`Tautan profil disalin: ${profileUrl}`);
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/55 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Profil Lengkap"
    >
      <div className="relative flex h-full sm:h-[820px] sm:max-h-[92dvh] w-full sm:max-w-[460px] flex-col bg-slate-50 text-slate-900 sm:rounded-3xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between bg-white px-4 py-3 border-b border-slate-200 shrink-0">
          <button
            type="button"
            onClick={requestClose}
            aria-label="Kembali ke profil"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100 text-slate-800"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => bannerRef.current?.click()}
            className="rounded-full bg-slate-100 border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-emerald-50 hover:border-emerald-300"
          >
            Tambahkan latar belakang
          </button>
          <input
            ref={bannerRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleImagePick(file, 'banner');
              e.target.value = '';
            }}
            className="hidden"
          />
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
          {previewBanner && (
            <div className="relative h-24 overflow-hidden rounded-2xl border border-slate-200">
              <img src={previewBanner} alt="Pratinjau sampul" className="h-full w-full object-cover" />
              <span className="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white">
                Pratinjau Sampul
              </span>
            </div>
          )}

          <div className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="relative flex h-24 w-24 items-center justify-center rounded-full bg-emerald-700 text-white shadow-lg overflow-hidden ring-4 ring-emerald-100"
            >
              {previewAvatar ? (
                <img src={previewAvatar} alt={name} className="h-full w-full object-cover" />
              ) : (
                <span className="font-display text-3xl font-extrabold">
                  {(name || 'K').slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                <Camera className="h-7 w-7 text-white" />
              </span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImagePick(file, 'avatar');
                e.target.value = '';
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Ubah foto (Maks. 2 MB)
            </button>
          </div>

          {errorMsg && (
            <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          <section className="space-y-1.5">
            <h3 className="px-1 text-xs font-semibold text-slate-500">Info dasar</h3>
            <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              <label className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs font-semibold text-slate-500 w-28 shrink-0">Nama</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="flex-1 text-right text-sm font-semibold text-slate-900 focus:outline-none"
                />
                <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
              </label>

              <label className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs font-semibold text-slate-500 w-28 shrink-0">
                  Nama pengguna
                </span>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value.replace(/\s+/g, ''))}
                  className="flex-1 text-right text-sm font-semibold text-slate-900 focus:outline-none"
                />
                <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
              </label>

              <div className="flex items-center justify-between gap-2 px-4 py-3">
                <span className="text-xs font-semibold text-slate-500 truncate">{profileUrl}</span>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl()}
                  aria-label="Salin tautan profil"
                  className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600 shrink-0"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>

              <label className="block px-4 py-3 space-y-1.5">
                <span className="flex justify-between text-xs font-semibold text-slate-500">
                  <span>Bio</span>
                  <span>{bio.length}/280</span>
                </span>
                <textarea
                  rows={3}
                  maxLength={280}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tulis deskripsi singkat tentang siapa Anda atau tentang apa akun Anda"
                  className="w-full resize-none text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </label>
            </div>
          </section>

          <section className="space-y-1.5">
            <h3 className="px-1 text-xs font-semibold text-slate-500">Pengalaman &amp; Profesional</h3>
            <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              <label className="block px-4 py-3 space-y-1">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Briefcase className="h-3.5 w-3.5 text-emerald-700" /> Pengalaman
                </span>
                <input
                  type="text"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="Contoh: Founder PT GENVAR WORD (2024–sekarang)"
                  className="w-full text-sm text-slate-900 focus:outline-none"
                />
              </label>
              <label className="block px-4 py-3 space-y-1">
                <span className="block text-xs font-semibold text-slate-500">Informasi profesional / bidang</span>
                <input
                  type="text"
                  value={professionalInfo}
                  onChange={(e) => setProfessionalInfo(e.target.value)}
                  placeholder="Contoh: Teknologi Sosial & Kreator UMKM"
                  className="w-full text-sm text-slate-900 focus:outline-none"
                />
              </label>
            </div>
          </section>

          <section className="space-y-1.5">
            <h3 className="px-1 text-xs font-semibold text-slate-500">Tautan Media Sosial</h3>
            <div className="rounded-2xl bg-white border border-slate-200 p-3 space-y-2.5">
              {socialLinks.map((lnk, idx) => (
                <div key={`${lnk.label}-${idx}`} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-slate-900 truncate">{lnk.label}</span>
                    <span className="block text-[11px] text-emerald-700 truncate">{lnk.url}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSocialLinks((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Hapus tautan"
                    className="p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <div className="grid grid-cols-5 gap-2">
                <input
                  type="text"
                  value={newLinkLabel}
                  onChange={(e) => setNewLinkLabel(e.target.value)}
                  placeholder="Label"
                  className="col-span-2 rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
                <input
                  type="text"
                  value={newLinkUrl}
                  onChange={(e) => setNewLinkUrl(e.target.value)}
                  placeholder="https://..."
                  className="col-span-2 rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newLinkUrl.trim()) return;
                    const normalized = newLinkUrl.startsWith('http') ? newLinkUrl.trim() : `https://${newLinkUrl.trim()}`;
                    setSocialLinks((prev) => [...prev, { label: newLinkLabel.trim() || 'Tautan', url: normalized }]);
                    setNewLinkLabel('');
                    setNewLinkUrl('');
                  }}
                  aria-label="Tambah tautan media sosial"
                  className="flex items-center justify-center rounded-xl bg-emerald-700 text-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          <section className="space-y-1.5">
            <h3 className="px-1 text-xs font-semibold text-slate-500">Lainnya</h3>
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden px-4 py-3 space-y-1.5">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-900">
                <HeartHandshake className="h-4 w-4 text-emerald-700" />
                <span>Penggalangan dana</span>
              </span>
              <input
                type="text"
                value={fundraisingTitle}
                onChange={(e) => setFundraisingTitle(e.target.value)}
                placeholder="Tambahkan judul kampanye sosial UMKM (opsional)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </section>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={requestClose}
              className="min-h-[46px] rounded-full border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-100"
            >
              Batalkan
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="min-h-[46px] rounded-full bg-emerald-700 text-sm font-bold text-white shadow-sm hover:bg-emerald-600 disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>

        {showEmailCard && (
          <div className="m-3 mt-0 flex items-center justify-between gap-2 rounded-2xl bg-white px-3.5 py-2.5 border border-slate-200 shadow-sm shrink-0">
            <span className="flex items-center gap-2 min-w-0">
              <Mail className="h-4 w-4 text-slate-600 shrink-0" />
              <span className="truncate text-[11px] font-semibold text-slate-800">
                Ingin mendapatkan email dari GENVAR WORD?
              </span>
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onToggleEmailNotif();
                  onOpenToast(
                    emailNotifEnabled
                      ? 'Notifikasi email dimatikan.'
                      : 'Notifikasi email GENVAR WORD diaktifkan!'
                  );
                }}
                className="rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-rose-500"
              >
                {emailNotifEnabled ? 'Aktif' : 'Aktifkan'}
              </button>
              <button
                type="button"
                onClick={() => setShowEmailCard(false)}
                aria-label="Tutup kartu email"
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          </div>
        )}

        {/* Unsaved changes confirmation */}
        {confirmDiscard && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 p-5">
            <div className="w-full max-w-xs rounded-3xl bg-white p-5 space-y-3 shadow-2xl text-center">
              <Link2 className="mx-auto h-7 w-7 text-amber-500" />
              <h4 className="font-display text-base font-extrabold text-slate-900">
                Buang perubahan?
              </h4>
              <p className="text-xs text-slate-600">
                Ada perubahan profil yang belum disimpan. Yakin ingin keluar?
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(false)}
                  className="min-h-[40px] rounded-xl bg-emerald-700 text-xs font-bold text-white"
                >
                  Lanjut Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDiscard(false);
                    onClose();
                  }}
                  className="min-h-[40px] rounded-xl border border-slate-300 text-xs font-bold text-rose-600"
                >
                  Buang
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
