import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, CheckCircle2, History, Wallet, X } from 'lucide-react';
import { BANK_METHODS } from '../data/seedData';
import { BankLogoSvg, GoldCoinSvg } from './BrandAssets';
import { CoinRainCanvas } from './CanvasEffects';
import { formatRupiah, validateWithdrawal } from '../utils/genvarLogic';
import type { WithdrawalRecord } from '../types';

interface CoinWithdrawModalProps {
  isOpen: boolean;
  balance: number;
  withdrawals: WithdrawalRecord[];
  onClose: () => void;
  onBalanceAdd: (delta: number) => void;
  onWithdrawSubmit: (record: WithdrawalRecord) => void;
}

export const CoinWithdrawModal: React.FC<CoinWithdrawModalProps> = ({
  isOpen,
  balance,
  withdrawals,
  onClose,
  onBalanceAdd,
  onWithdrawSubmit,
}) => {
  const [view, setView] = useState<'withdraw' | 'history'>('withdraw');
  const [methodId, setMethodId] = useState('bca');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [amountInput, setAmountInput] = useState('250000');
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [sessionEarned, setSessionEarned] = useState(0);

  // Real-time exciting gold coin ticking while modal is open
  useEffect(() => {
    if (!isOpen) return;
    setSessionEarned(0);
    const interval = setInterval(() => {
      const bonus = 125_000 + Math.floor(Math.random() * 175_000);
      setSessionEarned((prev) => prev + bonus);
      onBalanceAdd(bonus);
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, onBalanceAdd]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    const parsedAmount = Number(amountInput.replace(/\D/g, ''));
    const validation = validateWithdrawal({
      methodId,
      accountNumber,
      accountName,
      amount: parsedAmount,
      balance,
    });
    if (!validation.valid) {
      setFormError(validation.error || 'Periksa kembali data pencairan.');
      return;
    }
    setFormError(null);
    const method = BANK_METHODS.find((m) => m.id === methodId) || BANK_METHODS[0];
    const record: WithdrawalRecord = {
      id: `wd-${Date.now()}`,
      methodId: method.id,
      methodName: method.name,
      accountNumber: accountNumber.trim(),
      accountName: accountName.trim(),
      amount: parsedAmount,
      timestamp: 'Baru saja',
      status: 'Berhasil',
    };
    onWithdrawSubmit(record);
    setSuccessMsg(
      `Pencairan ${formatRupiah(parsedAmount)} ke ${method.name} (${accountNumber}) berhasil diproses!`
    );
    setAccountNumber('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Koin Emas dan Pencairan Dana"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl bg-[#071914] text-white shadow-2xl border border-amber-400/30">
        {/* Coin Rain Header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-amber-700 via-amber-600 to-emerald-900 px-6 py-6">
          <CoinRainCanvas />
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="gw-coin-spin">
                <GoldCoinSvg size={54} />
              </div>
              <div>
                <p className="text-xs font-medium text-amber-100">Saldo Koin GENVAR WORD</p>
                <div
                  data-testid="coin-balance-display"
                  className="font-mono text-2xl sm:text-3xl font-extrabold text-white tabular-nums drop-shadow"
                >
                  {formatRupiah(balance)}
                </div>
                <p className="text-xs font-semibold text-amber-200 tabular-nums">
                  Hujan koin sesi ini: +{formatRupiah(sessionEarned)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal koin emas"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-black/30 text-white hover:bg-black/50 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Switcher */}
        <div className="flex border-b border-white/10 bg-[#0a211b] px-4 pt-3 gap-2">
          <button
            type="button"
            onClick={() => setView('withdraw')}
            className={`inline-flex min-h-[44px] items-center gap-2 border-b-2 px-3 text-sm font-semibold transition-colors ${
              view === 'withdraw'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Wallet className="h-4 w-4" />
            <span>Tarik Dana</span>
          </button>
          <button
            type="button"
            onClick={() => setView('history')}
            className={`inline-flex min-h-[44px] items-center gap-2 border-b-2 px-3 text-sm font-semibold transition-colors ${
              view === 'history'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <History className="h-4 w-4" />
            <span>Riwayat ({withdrawals.length})</span>
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          {view === 'withdraw' ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold text-emerald-200">
                  Pilih Bank Indonesia atau E-Wallet Tujuan
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {BANK_METHODS.map((bank) => {
                    const selected = bank.id === methodId;
                    return (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => setMethodId(bank.id)}
                        className={`flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-xl border p-2 transition-colors ${
                          selected
                            ? 'border-amber-400 bg-amber-400/15'
                            : 'border-white/10 bg-white/5 hover:border-emerald-400/50'
                        }`}
                      >
                        <BankLogoSvg id={bank.id} />
                        <span className="text-[10px] text-slate-300">{bank.feeLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="wd-account" className="mb-1 block text-xs font-medium text-emerald-100">
                    Nomor Rekening / No. HP
                  </label>
                  <input
                    id="wd-account"
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Contoh: 8820192831"
                    className="min-h-[46px] w-full rounded-xl border border-white/15 bg-black/35 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="wd-name" className="mb-1 block text-xs font-medium text-emerald-100">
                    Nama Pemilik Rekening
                  </label>
                  <input
                    id="wd-name"
                    type="text"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    placeholder="Nama lengkap sesuai buku tabungan"
                    className="min-h-[46px] w-full rounded-xl border border-white/15 bg-black/35 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="wd-amount" className="mb-1 block text-xs font-medium text-emerald-100">
                  Nominal Pencairan (Rupiah)
                </label>
                <input
                  id="wd-amount"
                  type="number"
                  min={10000}
                  step={10000}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-white/15 bg-black/35 px-3.5 font-mono text-sm text-amber-200 tabular-nums focus:border-amber-400 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[100000, 250000, 500000, 1000000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmountInput(String(preset))}
                      className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-amber-100 hover:bg-amber-500/30 transition-colors tabular-nums"
                    >
                      {formatRupiah(preset)}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <div role="alert" className="rounded-xl bg-rose-950/70 border border-rose-400/40 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                  {formError}
                </div>
              )}

              {successMsg && (
                <div role="status" className="flex items-center gap-2 rounded-xl bg-emerald-900/70 border border-emerald-400/50 px-3.5 py-2.5 text-xs font-medium text-emerald-100">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 px-6 font-display text-sm font-extrabold text-slate-950 shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.98]"
              >
                <ArrowDownLeft className="h-4 w-4" />
                <span>Cairkan Dana Sekarang</span>
              </button>
            </form>
          ) : (
            <div className="space-y-2.5">
              {withdrawals.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">
                  Belum ada riwayat pencairan dana. Lakukan penarikan pertama Anda melalui tab Tarik Dana.
                </p>
              ) : (
                withdrawals.map((wd) => (
                  <div
                    key={wd.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <BankLogoSvg id={wd.methodId} />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">
                          {wd.methodName} · {wd.accountNumber}
                        </div>
                        <div className="text-xs text-slate-400">
                          {wd.accountName} · {wd.timestamp}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                        {formatRupiah(wd.amount)}
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-400">{wd.status}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
