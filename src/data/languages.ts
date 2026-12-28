export interface LanguageEntry {
  code: string;
  nativeName: string;
  indonesianName: string;
  scope: 'internasional' | 'daerah';
  /** ISO country flag emoji ONLY for sovereign countries; never used for regional languages */
  flagEmoji?: string;
  /** Short regional pill label for Indonesian regional languages */
  regionLabel?: string;
  regionDetail: string;
  rtl?: boolean;
  /** Honest translation status */
  translationStatus: 'penuh' | 'dasar' | 'fallback_id';
}

export const INTERNATIONAL_LANGUAGES: LanguageEntry[] = [
  { code: 'id', nativeName: 'Bahasa Indonesia', indonesianName: 'Indonesia', scope: 'internasional', flagEmoji: '🇮🇩', regionDetail: 'Indonesia (Default Resmi)', translationStatus: 'penuh' },
  { code: 'en', nativeName: 'English', indonesianName: 'Inggris', scope: 'internasional', flagEmoji: '🇬🇧', regionDetail: 'Internasional / Global', translationStatus: 'penuh' },
  { code: 'ar', nativeName: 'العربية', indonesianName: 'Arab', scope: 'internasional', flagEmoji: '🇸🇦', regionDetail: 'Timur Tengah & Afrika Utara', rtl: true, translationStatus: 'dasar' },
  { code: 'zh', nativeName: '中文 (简体)', indonesianName: 'Mandarin', scope: 'internasional', flagEmoji: '🇨🇳', regionDetail: 'Tiongkok & Diaspora', translationStatus: 'dasar' },
  { code: 'ja', nativeName: '日本語', indonesianName: 'Jepang', scope: 'internasional', flagEmoji: '🇯🇵', regionDetail: 'Jepang', translationStatus: 'dasar' },
  { code: 'ko', nativeName: '한국어', indonesianName: 'Korea', scope: 'internasional', flagEmoji: '🇰🇷', regionDetail: 'Korea Selatan', translationStatus: 'dasar' },
  { code: 'es', nativeName: 'Español', indonesianName: 'Spanyol', scope: 'internasional', flagEmoji: '🇪🇸', regionDetail: 'Spanyol & Amerika Latin', translationStatus: 'dasar' },
  { code: 'fr', nativeName: 'Français', indonesianName: 'Prancis', scope: 'internasional', flagEmoji: '🇫🇷', regionDetail: 'Prancis & Eropa', translationStatus: 'dasar' },
  { code: 'de', nativeName: 'Deutsch', indonesianName: 'Jerman', scope: 'internasional', flagEmoji: '🇩🇪', regionDetail: 'Jerman, Austria & Swiss', translationStatus: 'dasar' },
  { code: 'pt', nativeName: 'Português', indonesianName: 'Portugis', scope: 'internasional', flagEmoji: '🇵🇹', regionDetail: 'Portugal & Brasil', translationStatus: 'dasar' },
  { code: 'ru', nativeName: 'Русский', indonesianName: 'Rusia', scope: 'internasional', flagEmoji: '🇷🇺', regionDetail: 'Rusia & Eropa Timur', translationStatus: 'dasar' },
  { code: 'hi', nativeName: 'हिन्दी', indonesianName: 'Hindi', scope: 'internasional', flagEmoji: '🇮🇳', regionDetail: 'India', translationStatus: 'dasar' },
  { code: 'bn', nativeName: 'বাংলা', indonesianName: 'Bengali', scope: 'internasional', flagEmoji: '🇧🇩', regionDetail: 'Bangladesh & India Timur', translationStatus: 'fallback_id' },
  { code: 'th', nativeName: 'ไทย', indonesianName: 'Thailand', scope: 'internasional', flagEmoji: '🇹🇭', regionDetail: 'Thailand', translationStatus: 'dasar' },
  { code: 'vi', nativeName: 'Tiếng Việt', indonesianName: 'Vietnam', scope: 'internasional', flagEmoji: '🇻🇳', regionDetail: 'Vietnam', translationStatus: 'dasar' },
  { code: 'ms', nativeName: 'Bahasa Melayu', indonesianName: 'Melayu', scope: 'internasional', flagEmoji: '🇲🇾', regionDetail: 'Malaysia, Brunei & Singapura', translationStatus: 'penuh' },
  { code: 'tr', nativeName: 'Türkçe', indonesianName: 'Turki', scope: 'internasional', flagEmoji: '🇹🇷', regionDetail: 'Turki', translationStatus: 'fallback_id' },
  { code: 'it', nativeName: 'Italiano', indonesianName: 'Italia', scope: 'internasional', flagEmoji: '🇮🇹', regionDetail: 'Italia', translationStatus: 'dasar' },
  { code: 'nl', nativeName: 'Nederlands', indonesianName: 'Belanda', scope: 'internasional', flagEmoji: '🇳🇱', regionDetail: 'Belanda & Belgia', translationStatus: 'fallback_id' },
  { code: 'sv', nativeName: 'Svenska', indonesianName: 'Swedia', scope: 'internasional', flagEmoji: '🇸🇪', regionDetail: 'Swedia', translationStatus: 'fallback_id' },
  { code: 'tl', nativeName: 'Tagalog', indonesianName: 'Tagalog / Filipino', scope: 'internasional', flagEmoji: '🇵🇭', regionDetail: 'Filipina', translationStatus: 'fallback_id' },
  { code: 'ur', nativeName: 'اردو', indonesianName: 'Urdu', scope: 'internasional', flagEmoji: '🇵🇰', regionDetail: 'Pakistan', rtl: true, translationStatus: 'fallback_id' },
  { code: 'fa', nativeName: 'فارسی', indonesianName: 'Persia', scope: 'internasional', flagEmoji: '🇮🇷', regionDetail: 'Iran', rtl: true, translationStatus: 'fallback_id' },
  { code: 'pl', nativeName: 'Polski', indonesianName: 'Polandia', scope: 'internasional', flagEmoji: '🇵🇱', regionDetail: 'Polandia', translationStatus: 'fallback_id' },
];

