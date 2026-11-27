import React, { useMemo, useState } from 'react';
import { CartItem, PaymentMethod } from '../types';
import { formatRp } from '../utils/format';

interface PembayaranTunaiProps {
  cart: CartItem[];
  onBack: () => void;
  onCompletePayment: (paymentMethod: PaymentMethod, amountPaid: number) => void;
}

const QUICK_AMOUNTS = [10000, 20000, 50000, 100000, 150000, 200000];

export const PembayaranTunai: React.FC<PembayaranTunaiProps> = ({
  cart,
  onBack,
  onCompletePayment,
}) => {
  const totalAmount = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('tunai');
  const [cashInput, setCashInput] = useState<string>(String(totalAmount));

  const amountPaid = paymentMethod === 'qris' ? totalAmount : Number(cashInput || 0);
  const change = amountPaid - totalAmount;
  const isSufficient = paymentMethod === 'qris' || (amountPaid >= totalAmount && totalAmount > 0);

  const appendDigit = (val: string) => {
    setCashInput((prev) => {
      const clean = prev === '0' ? '' : prev;
      const next = clean + val;
      if (next.length > 9) return prev;
      return next;
    });
  };

  const handleBackspace = () => {
    setCashInput((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
  };

  const handleSubmit = () => {
    if (!isSufficient) return;
    onCompletePayment(paymentMethod, amountPaid);
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col max-w-[1040px] mx-auto">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg md:px-gutter-xl py-gutter-md flex items-center gap-gutter-md sticky top-0 z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke transaksi"
          className="w-12 h-12 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface inline-flex items-center justify-center shrink-0 hover:bg-light-surface-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-headline text-headline-md text-light-on-surface leading-tight">
            Pembayaran
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Pilih metode bayar dan hitung kembalian secara otomatis
          </p>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-gutter-lg p-gutter-lg items-start">
        {/* Left: Ringkasan Belanja & Metode Bayar */}
        <section className="flex flex-col gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Ringkasan Belanja
              </h2>
              <span className="font-label text-label-sm px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container tabular-nums">
                {totalItems} item
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm max-h-[280px] overflow-y-auto">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-gutter-sm py-1.5 border-b border-light-outline-variant/40 last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-title text-body-md font-semibold text-light-on-surface truncate">
                      {item.name}
                    </p>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {item.qty} × {formatRp(item.price)}
                    </p>
                  </div>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                    {formatRp(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant flex items-baseline justify-between">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                Total Tagihan
              </span>
              <span className="font-mono text-display-lg-mobile text-light-primary tabular-nums">
                {formatRp(totalAmount)}
              </span>
            </div>
          </div>

          {/* Metode Pembayaran */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">
              Metode Pembayaran
            </h2>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setPaymentMethod('tunai')}
                className={`min-h-[52px] px-4 rounded-lg border font-label text-label-lg flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  paymentMethod === 'tunai'
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  payments
                </span>
                Tunai
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('qris')}
                className={`min-h-[52px] px-4 rounded-lg border font-label text-label-lg flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  paymentMethod === 'qris'
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  qr_code_2
                </span>
                QRIS
              </button>
            </div>
          </div>
        </section>

        {/* Right: Input Tunai & Kembalian / QRIS */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          {paymentMethod === 'tunai' ? (
            <>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="cash-input-field"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  Uang Diterima (Tunai)
                </label>
                <div className="relative flex items-center">
                  <span className="font-mono text-title-md text-light-outline absolute left-4 pointer-events-none">
                    Rp
                  </span>
                  <input
                    id="cash-input-field"
                    type="text"
                    inputMode="numeric"
                    value={Number(cashInput || 0).toLocaleString('id-ID')}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '');
                      setCashInput(digits || '0');
                    }}
                    className="w-full min-h-[56px] pl-12 pr-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-mono text-headline-lg text-light-on-surface text-right tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </div>

              {/* Nominal Cepat */}
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Pilih Nominal Cepat
                </span>
                <div className="grid grid-cols-3 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setCashInput(String(totalAmount))}
                    className="min-h-[44px] px-2 rounded-lg bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm hover:brightness-95 transition-all cursor-pointer whitespace-nowrap"
                  >
                    Uang Pas
                  </button>
                  {QUICK_AMOUNTS.slice(0, 5).map((nom) => (
                    <button
                      key={nom}
                      type="button"
                      onClick={() => setCashInput(String(nom))}
                      className="min-h-[44px] px-2 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-mono text-mono-sm tabular-nums hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {formatRp(nom)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Keypad Angka */}
              <div className="grid grid-cols-3 gap-gutter-sm">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0'].map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => appendDigit(key)}
                    className="min-h-[50px] rounded-lg bg-light-surface-container-low border border-light-outline-variant font-mono text-title-md text-light-on-surface hover:bg-light-surface-container active:scale-[0.98] transition-all cursor-pointer"
                  >
                    {key}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleBackspace}
                  aria-label="Hapus satu angka"
                  className="min-h-[50px] rounded-lg bg-light-surface-container border border-light-outline-variant text-light-on-surface inline-flex items-center justify-center hover:bg-light-surface-container-high active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    backspace
                  </span>
                </button>
              </div>

              {/* Hasil Kembalian */}
              <div
                className={`rounded-lg p-gutter-md border flex items-baseline justify-between ${
                  isSufficient
                    ? 'bg-success-container/50 border-success/30 text-on-success-container'
                    : 'bg-light-error-container/60 border-light-error/30 text-light-on-error-container'
                }`}
              >
                <span className="font-label text-label-lg">
                  {isSufficient ? 'Kembalian' : 'Uang Kurang'}
                </span>
                <span className="font-mono text-headline-lg tabular-nums">
                  {formatRp(Math.abs(change))}
                </span>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center text-center gap-gutter-md py-gutter-md">
              <div className="w-48 h-48 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col items-center justify-center gap-2 p-4">
                <span className="material-symbols-outlined text-[96px] text-light-primary" aria-hidden="true">
                  qr_code_2
                </span>
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  QRIS Warung Ucok Rambe
                </span>
              </div>
              <div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Tunjukkan QRIS kepada pembeli sebesar
                </p>
                <p className="font-mono text-display-lg-mobile text-light-primary tabular-nums mt-1">
                  {formatRp(totalAmount)}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!isSufficient}
            onClick={handleSubmit}
            className="w-full min-h-[52px] px-4 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-[0.99] transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            {paymentMethod === 'tunai'
              ? 'Selesaikan Pembayaran'
              : 'Konfirmasi Pembayaran QRIS'}
          </button>
        </section>
      </main>
    </div>
  );
};
