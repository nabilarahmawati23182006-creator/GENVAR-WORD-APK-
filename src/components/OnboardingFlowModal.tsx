import React, { useMemo, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const MONTHS_ID = [
  { short: 'Jan', full: 'Januari' },
  { short: 'Feb', full: 'Februari' },
  { short: 'Mar', full: 'Maret' },
  { short: 'Apr', full: 'April' },
  { short: 'Mei', full: 'Mei' },
  { short: 'Jun', full: 'Juni' },
  { short: 'Jul', full: 'Juli' },
  { short: 'Agu', full: 'Agustus' },
  { short: 'Sep', full: 'September' },
  { short: 'Okt', full: 'Oktober' },
  { short: 'Nov', full: 'November' },
  { short: 'Des', full: 'Desember' },
];

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const YEARS = Array.from({ length: 65 }, (_, i) => 2015 - i);

interface OnboardingFlowModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (payload: { name: string; birthDate: string }) => void;
}

/** Vector Birthday Cake illustration with lit candles (Ref 14 — zero text emojis). */
const BirthdayCakeSvg: React.FC = () => (
  <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <rect x="14" y="34" width="36" height="18" rx="4" stroke="#0f172a" strokeWidth="2.5" fill="#fef3c7" />
    <path d="M14 40c4 3 8-3 12 0s8-3 12 0 8-3 12 0" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    <rect x="20" y="24" width="24" height="10" rx="3" stroke="#0f172a" strokeWidth="2.3" fill="#ffffff" />
    <rect x="10" y="51" width="44" height="4" rx="2" fill="#059669" />
    <line x1="26" y1="24" x2="26" y2="17" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
    <line x1="32" y1="24" x2="32" y2="14" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
    <line x1="38" y1="24" x2="38" y2="17" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M26 11c2 2.5 2 4.5 0 5.5-2-1-2-3 0-5.5Z" fill="#f59e0b" />
    <path d="M32 7c2.4 3 2.4 5.2 0 6.4-2.4-1.2-2.4-3.4 0-6.4Z" fill="#ef4444" />
    <path d="M38 11c2 2.5 2 4.5 0 5.5-2-1-2-3 0-5.5Z" fill="#f59e0b" />
  </svg>
);

