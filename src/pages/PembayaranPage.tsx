import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Check,
  Delete,
  X,
} from 'lucide-react';
import { PaymentSummaryCard } from '../components/PaymentSummaryCard';
import { StatusBadge } from '../components/StatusBadge';
import { DraftTransaction } from '../types';
import { formatNumberInput, formatRp } from '../utils/format';

interface PembayaranPageProps {
  draft: DraftTransaction;
  onBackToDraft: () => void;
  onCompletePayment: (amountReceived: number) => void;
}

const QUICK_NOMINALS = [10000, 20000, 50000, 100000, 200000];

export const PembayaranPage: React.FC<PembayaranPageProps> = ({
  draft,
  onBackToDraft,
  onCompletePayment,
}) => {
  const totalAmount = useMemo(
    () => draft.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
    [draft.items]
  );

  const [cashDigits, setCashDigits] = useState<string>(String(totalAmount || ''));
  const [failedMessage, setFailedMessage] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const amountReceived = Number(cashDigits || 0);
  const diff = amountReceived - totalAmount;
  const isSufficient = totalAmount > 0 && amountReceived >= totalAmount;

  const appendDigits = (val: string) => {
    setFailedMessage(null);
    setCashDigits((prev) => {
      const base = prev === '0' ? '' : prev;
      const next = base + val;
      if (next.length > 9) return prev;
      return next;
    });
  };

  const handleBackspace = () => {
    setFailedMessage(null);
    setCashDigits((prev) => (prev.length <= 1 ? '' : prev.slice(0, -1)));
  };

  const handleAttemptPay = () => {
    if (draft.items.length === 0 || totalAmount <= 0) return;

    if (!cashDigits || amountReceived <= 0) {
      setFailedMessage(
        `Pembayaran gagal: masukkan jumlah uang tunai yang diterima (minimal ${formatRp(totalAmount)}).`
      );
      return;
    }

    if (amountReceived < totalAmount) {
      const shortage = totalAmount - amountReceived;
      setFailedMessage(
        `Pembayaran gagal: uang kurang ${formatRp(shortage)}. Transaksi belum disimpan dan daftar belanja tetap dipertahankan.`
      );
      return;
    }

    setFailedMessage(null);
    setShowConfirmModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDraft}
            aria-label="Kembali ke daftar belanja"
            className="w-11 h-11 rounded-xl bg-kartu border border-kertas-border text-arang inline-flex items-center justify-center hover:bg-kertas-hangat transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={2} />
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-arang tracking-tight">
              Pembayaran Tunai
            </h1>
            <p className="text-sm text-abu">
              Masukkan uang yang diterima dari pelanggan dan konfirmasi penyelesaian transaksi.
            </p>
          </div>
        </div>
        <StatusBadge status={failedMessage ? 'gagal' : 'belum_dibayar'} size="md" />
      </div>

      {/* Explicit Payment Failed Banner (FR-03.3, IF-03) */}
      {failedMessage && (
        <div
          role="alert"
          className="bg-cabai-soft border-2 border-cabai rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-cabai shadow-xs"
        >
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-cabai text-white inline-flex items-center justify-center shrink-0">
              <X className="w-5 h-5" strokeWidth={2.5} />
            </span>
            <div>
              <p className="font-extrabold text-base">Pembayaran Gagal</p>
              <p className="text-sm font-medium mt-0.5">{failedMessage}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setCashDigits(String(totalAmount));
              setFailedMessage(null);
            }}
            className="min-h-[40px] px-4 rounded-xl bg-kartu border border-cabai text-cabai font-bold text-sm shrink-0 hover:bg-white transition-colors cursor-pointer"
          >
            Isi Uang Pas
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Kartu Ringkasan Pembayaran (exact style from UI Kit asset) */}
        <div className="lg:col-span-5">
          <PaymentSummaryCard
            items={draft.items}
            total={totalAmount}
            amountReceived={amountReceived}
            showPaymentStatus={true}
          />
        </div>

        {/* Right: Kolom Isian Uang Diterima + Quick Nominals + Keypad */}
        <section className="lg:col-span-7 bg-kartu border border-kertas-border rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div>
            <label
              htmlFor="uang-diterima-input"
              className="block text-sm font-bold text-arang mb-2"
            >
              Uang diterima (Rp)
            </label>
            <div className="relative">
              <input
                id="uang-diterima-input"
                type="text"
                inputMode="numeric"
                value={formatNumberInput(amountReceived)}
                onChange={(e) => {
                  setFailedMessage(null);
                  const digits = e.target.value.replace(/\D/g, '');
                  setCashDigits(digits.slice(0, 9));
                }}
                placeholder="0"
                className={`w-full min-h-[60px] px-4 pr-20 rounded-xl bg-kartu border-2 text-2xl sm:text-3xl font-extrabold text-arang tabular-nums focus:outline-none transition-colors ${
                  failedMessage || (cashDigits !== '' && !isSufficient)
                    ? 'border-cabai'
                    : 'border-kertas-border focus:border-cabai'
                }`}
              />
              {cashDigits && (
                <button
                  type="button"
                  onClick={() => {
                    setCashDigits('');
                    setFailedMessage(null);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg text-xs font-bold text-abu bg-kertas-hangat hover:text-arang cursor-pointer"
                >
                  Hapus
                </button>
              )}
            </div>
            {cashDigits !== '' && !isSufficient && (
              <p className="mt-2 text-xs font-semibold text-cabai">
                Nominal masih kurang {formatRp(Math.abs(diff))} dari total belanja.
              </p>
            )}
          </div>

          {/* Nominal Cepat */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-abu block">
              Nominal Cepat
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              <button
                type="button"
                onClick={() => {
                  setFailedMessage(null);
                  setCashDigits(String(totalAmount));
                }}
                className="min-h-[44px] px-2 rounded-xl bg-kunyit hover:bg-kunyit-dark text-arang font-bold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Uang Pas
              </button>
              {QUICK_NOMINALS.map((nom) => (
                <button
                  key={nom}
                  type="button"
                  onClick={() => {
                    setFailedMessage(null);
                    setCashDigits(String(nom));
                  }}
                  className="min-h-[44px] px-2 rounded-xl bg-kertas border border-kertas-border hover:border-cabai/50 text-arang font-bold text-xs sm:text-sm tabular-nums transition-colors cursor-pointer"
                >
                  {formatRp(nom)}
                </button>
              ))}
            </div>
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => appendDigits(digit)}
                className="min-h-[50px] rounded-xl bg-kertas border border-kertas-border hover:bg-kertas-hangat active:scale-[0.98] text-lg font-bold text-arang tabular-nums transition-all cursor-pointer"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Hapus satu digit"
              className="min-h-[50px] rounded-xl bg-kertas-hangat border border-kertas-border hover:bg-kertas-border/60 active:scale-[0.98] text-arang inline-flex items-center justify-center transition-all cursor-pointer"
            >
              <Delete className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onBackToDraft}
              className="min-h-[52px] px-4 rounded-xl bg-kartu border-2 border-cabai text-cabai font-bold text-base inline-flex items-center justify-center gap-2 hover:bg-cabai-soft/40 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={2.25} />
              Batal
            </button>
            <button
              type="button"
              onClick={handleAttemptPay}
              className="min-h-[52px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-base inline-flex items-center justify-center gap-2 shadow-xs active:scale-[0.99] transition-all cursor-pointer"
            >
              <Banknote className="w-5 h-5" strokeWidth={2} />
              Bayar Tunai
            </button>
          </div>
        </section>
      </div>

      {/* Modal Konfirmasi Penyelesaian Transaksi (FR-03.4, TC-12) */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/50 backdrop-blur-[1px]"
          role="presentation"
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-pay-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-kartu border border-kertas-border rounded-2xl p-6 shadow-xl space-y-5"
          >
            <div className="space-y-1">
              <h3 id="confirm-pay-title" className="text-xl font-extrabold text-arang">
                Konfirmasi Pembayaran Tunai
              </h3>
              <p className="text-sm text-abu">
                Pastikan uang tunai sudah diterima. Transaksi akan disimpan sebagai Transaksi Final.
              </p>
            </div>

            <div className="rounded-xl bg-kertas border border-kertas-border p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-abu">Total Belanja</span>
                <span className="font-bold text-arang tabular-nums">{formatRp(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-abu">Uang Diterima</span>
                <span className="font-bold text-arang tabular-nums">
                  {formatRp(amountReceived)}
                </span>
              </div>
              <div className="pt-2 border-t border-dashed border-kertas-border flex justify-between items-baseline">
                <span className="text-sm font-bold text-daun">Kembalian</span>
                <span className="text-2xl font-extrabold text-daun tabular-nums">
                  {formatRp(Math.max(0, diff))}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  onBackToDraft();
                }}
                className="min-h-[46px] px-4 rounded-xl bg-kartu border-2 border-cabai text-cabai font-bold text-sm hover:bg-cabai-soft/40 transition-colors cursor-pointer"
              >
                Batal &amp; Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  onCompletePayment(amountReceived);
                }}
                className="min-h-[46px] px-5 rounded-xl bg-daun hover:bg-daun-dark text-white font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" strokeWidth={2.5} />
                Konfirmasi &amp; Selesaikan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
