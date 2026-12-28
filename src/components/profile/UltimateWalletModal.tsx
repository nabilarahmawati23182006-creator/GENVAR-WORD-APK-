import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  Copy,
  CreditCard,
  Headphones,
  History,
  KeyRound,
  Plus,
  QrCode,
  Receipt,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wallet,
} from 'lucide-react';
import type { WalletState, WalletTransaction } from '../../types/account';
import {
  computeWalletSummary,
  PAYMENT_GATEWAYS,
  validatePinFormat,
} from '../../utils/profileWalletHelpers';
import { formatRupiah } from '../../utils/genvarLogic';
import { soundEngine } from '../../utils/soundEngine';

interface UltimateWalletModalProps {
  isOpen: boolean;
  handle: string;
  wallet: WalletState;
  onClose: () => void;
  onSetPin: (pin: string) => Promise<void>;
  onExecuteTx: (input: {
    idempotencyKey: string;
    kind: 'topup' | 'transfer_out' | 'withdraw' | 'payment' | 'bill';
    amount: number;
    recipient?: string;
    methodLabel?: string;
    note?: string;
    pin?: string;
  }) => Promise<{ transaction: WalletTransaction; duplicate: boolean }>;
  onAddBank: (input: { bankId: string; bankName: string; accountName: string; accountNumber: string }) => Promise<void>;
  onDeleteBank: (id: string) => Promise<void>;
  onOpenQr: () => void;
  onOpenLegacyCoinRain?: () => void;
  onToast: (msg: string) => void;
}

type WalletView = 'home' | 'tx' | 'banks' | 'security' | 'gateways' | 'history' | 'help';

