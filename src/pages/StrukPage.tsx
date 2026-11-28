import React from 'react';
import { Check, Printer, ShoppingCart } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { WarungLogo } from '../components/WarungLogo';
import { Transaction } from '../types';
import { formatDateTime, formatRp } from '../utils/format';

interface StrukPageProps {
  transaction: Transaction;
  onNewTransaction: () => void;
  onBackToHistory: () => void;
}

export const StrukPage: React.FC<StrukPageProps> = ({
  transaction,
  onNewTransaction,
  onBackToHistory,
}) => {
  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Banner Pembayaran Berhasil (FR-03.8, IF-03) */}
      <div className="no-print bg-daun-soft border border-daun/25 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-daun shadow-xs">
        <div className="flex items-center gap-3.5">
          <span className="w-12 h-12 rounded-2xl bg-daun text-white inline-flex items-center justify-center shrink-0">
            <Check className="w-6 h-6" strokeWidth={2.5} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-extrabold text-daun">Pembayaran Berhasil</h1>
              <StatusBadge status="berhasil" />
            </div>
            <p className="text-sm font-medium mt-0.5">
              Nomor <span className="font-bold">{transaction.code}</span> tersimpan ke riwayat
              &amp; rekap.
            </p>
          </div>
        </div>
        <div className="sm:text-right shrink-0">
          <span className="text-xs font-semibold uppercase tracking-wider block">
            Kembalian
          </span>
          <span className="text-2xl font-extrabold tabular-nums">
            {formatRp(transaction.change)}
          </span>
        </div>
      </div>

      {/* Kartu Struk Resmi */}
      <article className="print-only-card bg-kartu border border-kertas-border rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
        <div className="text-center space-y-2 pb-4 border-b border-dashed border-kertas-border">
          <div className="flex justify-center">
            <WarungLogo variant="cabai" size="sm" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-abu">
            Bukti Transaksi Penjualan Tunai
          </p>
          <div className="text-sm font-bold text-arang tabular-nums">
            {transaction.code} <span className="text-abu-halus mx-1">·</span>{' '}
            <span className="font-medium text-abu">{formatDateTime(transaction.createdAt)}</span>
          </div>
        </div>

        <div className="space-y-3 pb-4 border-b border-dashed border-kertas-border">
          {transaction.items.map((item) => (
            <div
              key={`${item.productId}-${item.name}`}
              className="flex items-start justify-between gap-4 text-sm sm:text-base"
            >
              <div className="min-w-0">
                <p className="font-bold text-arang">{item.name}</p>
                <p className="text-xs text-abu tabular-nums">
                  {item.qty} × {formatRp(item.unitPrice)}
                </p>
              </div>
              <span className="font-bold text-arang tabular-nums shrink-0">
                {formatRp(item.subtotal)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-base font-bold text-arang">Total Belanja</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-arang tabular-nums">
              {formatRp(transaction.total)}
            </span>
          </div>
          <div className="flex items-baseline justify-between text-sm text-abu">
            <span>Uang diterima (Tunai)</span>
            <span className="font-bold text-arang tabular-nums">
              {formatRp(transaction.amountPaid)}
            </span>
          </div>
          <div className="mt-2 rounded-xl bg-daun-soft text-daun px-4 py-3 flex items-baseline justify-between">
            <span className="text-sm font-bold">Kembalian</span>
            <span className="text-xl font-extrabold tabular-nums">
              {formatRp(transaction.change)}
            </span>
          </div>
        </div>

        <p className="text-center text-xs text-abu pt-4 border-t border-dashed border-kertas-border">
          Terima kasih telah berbelanja di Warung Ucok Rambe.
        </p>
      </article>

      {/* Actions */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={onBackToHistory}
          className="min-h-[48px] px-4 rounded-xl bg-kartu border border-kertas-border text-arang font-bold text-sm hover:bg-kertas-hangat transition-colors cursor-pointer"
        >
          Ke Riwayat
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[48px] px-4 rounded-xl bg-kartu border-2 border-cabai text-cabai font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-cabai-soft/40 transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4" strokeWidth={2} />
          Cetak Struk
        </button>
        <button
          type="button"
          onClick={onNewTransaction}
          className="min-h-[48px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" strokeWidth={2} />
          Transaksi Baru
        </button>
      </div>
    </div>
  );
};
