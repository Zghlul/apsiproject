import React, { useMemo, useState } from 'react';
import { PaymentSummaryCard } from '../components/PaymentSummaryCard';
import { DraftTransaction } from '../types';
import { formatNumberInput, formatRp } from '../utils/format';

interface PembayaranPageProps {
  draft: DraftTransaction;
  onBackToDraft: () => void;
  onCompletePayment: (amountReceived: number) => void;
}

const QUICK_NOMINALS = [10000, 20000, 50000, 100000, 200000];
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0'];

export const PembayaranPage: React.FC<PembayaranPageProps> = ({
  draft,
  onBackToDraft,
  onCompletePayment,
}) => {
  const totalAmount = useMemo(
    () => draft.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
    [draft.items]
  );
  const itemCount = useMemo(
    () => draft.items.reduce((sum, item) => sum + item.qty, 0),
    [draft.items]
  );

  // Raw digits stay in state; the formatted value is only shown while blurred
  // so the caret never jumps on every keystroke.
  const [cashDigits, setCashDigits] = useState<string>('');
  const [cashFocused, setCashFocused] = useState(false);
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

  const setExactCash = () => {
    setFailedMessage(null);
    setCashDigits(String(totalAmount));
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3 rule-b pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-arang">Pembayaran Tunai</h1>
          <p className="meta meta-mono mt-1">
            {itemCount} item · total {formatRp(totalAmount)}
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToDraft}
          className="btn btn-quiet press"
        >
          Kembali
        </button>
      </header>

      {failedMessage && (
        <div
          role="alert"
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between py-3 pl-3 pr-1 rule rule-b border-l-2 border-cabai text-cabai"
        >
          <div>
            <p className="font-bold">Pembayaran gagal</p>
            <p className="meta text-cabai">{failedMessage}</p>
          </div>
          <button
            type="button"
            onClick={setExactCash}
            className="btn btn-quiet press shrink-0"
          >
            Isi Uang Pas
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <PaymentSummaryCard
            items={draft.items}
            total={totalAmount}
            amountReceived={amountReceived}
            showPaymentStatus={true}
          />
        </div>

        <section aria-label="Input uang tunai" className="lg:col-span-7 space-y-5">
          <div>
            <label
              htmlFor="uang-diterima-input"
              className="block text-sm font-semibold text-arang mb-2"
            >
              Uang diterima (Rp)
            </label>
            <div className="relative">
              <input
                id="uang-diterima-input"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={cashFocused ? cashDigits : formatNumberInput(amountReceived)}
                onChange={(e) => {
                  setFailedMessage(null);
                  setCashDigits(e.target.value.replace(/\D/g, '').slice(0, 9));
                }}
                onFocus={() => setCashFocused(true)}
                onBlur={() => setCashFocused(false)}
                placeholder="0"
                aria-describedby="cash-hint"
                className={`field min-h-[64px] px-4 pr-24 text-3xl amount font-semibold ${
                  cashDigits !== '' && !isSufficient ? 'border-cabai' : ''
                }`}
              />
              {cashDigits !== '' && (
                <button
                  type="button"
                  onClick={() => {
                    setCashDigits('');
                    setFailedMessage(null);
                  }}
                  className="link-action absolute right-3 top-1/2 -translate-y-1/2 text-xs"
                >
                  Hapus
                </button>
              )}
            </div>
            <p
              id="cash-hint"
              className={`meta mt-2 ${
                cashDigits === '' ? '' : isSufficient ? 'text-daun' : 'text-cabai'
              }`}
            >
              {cashDigits === ''
                ? null
                : isSufficient
                  ? `Uang cukup · kembalian ${formatRp(diff)}`
                  : `Kurang ${formatRp(Math.abs(diff))} dari total belanja.`}
            </p>
          </div>

          <div>
            <span id="nominal-cepat" className="meta block mb-2">
              Nominal cepat
            </span>
            <div className="grid grid-cols-3 gap-2" aria-labelledby="nominal-cepat">
              <button
                type="button"
                onClick={setExactCash}
                className="btn btn-quiet press text-xs sm:text-sm"
              >
                Uang pas
              </button>
              {QUICK_NOMINALS.map((nom) => (
                <button
                  key={nom}
                  type="button"
                  onClick={() => {
                    setFailedMessage(null);
                    setCashDigits(String(nom));
                  }}
                  className="btn btn-quiet press amount text-xs sm:text-sm"
                >
                  {formatRp(nom)}
                </button>
              ))}
            </div>
          </div>

          <div role="group" aria-label="Keypad angka" className="grid grid-cols-3 gap-2">
            {KEYS.map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => appendDigits(digit)}
                aria-label={digit === '000' ? 'Tambah tiga nol' : `Angka ${digit}`}
                className="btn btn-quiet press amount text-lg"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Hapus satu digit"
              className="btn btn-quiet press text-xs sm:text-sm"
            >
              Hapus
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={onBackToDraft}
              className="btn btn-quiet press sm:min-w-[120px]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleAttemptPay}
              className="btn btn-solid btn-lg press flex-1"
            >
              Bayar Tunai
            </button>
          </div>
        </section>
      </div>

      {showConfirmModal && (
        <div
          className="sheet-backdrop"
          role="presentation"
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-pay-title"
            onClick={(e) => e.stopPropagation()}
            className="sheet sheet-enter p-5 sm:p-6 space-y-5"
          >
            <div>
              <h3 id="confirm-pay-title" className="text-xl font-semibold text-arang">
                Konfirmasi pembayaran tunai
              </h3>
              <p className="meta mt-1">
                Pastikan uang tunai sudah diterima. Transaksi akan disimpan sebagai transaksi final.
              </p>
            </div>

            <div className="ledger">
              <div className="ledger-row">
                <span className="meta flex-1">Total belanja</span>
                <span className="amount font-semibold text-arang">
                  {formatRp(totalAmount)}
                </span>
              </div>
              <div className="ledger-row">
                <span className="meta flex-1">Uang diterima</span>
                <span className="amount font-semibold text-arang">
                  {formatRp(amountReceived)}
                </span>
              </div>
              <div className="ledger-row">
                <span className="font-bold text-daun">Kembalian</span>
                <span className="figure-sm text-daun">{formatRp(Math.max(0, diff))}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  onBackToDraft();
                }}
                className="btn btn-quiet press"
              >
                Batal &amp; kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  onCompletePayment(amountReceived);
                }}
                className="btn btn-leaf btn-lg press"
              >
                Konfirmasi &amp; selesaikan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
