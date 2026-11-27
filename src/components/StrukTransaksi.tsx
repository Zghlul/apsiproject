import React from 'react';
import { Transaction } from '../types';
import { formatDateTime, formatRp } from '../utils/format';

interface StrukTransaksiProps {
  transaction: Transaction;
  onNewTransaction: () => void;
  onNavigateBeranda: () => void;
}

export const StrukTransaksi: React.FC<StrukTransaksiProps> = ({
  transaction,
  onNewTransaction,
  onNavigateBeranda,
}) => {
  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col max-w-[1040px] mx-auto">
      <header className="no-print bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg md:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md sticky top-0 z-20">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface leading-tight">
            Transaksi Selesai
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Bukti pembayaran tercatat otomatis ke rekap penjualan
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateBeranda}
          className="min-h-[44px] px-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors whitespace-nowrap cursor-pointer"
        >
          Beranda
        </button>
      </header>

      <main className="flex-1 p-gutter-lg flex flex-col items-center justify-center gap-gutter-xl">
        {/* Success Banner */}
        <div className="no-print w-full max-w-[460px] rounded-lg bg-success-container border border-success/30 p-gutter-lg flex items-center gap-gutter-md text-on-success-container">
          <span className="w-12 h-12 rounded-full bg-success text-on-success inline-flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
              check
            </span>
          </span>
          <div>
            <p className="font-headline text-title-md">Pembayaran Berhasil</p>
            <p className="font-body text-body-sm">
              {transaction.paymentMethod === 'tunai'
                ? `Kembalian: ${formatRp(transaction.change)}`
                : 'Lunas via QRIS'}
            </p>
          </div>
        </div>

        {/* Receipt Card */}
        <article className="w-full max-w-[460px] bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-md">
          <div className="text-center border-b border-dashed border-light-outline-variant pb-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Warung Ucok Rambe
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              Struk Penjualan Resmi
            </p>
            <div className="mt-gutter-sm flex items-center justify-center gap-2 font-mono text-mono-sm text-light-on-surface-variant">
              <span>{transaction.code}</span>
              <span aria-hidden="true">·</span>
              <span>{formatDateTime(transaction.createdAt)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm border-b border-dashed border-light-outline-variant pb-gutter-md">
            {transaction.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-gutter-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-body text-body-md font-semibold text-light-on-surface">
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

          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                Total Belanja
              </span>
              <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                {formatRp(transaction.total)}
              </span>
            </div>
            <div className="flex items-baseline justify-between text-light-on-surface-variant">
              <span className="font-body text-body-sm">
                Bayar ({transaction.paymentMethod === 'tunai' ? 'Tunai' : 'QRIS'})
              </span>
              <span className="font-mono text-mono-sm tabular-nums">
                {formatRp(transaction.amountPaid)}
              </span>
            </div>
            <div className="flex items-baseline justify-between text-light-primary">
              <span className="font-label text-label-md">Kembalian</span>
              <span className="font-mono text-mono-md tabular-nums">
                {formatRp(transaction.change)}
              </span>
            </div>
          </div>

          <p className="text-center font-body text-body-sm text-light-on-surface-variant pt-gutter-sm border-t border-dashed border-light-outline-variant">
            Terima kasih telah berbelanja di Warung Ucok Rambe.
          </p>
        </article>

        {/* Actions */}
        <div className="no-print w-full max-w-[460px] grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[48px] px-4 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg inline-flex items-center justify-center gap-2 hover:bg-light-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              print
            </span>
            Cetak Struk
          </button>
          <button
            type="button"
            onClick={onNewTransaction}
            className="min-h-[48px] px-4 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2 hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add_shopping_cart
            </span>
            Transaksi Baru
          </button>
        </div>
      </main>
    </div>
  );
};
