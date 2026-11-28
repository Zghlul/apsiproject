import React from 'react';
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
    <div className="max-w-xl mx-auto space-y-5">
      <header className="no-print flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 rule-b pb-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-xl font-semibold text-arang">Pembayaran berhasil</h1>
          <StatusBadge status="berhasil" />
        </div>
        <p className="meta meta-mono">Tersimpan ke riwayat &amp; rekap.</p>
      </header>

      <article className="panel print-sheet p-5 sm:p-7 space-y-5">
        <div className="text-center pb-4 rule-dashed">
          <div className="flex justify-center">
            <WarungLogo variant="cabai" size="sm" />
          </div>
          <p className="meta mt-2">Bukti transaksi penjualan tunai</p>
          <p className="meta meta-mono mt-1">
            {transaction.code} · {formatDateTime(transaction.createdAt)}
          </p>
        </div>

        <div className="ledger">
          {transaction.items.map((item) => (
            <div
              key={`${item.productId}-${item.name}`}
              className="ledger-row"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-arang truncate">
                  {item.name}
                </span>
                <span className="meta meta-mono block">
                  {item.qty} × {formatRp(item.unitPrice)}
                </span>
              </span>
              <span className="amount font-semibold text-arang shrink-0">
                {formatRp(item.subtotal)}
              </span>
            </div>
          ))}
        </div>

        <div className="rule-dashed pt-4 space-y-2">
          <div className="flex items-baseline justify-between gap-4">
            <span className="section-title">Total belanja</span>
            <span className="figure">{formatRp(transaction.total)}</span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="meta">Uang diterima · tunai</span>
            <span className="amount font-semibold text-arang">
              {formatRp(transaction.amountPaid)}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="meta font-semibold text-arang">Kembalian</span>
            <span className="amount font-semibold text-arang">
              {formatRp(transaction.change)}
            </span>
          </div>
        </div>

        <p className="meta text-center rule-dashed pt-4">
          Terima kasih telah berbelanja di Warung Ucok Rambe.
        </p>
      </article>

      <div className="no-print flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          onClick={onBackToHistory}
          className="btn btn-quiet press flex-1"
        >
          Ke riwayat
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn btn-quiet press flex-1"
        >
          Cetak struk
        </button>
        <button
          type="button"
          onClick={onNewTransaction}
          className="btn btn-solid press flex-1"
        >
          Transaksi baru
        </button>
      </div>
    </div>
  );
};