export const REGIONAL_LANGUAGES: LanguageEntry[] = [
  { code: 'su', nativeName: 'Basa Sunda', indonesianName: 'Sunda', scope: 'daerah', regionLabel: 'JB', regionDetail: 'Jawa Barat & Banten', translationStatus: 'penuh' },
  { code: 'jv', nativeName: 'Basa Jawa Ngoko', indonesianName: 'Jawa Ngoko', scope: 'daerah', regionLabel: 'JT', regionDetail: 'Jawa Tengah, DIY & Jawa Timur', translationStatus: 'penuh' },
  { code: 'jv-krama', nativeName: 'Basa Jawa Krama', indonesianName: 'Jawa Krama', scope: 'daerah', regionLabel: 'DIY', regionDetail: 'Jawa Halus / Krama Inggil', translationStatus: 'dasar' },
  { code: 'btw', nativeName: 'Bahasa Betawi', indonesianName: 'Betawi', scope: 'daerah', regionLabel: 'JKT', regionDetail: 'DKI Jakarta & Sekitarnya', translationStatus: 'dasar' },
  { code: 'mad', nativeName: 'Bhâsa Madhurâ', indonesianName: 'Madura', scope: 'daerah', regionLabel: 'MDR', regionDetail: 'Pulau Madura & Tapal Kuda', translationStatus: 'fallback_id' },
  { code: 'min', nativeName: 'Baso Minangkabau', indonesianName: 'Minangkabau', scope: 'daerah', regionLabel: 'SB', regionDetail: 'Sumatera Barat', translationStatus: 'dasar' },
  { code: 'bug', nativeName: 'Basa Ugi', indonesianName: 'Bugis', scope: 'daerah', regionLabel: 'SN', regionDetail: 'Sulawesi Selatan (Bugis)', translationStatus: 'fallback_id' },
  { code: 'mak', nativeName: 'Basa Mangkasara', indonesianName: 'Makassar', scope: 'daerah', regionLabel: 'MKS', regionDetail: 'Sulawesi Selatan (Makassar)', translationStatus: 'fallback_id' },
  { code: 'ban', nativeName: 'Basa Bali', indonesianName: 'Bali', scope: 'daerah', regionLabel: 'BL', regionDetail: 'Bali', translationStatus: 'dasar' },
  { code: 'ace', nativeName: 'Basa Acèh', indonesianName: 'Aceh', scope: 'daerah', regionLabel: 'AC', regionDetail: 'Nanggroe Aceh Darussalam', translationStatus: 'fallback_id' },
  { code: 'bbc', nativeName: 'Hata Batak Toba', indonesianName: 'Batak', scope: 'daerah', regionLabel: 'SU', regionDetail: 'Sumatera Utara', translationStatus: 'fallback_id' },
  { code: 'bjn', nativeName: 'Bahasa Banjar', indonesianName: 'Banjar', scope: 'daerah', regionLabel: 'KS', regionDetail: 'Kalimantan Selatan', translationStatus: 'fallback_id' },
  { code: 'sas', nativeName: 'Basa Sasak', indonesianName: 'Sasak', scope: 'daerah', regionLabel: 'NB', regionDetail: 'Lombok, NTB', translationStatus: 'fallback_id' },
  { code: 'day', nativeName: 'Bahasa Dayak Ngaju', indonesianName: 'Dayak', scope: 'daerah', regionLabel: 'KT', regionDetail: 'Kalimantan Tengah', translationStatus: 'fallback_id' },
  { code: 'ljp', nativeName: 'Bahasa Lampung', indonesianName: 'Lampung', scope: 'daerah', regionLabel: 'LP', regionDetail: 'Lampung', translationStatus: 'fallback_id' },
  { code: 'plm', nativeName: 'Baso Palembang', indonesianName: 'Palembang', scope: 'daerah', regionLabel: 'SS', regionDetail: 'Sumatera Selatan', translationStatus: 'fallback_id' },
  { code: 'pap', nativeName: 'Melayu Papua', indonesianName: 'Papua', scope: 'daerah', regionLabel: 'PP', regionDetail: 'Tanah Papua', translationStatus: 'fallback_id' },
  { code: 'xmm', nativeName: 'Bahasa Manado', indonesianName: 'Manado', scope: 'daerah', regionLabel: 'SA', regionDetail: 'Sulawesi Utara', translationStatus: 'fallback_id' },
];

