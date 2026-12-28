import React from 'react';
import {
  Atom,
  Briefcase,
  Camera,
  Car,
  Clapperboard,
  Compass,
  Cpu,
  Film,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  Music,
  Newspaper,
  Shirt,
  Sprout,
  Store,
  Trophy,
  Utensils,
} from 'lucide-react';
import type { CabinetCategory } from '../types';

export const EXPLORER_ICON_OPTIONS: { key: CabinetCategory['iconKey']; label: string }[] = [
  { key: 'film', label: 'Film' },
  { key: 'newspaper', label: 'Berita' },
  { key: 'cpu', label: 'Teknologi' },
  { key: 'utensils', label: 'Kuliner' },
  { key: 'trophy', label: 'Olahraga' },
  { key: 'music', label: 'Musik' },
  { key: 'clapperboard', label: 'Kartun' },
  { key: 'graduation', label: 'Edukasi' },
  { key: 'car', label: 'Otomotif' },
  { key: 'compass', label: 'Wisata' },
  { key: 'store', label: 'UMKM' },
  { key: 'gamepad', label: 'Gaming' },
  { key: 'sprout', label: 'Pertanian' },
  { key: 'shirt', label: 'Fashion' },
  { key: 'heart', label: 'Kesehatan' },
  { key: 'atom', label: 'Sains' },
  { key: 'camera', label: 'Fotografi' },
  { key: 'briefcase', label: 'Bisnis' },
];

export const renderExplorerIcon = (key: string, className = 'h-6 w-6') => {
  switch (key) {
    case 'film': return <Film className={className} />;
    case 'newspaper': return <Newspaper className={className} />;
    case 'cpu': return <Cpu className={className} />;
    case 'utensils': return <Utensils className={className} />;
    case 'trophy': return <Trophy className={className} />;
    case 'music': return <Music className={className} />;
    case 'clapperboard': return <Clapperboard className={className} />;
    case 'graduation': return <GraduationCap className={className} />;
    case 'car': return <Car className={className} />;
    case 'compass': return <Compass className={className} />;
    case 'store': return <Store className={className} />;
    case 'gamepad': return <Gamepad2 className={className} />;
    case 'sprout': return <Sprout className={className} />;
    case 'shirt': return <Shirt className={className} />;
    case 'heart': return <HeartPulse className={className} />;
    case 'atom': return <Atom className={className} />;
    case 'camera': return <Camera className={className} />;
    default: return <Briefcase className={className} />;
  }
};

export const STATUS_BADGE_MAP: Record<
  'AKTIF' | 'DALAM_PENGEMBANGAN' | 'BELUM_TERHUBUNG' | 'DINONAKTIFKAN',
  { label: string; cls: string }
> = {
  AKTIF: {
    label: 'Aktif',
    cls: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
  },
  DALAM_PENGEMBANGAN: {
    label: 'Pengembangan',
    cls: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  },
  BELUM_TERHUBUNG: {
    label: 'Belum Terhubung',
    cls: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
  },
  DINONAKTIFKAN: {
    label: 'Dinonaktifkan',
    cls: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
  },
};