export const OnboardingFlowModal: React.FC<OnboardingFlowModalProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [step, setStep] = useState<'dob' | 'name'>('dob');
  const [day, setDay] = useState(23);
  const [monthIdx, setMonthIdx] = useState(11);
  const [year, setYear] = useState(2006);
  const [name, setName] = useState('');

  const formattedDob = useMemo(
    () => `${day} ${MONTHS_ID[monthIdx]?.full || 'Desember'} ${year}`,
    [day, monthIdx, year]
  );

  if (!isOpen) return null;

  const prevDay = day > 1 ? day - 1 : 31;
  const nextDay = day < 31 ? day + 1 : 1;
  const prevMonthIdx = (monthIdx + 11) % 12;
  const nextMonthIdx = (monthIdx + 1) % 12;
  const prevYear = Math.max(YEARS[YEARS.length - 1], year - 1);
  const nextYear = Math.min(YEARS[0], year + 1);

  const finishOnboarding = (finalName: string) => {
    soundEngine.playCoinChime();
    onComplete({
      name: finalName.trim() || 'Kreator Baru',
      birthDate: formattedDob,
    });
    setStep('dob');
    setName('');
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pendaftaran Akun GENVAR WORD"
    >
      <div className="flex h-full sm:h-[720px] w-full sm:max-w-[420px] flex-col justify-between bg-white text-slate-900 sm:rounded-3xl shadow-2xl overflow-hidden">
        {step === 'dob' ? (
          <>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onClose();
                  }}
                  aria-label="Kembali"
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100 text-slate-800"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-700">
                  GENVAR WORD
                </span>
                <span className="w-9" />
              </div>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
                    Kapan tanggal lahir Anda?
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Tanggal lahir Anda tidak akan ditampilkan secara publik.
                  </p>
                </div>
                <div className="shrink-0">
                  <BirthdayCakeSvg />
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-900 border border-slate-200">
                {formattedDob}
              </div>

              <div className="flex-1 flex items-center justify-center">
                <div className="grid grid-cols-3 gap-5 w-full max-w-[300px] text-center select-none">
                  <div className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setDay(prevDay);
                      }}
                      className="text-sm text-slate-400 hover:text-slate-700 py-1 w-full"
                    >
                      {prevDay}
                    </button>
                    <select
                      aria-label="Pilih tanggal"
                      value={day}
                      onChange={(e) => setDay(Number(e.target.value))}
                      className="w-full appearance-none border-y-2 border-slate-300 bg-transparent py-2.5 text-center text-base font-extrabold text-slate-950 focus:outline-none focus:border-emerald-600 cursor-pointer"
                    >
                      {DAYS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setDay(nextDay);
                      }}
                      className="text-sm text-slate-400 hover:text-slate-700 py-1 w-full"
                    >
                      {nextDay}
                    </button>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setMonthIdx(prevMonthIdx);
                      }}
                      className="text-sm text-slate-400 hover:text-slate-700 py-1 w-full"
                    >
                      {MONTHS_ID[prevMonthIdx].short}
                    </button>
                    <select
                      aria-label="Pilih bulan"
                      value={monthIdx}
                      onChange={(e) => setMonthIdx(Number(e.target.value))}
                      className="w-full appearance-none border-y-2 border-slate-300 bg-transparent py-2.5 text-center text-base font-extrabold text-slate-950 focus:outline-none focus:border-emerald-600 cursor-pointer"
                    >
                      {MONTHS_ID.map((m, idx) => (
                        <option key={m.short} value={idx}>{m.short}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setMonthIdx(nextMonthIdx);
                      }}
                      className="text-sm text-slate-400 hover:text-slate-700 py-1 w-full"
                    >
                      {MONTHS_ID[nextMonthIdx].short}
                    </button>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setYear(prevYear);
                      }}
                      className="text-sm text-slate-400 hover:text-slate-700 py-1 w-full"
                    >
                      {prevYear}
                    </button>
                    <select
                      aria-label="Pilih tahun"
                      value={year}
                      onChange={(e) => setYear(Number(e.target.value))}
                      className="w-full appearance-none border-y-2 border-slate-300 bg-transparent py-2.5 text-center text-base font-extrabold text-slate-950 focus:outline-none focus:border-emerald-600 cursor-pointer"
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setYear(nextYear);
                      }}
                      className="text-sm text-slate-400 hover:text-slate-700 py-1 w-full"
                    >
                      {nextYear}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 pt-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setStep('name');
                }}
                className="w-full min-h-[48px] rounded-full bg-slate-950 text-sm font-bold text-white transition hover:bg-emerald-800 active:scale-[0.99]"
              >
                Lanjutkan
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setStep('dob');
                  }}
                  aria-label="Kembali ke tanggal lahir"
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100 text-slate-800"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => finishOnboarding('Kreator GENVAR')}
                  className="text-sm font-semibold text-slate-500 hover:text-slate-900 px-2 py-1"
                >
                  Lewati
                </button>
              </div>

              <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
                Buat nama
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Anda dapat memilih nama apa saja dan mengubahnya nanti. Jika Anda melewati, nama default akan ditetapkan.
              </p>

              <div className="mt-6">
                <input
                  type="text"
                  value={name}
                  maxLength={30}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Nabila Rahmawati"
                  className="w-full rounded-xl bg-slate-100 border border-slate-200 px-4 py-3.5 text-sm font-semibold text-slate-950 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                />
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{name.length}/30</span>
                  <span className="text-emerald-700 font-medium">Terhubung ke GENVAR WORD</span>
                </div>
              </div>
            </div>

            <div className="p-6 pt-2">
              <button
                type="button"
                onClick={() => finishOnboarding(name)}
                className="w-full min-h-[48px] rounded-full bg-slate-950 text-sm font-bold text-white transition hover:bg-emerald-800 active:scale-[0.99]"
              >
                Lanjutkan
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