export const ALL_LANGUAGES: LanguageEntry[] = [...INTERNATIONAL_LANGUAGES, ...REGIONAL_LANGUAGES];

export interface UiDictionary {
  settingsTitle: string;
  saveChanges: string;
  back: string;
  searchLanguage: string;
  walletTitle: string;
  activityTitle: string;
  qrTitle: string;
  studioTitle: string;
  welcomeSample: string;
  editProfile: string;
  applyLanguage: string;
  appliedToast: string;
}

const DEFAULT_ID_DICT: UiDictionary = {
  settingsTitle: 'Pengaturan dan privasi',
  saveChanges: 'Simpan Perubahan',
  back: 'Kembali',
  searchLanguage: 'Cari bahasa atau wilayah...',
  walletTitle: 'Dompet GENVAR WORD',
  activityTitle: 'Pusat Aktivitas',
  qrTitle: 'Kode QR Anda',
  studioTitle: 'GENVAR Studio',
  welcomeSample: 'Selamat datang di GENVAR WORD — Satu Platform, Banyak Dunia.',
  editProfile: 'Edit profil',
  applyLanguage: 'Terapkan Bahasa',
  appliedToast: 'Bahasa berhasil diterapkan',
};

/** Real structured UI dictionaries with clean fallback to Bahasa Indonesia. */
export const UI_TRANSLATIONS: Record<string, Partial<UiDictionary>> = {
  id: DEFAULT_ID_DICT,
  en: {
    settingsTitle: 'Settings and privacy',
    saveChanges: 'Save Changes',
    back: 'Back',
    searchLanguage: 'Search language or region...',
    walletTitle: 'GENVAR WORD Wallet',
    activityTitle: 'Activity Center',
    qrTitle: 'Your QR Code',
    studioTitle: 'GENVAR Studio',
    welcomeSample: 'Welcome to GENVAR WORD — One Platform, Endless Worlds.',
    editProfile: 'Edit profile',
    applyLanguage: 'Apply Language',
    appliedToast: 'Language applied',
  },
  ms: {
    settingsTitle: 'Tetapan dan privasi',
    saveChanges: 'Simpan Perubahan',
    back: 'Kembali',
    searchLanguage: 'Cari bahasa atau wilayah...',
    walletTitle: 'Dompet GENVAR WORD',
    activityTitle: 'Pusat Aktiviti',
    qrTitle: 'Kod QR Anda',
    studioTitle: 'Studio GENVAR',
    welcomeSample: 'Selamat datang ke GENVAR WORD — Satu Platform, Banyak Dunia.',
    editProfile: 'Sunting profil',
    applyLanguage: 'Gunakan Bahasa',
    appliedToast: 'Bahasa berjaya digunakan',
  },
  su: {
    settingsTitle: 'Setélan jeung privasi',
    saveChanges: 'Simpen Parobahan',
    back: 'Balik',
    searchLanguage: 'Téang basa atawa wewengkon...',
    walletTitle: 'Dompét GENVAR WORD',
    activityTitle: 'Puseur Kagiatan',
    qrTitle: 'Kode QR Anjeun',
    studioTitle: 'Studio GENVAR',
    welcomeSample: 'Wilujeng sumping di GENVAR WORD — Hiji Platform, Réa Dunya.',
    editProfile: 'Robah profil',
    applyLanguage: 'Larapkeun Basa',
    appliedToast: 'Basa parantos dilarapkeun',
  },
  jv: {
    settingsTitle: 'Setelan lan privasi',
    saveChanges: 'Simpen Owah-owahan',
    back: 'Balik',
    searchLanguage: 'Goleki basa utawa wilayah...',
    walletTitle: 'Dompet GENVAR WORD',
    activityTitle: 'Pusat Aktivitas',
    qrTitle: 'Kode QR Sampeyan',
    studioTitle: 'Studio GENVAR',
    welcomeSample: 'Sugeng rawuh ing GENVAR WORD — Siji Platform, Akeh Donya.',
    editProfile: 'Owahi profil',
    applyLanguage: 'Gunakake Basa',
    appliedToast: 'Basa wis digunakake',
  },
  'jv-krama': {
    settingsTitle: 'Setelan saha privasi',
    saveChanges: 'Simpen Éwah-éwahan',
    back: 'Wangsul',
    searchLanguage: 'Padosi basa utawi tlatah...',
    welcomeSample: 'Sugeng rawuh wonten GENVAR WORD — Satunggal Platform, Kathah Donya.',
    editProfile: 'Éwahi profil',
    applyLanguage: 'Ginakaken Basa',
  },
  btw: {
    welcomeSample: 'Selamat dateng di GENVAR WORD — Satu Platform, Banyak Dunie.',
    editProfile: 'Ganti profil',
    applyLanguage: 'Pake Bahasa',
  },
  min: {
    welcomeSample: 'Salamaik datang di GENVAR WORD — Ciek Platform, Banyak Dunia.',
    applyLanguage: 'Pakai Baso',
  },
  ban: {
    welcomeSample: 'Rahajeng rauh ring GENVAR WORD — Siki Platform, Akéh Jagat.',
    applyLanguage: 'Anggén Basa',
  },
  ar: {
    settingsTitle: 'الإعدادات والخصوصية',
    saveChanges: 'حفظ التغييرات',
    back: 'رجوع',
    searchLanguage: 'ابحث عن لغة أو منطقة...',
    walletTitle: 'محفظة GENVAR WORD',
    activityTitle: 'مركز النشاط',
    qrTitle: 'رمز QR الخاص بك',
    welcomeSample: 'مرحبًا بك في GENVAR WORD — منصة واحدة وعوالم متعددة.',
    editProfile: 'تعديل الملف الشخصي',
    applyLanguage: 'تطبيق اللغة',
  },
  zh: {
    settingsTitle: '设置与隐私',
    saveChanges: '保存更改',
    back: '返回',
    searchLanguage: '搜索语言或地区...',
    walletTitle: 'GENVAR WORD 钱包',
    activityTitle: '活动中心',
    qrTitle: '您的二维码',
    welcomeSample: '欢迎来到 GENVAR WORD — 一个平台，无限世界。',
    editProfile: '编辑资料',
    applyLanguage: '应用语言',
  },
  ja: {
    settingsTitle: '設定とプライバシー',
    saveChanges: '変更を保存',
    back: '戻る',
    searchLanguage: '言語または地域を検索...',
    walletTitle: 'GENVAR WORD ウォレット',
    activityTitle: 'アクティビティセンター',
    qrTitle: 'あなたのQRコード',
    welcomeSample: 'GENVAR WORD へようこそ — ひとつのプラットフォーム、広がる世界。',
    editProfile: 'プロフィールを編集',
    applyLanguage: '言語を適用',
  },
  ko: {
    settingsTitle: '설정 및 개인정보',
    saveChanges: '변경 사항 저장',
    back: '뒤로',
    searchLanguage: '언어 또는 지역 검색...',
    walletTitle: 'GENVAR WORD 지갑',
    activityTitle: '활동 센터',
    qrTitle: '내 QR 코드',
    welcomeSample: 'GENVAR WORD에 오신 것을 환영합니다.',
    editProfile: '프로필 편집',
    applyLanguage: '언어 적용',
  },
  es: {
    settingsTitle: 'Configuración y privacidad',
    saveChanges: 'Guardar cambios',
    back: 'Atrás',
    welcomeSample: 'Bienvenido a GENVAR WORD — Una plataforma, muchos mundos.',
    editProfile: 'Editar perfil',
    applyLanguage: 'Aplicar idioma',
  },
  fr: {
    settingsTitle: 'Paramètres et confidentialité',
    saveChanges: 'Enregistrer',
    back: 'Retour',
    welcomeSample: 'Bienvenue sur GENVAR WORD — Une plateforme, mille mondes.',
    editProfile: 'Modifier le profil',
    applyLanguage: 'Appliquer la langue',
  },
  de: {
    settingsTitle: 'Einstellungen & Datenschutz',
    saveChanges: 'Speichern',
    back: 'Zurück',
    welcomeSample: 'Willkommen bei GENVAR WORD — Eine Plattform, viele Welten.',
    editProfile: 'Profil bearbeiten',
    applyLanguage: 'Sprache anwenden',
  },
  pt: {
    settingsTitle: 'Configurações e privacidade',
    saveChanges: 'Salvar alterações',
    back: 'Voltar',
    welcomeSample: 'Bem-vindo ao GENVAR WORD — Uma plataforma, muitos mundos.',
    editProfile: 'Editar perfil',
  },
  ru: {
    settingsTitle: 'Настройки и конфиденциальность',
    saveChanges: 'Сохранить',
    back: 'Назад',
    welcomeSample: 'Добро пожаловать в GENVAR WORD.',
    editProfile: 'Редактировать профиль',
  },
  hi: {
    settingsTitle: 'सेटिंग्स और गोपनीयता',
    saveChanges: 'परिवर्तन सहेजें',
    back: 'वापस',
    welcomeSample: 'GENVAR WORD में आपका स्वागत है।',
  },
  th: {
    settingsTitle: 'การตั้งค่าและความเป็นส่วนตัว',
    saveChanges: 'บันทึกการเปลี่ยนแปลง',
    welcomeSample: 'ยินดีต้อนรับสู่ GENVAR WORD',
  },
  vi: {
    settingsTitle: 'Cài đặt và quyền riêng tư',
    saveChanges: 'Lưu thay đổi',
    welcomeSample: 'Chào mừng đến với GENVAR WORD.',
  },
  it: {
    settingsTitle: 'Impostazioni e privacy',
    saveChanges: 'Salva modifiche',
    welcomeSample: 'Benvenuti in GENVAR WORD.',
  },
};

export function findLanguageEntry(code: string): LanguageEntry {
  return ALL_LANGUAGES.find((l) => l.code === code) || INTERNATIONAL_LANGUAGES[0];
}

export function getUiDict(code: string): UiDictionary {
  return { ...DEFAULT_ID_DICT, ...(UI_TRANSLATIONS[code] || {}) };
}

export function filterLanguages(query: string, scope: 'all' | 'internasional' | 'daerah'): LanguageEntry[] {
  const q = query.trim().toLowerCase();
  return ALL_LANGUAGES.filter((lang) => {
    if (scope !== 'all' && lang.scope !== scope) return false;
    if (!q) return true;
    return (
      lang.nativeName.toLowerCase().includes(q) ||
      lang.indonesianName.toLowerCase().includes(q) ||
      lang.code.toLowerCase().includes(q) ||
      lang.regionDetail.toLowerCase().includes(q)
    );
  });
}