export const UltimateWalletModal: React.FC<UltimateWalletModalProps> = ({
  isOpen,
  handle,
  wallet,
  onClose,
  onSetPin,
  onExecuteTx,
  onAddBank,
  onDeleteBank,
  onOpenQr,
  onOpenLegacyCoinRain,
  onToast,
}) => {
  const [view, setView] = useState<WalletView>('home');
  const [txKind, setTxKind] = useState<'topup' | 'transfer_out' | 'withdraw' | 'payment' | 'bill'>('topup');
  const [amount, setAmount] = useState('50000');
  const [recipient, setRecipient] = useState('');
  const [note, setNote] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [confirmStep, setConfirmStep] = useState(false);
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<WalletTransaction | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // PIN setup state
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  // Bank form state
  const [bankName, setBankName] = useState('BCA');
  const [bankAccName, setBankAccName] = useState('');
  const [bankAccNum, setBankAccNum] = useState('');

  const summary = useMemo(() => computeWalletSummary(wallet.transactions), [wallet.transactions]);

  if (!isOpen) return null;

  const openTxForm = (kind: typeof txKind) => {
    setTxKind(kind);
    setConfirmStep(false);
    setErrorMsg(null);
    setPinInput('');
    setView('tx');
  };

  const handleSubmitTx = async () => {
    const parsed = Number(amount.replace(/\D/g, ''));
    if (!Number.isFinite(parsed) || parsed < 1000) {
      setErrorMsg('Nominal minimal Rp 1.000.');
      return;
    }
    if (txKind === 'transfer_out' && recipient.trim().length < 3) {
      setErrorMsg('Masukkan username penerima yang valid (contoh: @raka.dev).');
      return;
    }
    if (!confirmStep) {
      setErrorMsg(null);
      setConfirmStep(true);
      return;
    }

    setBusy(true);
    setErrorMsg(null);
    try {
      const idem = `idem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const res = await onExecuteTx({
        idempotencyKey: idem,
        kind: txKind,
        amount: parsed,
        recipient: recipient.trim() || undefined,
        methodLabel: 'Dompet Internal (Simulasi)',
        note: note.trim() || undefined,
        pin: pinInput || undefined,
      });
      setReceipt(res.transaction);
      setConfirmStep(false);
      setPinInput('');
      setNote('');
      onToast(
        res.duplicate
          ? 'Transaksi ganda dicegah oleh kunci keamanan.'
          : 'Pencatatan transaksi dompet berhasil!'
      );
      setView('home');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Transaksi gagal diproses.');
    } finally {
      setBusy(false);
    }
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validatePinFormat(newPin);
    if (!check.valid) {
      setErrorMsg(check.error || 'PIN tidak valid.');
      return;
    }
    if (newPin !== confirmPin) {
      setErrorMsg('Konfirmasi PIN tidak sama.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      await onSetPin(newPin);
      setNewPin('');
      setConfirmPin('');
      onToast('PIN transaksi berhasil diamankan di server!');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan PIN.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      await onAddBank({
        bankId: bankName.toLowerCase().replace(/\s+/g, '_'),
        bankName,
        accountName: bankAccName,
        accountNumber: bankAccNum,
      });
      setBankAccName('');
      setBankAccNum('');
      onToast('Rekening tujuan tersimpan (nomor disamarkan).');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menambah rekening.');
    } finally {
      setBusy(false);
    }
  };

  const txLabelMap: Record<typeof txKind, string> = {
    topup: 'Top Up Saldo (Simulasi)',
    transfer_out: 'Transfer Antar Pengguna',
    withdraw: 'Tarik Dana (Simulasi)',
    payment: 'Pembayaran Layanan',
    bill: 'Bayar Tagihan',
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Dompet GENVAR WORD Ultimate"
    >
      <div className="flex h-full sm:max-h-[92dvh] w-full sm:max-w-[540px] flex-col bg-slate-50 text-slate-900 sm:rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between bg-emerald-800 px-4 py-3.5 text-white shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              if (view === 'home') onClose();
              else {
                setView('home');
                setErrorMsg(null);
                setConfirmStep(false);
              }
            }}
            aria-label="Kembali"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="text-center">
            <h2 className="font-display text-sm font-extrabold">Dompet GENVAR WORD</h2>
            <p className="text-[10px] text-emerald-200">{handle}</p>
          </div>
          <button
            type="button"
            onClick={() => setView('security')}
            aria-label="Keamanan & PIN Dompet"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15"
          >
            <KeyRound className="h-4 w-4 text-amber-300" />
          </button>
        </div>

        {/* Honest Gateway Banner */}
        <div className="flex items-center gap-2 bg-amber-50 border-b border-amber-200 px-4 py-2 text-[11px] font-semibold text-amber-900 shrink-0">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Gateway bank, QRIS &amp; e-wallet resmi berstatus <strong>Belum Terhubung</strong>. Transaksi uang nyata belum diaktifkan; saldo di bawah mencatat uji sistem secara transparan.
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {view === 'home' && (
            <>
              {/* Balance Card */}
              <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-700 p-5 text-white shadow-lg space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-semibold text-emerald-200">Saldo Tersedia (Buku Uji Sistem)</p>
                    <p className="mt-1 font-mono text-2xl sm:text-3xl font-extrabold tabular-nums">
                      {formatRupiah(wallet.availableBalance)}
                    </p>
                  </div>
                  <Wallet className="h-7 w-7 text-amber-300" />
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-white/15 pt-3 text-center">
                  <div>
                    <p className="text-[10px] text-emerald-200">Tertahan</p>
                    <p className="font-mono text-xs font-bold tabular-nums">{formatRupiah(wallet.heldBalance)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-emerald-200">Pemasukan</p>
                    <p className="font-mono text-xs font-bold text-emerald-300 tabular-nums">{formatRupiah(summary.totalIn)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-emerald-200">Pengeluaran</p>
                    <p className="font-mono text-xs font-bold text-amber-200 tabular-nums">{formatRupiah(summary.totalOut)}</p>
                  </div>
                </div>
              </div>

              {/* Primary Actions */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: 'Top Up', icon: Plus, action: () => openTxForm('topup') },
                  { label: 'Transfer', icon: Send, action: () => openTxForm('transfer_out') },
                  { label: 'Tarik Dana', icon: ArrowUpRight, action: () => openTxForm('withdraw') },
                  { label: 'QRIS', icon: QrCode, action: () => { onClose(); onOpenQr(); } },
                  { label: 'Bayar', icon: CreditCard, action: () => openTxForm('payment') },
                  { label: 'Tagihan', icon: Receipt, action: () => openTxForm('bill') },
                  { label: 'Rekening', icon: Building2, action: () => setView('banks') },
                  { label: 'Riwayat', icon: History, action: () => setView('history') },
                ].map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.label}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        act.action();
                      }}
                      className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-200 bg-white py-3 text-slate-800 hover:border-emerald-400 transition"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-[11px] font-bold">{act.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Info Links */}
              <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setView('gateways')}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold hover:bg-slate-50"
                >
                  <span>Status Metode Pembayaran (DANA, GoPay, OVO, QRIS, Bank)</span>
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] text-amber-800">Belum Terhubung</span>
                </button>
                <button
                  type="button"
                  onClick={() => setView('security')}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold hover:bg-slate-50"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-700" />
                    PIN Transaksi, Batas &amp; Verifikasi Identitas
                  </span>
                  <span className="text-[11px] text-slate-500">{wallet.hasPin ? 'PIN Aktif' : 'Belum Diatur'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setView('help')}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold hover:bg-slate-50"
                >
                  <span className="flex items-center gap-2">
                    <Headphones className="h-4 w-4 text-slate-600" />
                    Pusat Bantuan Transaksi
                  </span>
                </button>
                {onOpenLegacyCoinRain && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenLegacyCoinRain();
                    }}
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                  >
                    <span>Buka Menu Koin Emas Kreator (Fitur Lama)</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Latest Receipt */}
              {receipt && (
                <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      Bukti Transaksi Terakhir
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(
                          `Bukti GENVAR WORD\nID: ${receipt.id}\nJenis: ${receipt.title}\nNominal: ${formatRupiah(receipt.amount)}\nStatus: ${receipt.status}`
                        );
                        onToast('Bukti transaksi disalin.');
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800"
                    >
                      <Copy className="h-3.5 w-3.5" /> Salin
                    </button>
                  </div>
                  <p className="text-xs text-emerald-950 font-semibold">
                    {receipt.title} · {formatRupiah(receipt.amount)}
                  </p>
                  <p className="text-[11px] text-emerald-800">
                    Tujuan: {receipt.counterparty} · ID: {receipt.id}
                  </p>
                </div>
              )}

              {/* Recent Transactions */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs font-extrabold text-slate-600">Transaksi Terbaru</h3>
                  <button type="button" onClick={() => setView('history')} className="text-xs font-bold text-emerald-700">
                    Lihat semua
                  </button>
                </div>
                {wallet.transactions.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-slate-300 bg-white py-6 text-center text-xs text-slate-500">
                    Belum ada transaksi. Gunakan menu Top Up (Simulasi) untuk mencoba pencatatan dompet.
                  </p>
                ) : (
                  wallet.transactions.slice(0, 4).map((tx) => {
                    const isIn = tx.kind === 'topup' || tx.kind === 'transfer_in' || tx.kind === 'refund';
                    return (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => setReceipt(tx)}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-left"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isIn ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}>
                            {isIn ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-bold text-slate-900">{tx.title}</span>
                            <span className="block truncate text-[11px] text-slate-500">{tx.counterparty}</span>
                          </span>
                        </span>
                        <span className="text-right shrink-0">
                          <span className={`block font-mono text-xs font-extrabold tabular-nums ${isIn ? 'text-emerald-700' : 'text-slate-900'}`}>
                            {isIn ? '+' : '-'}{formatRupiah(tx.amount)}
                          </span>
                          <span className="text-[10px] font-semibold uppercase text-amber-700">{tx.status}</span>
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          )}

          {view === 'tx' && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="font-display text-base font-extrabold text-slate-950">{txLabelMap[txKind]}</h3>
              <p className="text-xs text-slate-500">
                Saldo tersedia saat ini: <strong>{formatRupiah(wallet.availableBalance)}</strong>
              </p>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">Nominal (Rupiah)</span>
                <input
                  type="number"
                  min={1000}
                  value={amount}
                  onChange={(e) => { setAmount(e.target.value); setConfirmStep(false); }}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm font-bold focus:border-emerald-600 focus:outline-none"
                />
              </label>

              {txKind !== 'topup' && (
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700">
                    {txKind === 'transfer_out' ? 'Username Penerima' : 'Tujuan / Nomor Tagihan'}
                  </span>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => { setRecipient(e.target.value); setConfirmStep(false); }}
                    placeholder={txKind === 'transfer_out' ? '@raka.dev' : 'Contoh: PLN / Pesanan GENVARMART'}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </label>
              )}

              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">Catatan (opsional)</span>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Keterangan singkat transaksi"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </label>

              {wallet.hasPin && txKind !== 'topup' && (
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700">PIN Transaksi (4–6 digit)</span>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm tracking-widest focus:border-emerald-600 focus:outline-none"
                  />
                </label>
              )}

              {confirmStep && (
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950">
                  <strong>Konfirmasi Transaksi:</strong> Anda akan mencatat{' '}
                  <strong>{txLabelMap[txKind]}</strong> sebesar{' '}
                  <strong>{formatRupiah(Number(amount.replace(/\D/g, '')))}</strong>
                  {recipient ? ` ke ${recipient}` : ''}. Lanjutkan?
                </div>
              )}

              {errorMsg && (
                <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
                  {errorMsg}
                </p>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSubmitTx()}
                className="w-full min-h-[44px] rounded-xl bg-emerald-700 text-sm font-extrabold text-white hover:bg-emerald-600 disabled:opacity-50"
              >
                {busy ? 'Memproses...' : confirmStep ? 'Konfirmasi & Catat Transaksi' : 'Lanjutkan'}
              </button>
            </div>
          )}

          {view === 'gateways' && (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-600 px-1">
                Semua metode pembayaran eksternal terdaftar rapi namun berstatus jujur <strong>Belum Terhubung</strong> sampai lisensi/API resmi diaktifkan.
              </p>
              {PAYMENT_GATEWAYS.map((g) => (
                <div key={g.id} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">{g.name}</p>
                    <p className="text-[11px] text-slate-500">{g.note}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-amber-100 px-2 py-1 text-[10px] font-extrabold text-amber-800">
                    Belum Terhubung
                  </span>
                </div>
              ))}
            </div>
          )}

          {view === 'banks' && (
            <div className="space-y-4">
              <form onSubmit={(e) => void handleSaveBank(e)} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900">Tambah Rekening / E-Wallet</h3>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold"
                >
                  {['BCA', 'BRI', 'BNI', 'Mandiri', 'BSI', 'DANA', 'GoPay', 'OVO', 'ShopeePay', 'LinkAja'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={bankAccName}
                  onChange={(e) => setBankAccName(e.target.value)}
                  placeholder="Nama pemilik rekening"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={bankAccNum}
                  onChange={(e) => setBankAccNum(e.target.value.replace(/\D/g, ''))}
                  placeholder="Nomor rekening / HP (disimpan tersamarkan)"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm"
                />
                {errorMsg && <p className="text-xs font-semibold text-rose-600">{errorMsg}</p>}
                <button disabled={busy} type="submit" className="w-full min-h-[42px] rounded-xl bg-emerald-700 text-xs font-extrabold text-white">
                  Simpan Rekening
                </button>
              </form>

              <div className="space-y-2">
                {wallet.savedBanks.length === 0 ? (
                  <p className="text-center text-xs text-slate-500 py-4">Belum ada rekening tersimpan.</p>
                ) : (
                  wallet.savedBanks.map((b) => (
                    <div key={b.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{b.bankName} · {b.maskedNumber}</p>
                        <p className="text-xs text-slate-500">{b.accountName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteBank(b.id)}
                        aria-label={`Hapus rekening ${b.bankName}`}
                        className="p-2 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {view === 'security' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                <h3 className="text-sm font-extrabold text-slate-900">Batas &amp; Verifikasi Identitas</h3>
                <p className="text-xs text-slate-600">
                  Batas harian saat ini: <strong>{formatRupiah(wallet.dailyLimit)}</strong>
                </p>
                <p className="text-xs text-slate-600">
                  Status verifikasi identitas (KYC): <strong className="text-amber-700">{wallet.kycStatus.replace(/_/g, ' ')}</strong>
                </p>
                <p className="text-[11px] text-slate-500">
                  PIN transaksi di-hash aman di server. GENVAR WORD tidak pernah menyimpan OTP, CVV, atau nomor penuh kartu debit/kredit.
                </p>
              </div>

              <form onSubmit={(e) => void handleSavePin(e)} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {wallet.hasPin ? 'Ubah PIN Transaksi' : 'Atur PIN Transaksi (4–6 Digit)'}
                </h3>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="PIN baru (4–6 angka)"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm tracking-widest"
                />
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Ulangi PIN baru"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm tracking-widest"
                />
                {errorMsg && <p className="text-xs font-semibold text-rose-600">{errorMsg}</p>}
                <button disabled={busy} type="submit" className="w-full min-h-[42px] rounded-xl bg-emerald-700 text-xs font-extrabold text-white">
                  Simpan PIN Aman
                </button>
              </form>
            </div>
          )}

          {view === 'history' && (
            <div className="space-y-2">
              {wallet.transactions.length === 0 ? (
                <p className="py-12 text-center text-xs text-slate-500">Riwayat transaksi masih kosong.</p>
              ) : (
                wallet.transactions.map((tx) => {
                  const isIn = tx.kind === 'topup' || tx.kind === 'transfer_in' || tx.kind === 'refund';
                  return (
                    <div key={tx.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">{tx.title}</span>
                        <span className={`font-mono text-xs font-extrabold ${isIn ? 'text-emerald-700' : 'text-slate-900'}`}>
                          {isIn ? '+' : '-'}{formatRupiah(tx.amount)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {tx.counterparty} · {tx.methodLabel} · {tx.status}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(tx.createdAt).toLocaleString('id-ID')} · ID: {tx.id}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {view === 'help' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 text-xs text-slate-700 leading-relaxed">
              <h3 className="text-sm font-extrabold text-slate-900">Pusat Bantuan Transaksi</h3>
              <p>• <strong>Mengapa DANA/GoPay/OVO/QRIS bertuliskan Belum Terhubung?</strong> Karena transaksi uang sungguhan membutuhkan integrasi payment gateway berizin resmi (BI/OJK). Kami tidak memalsukan status koneksi.</p>
              <p>• <strong>Apakah aman mencoba Top Up &amp; Transfer sekarang?</strong> Ya, seluruh pencatatan dilakukan di server dengan kunci pencegah transaksi ganda (idempotency) dan berlabel <em>simulasi</em>.</p>
              <p>• <strong>Data sensitif:</strong> PIN transaksi di-hash aman di server dan nomor rekening selalu disamarkan.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
