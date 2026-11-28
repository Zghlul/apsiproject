import React, { useMemo } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { AppPage, DraftTransaction, Product, Transaction } from '../types';
import { formatRp, formatTime, isSameDay } from '../utils/format';

interface BerandaPageProps {
  products: Product[];
  draft: DraftTransaction;
  transactions: Transaction[];
  onNavigate: (page: AppPage) => void;
  onViewReceipt: (tx: Transaction) => void;
}

export const BerandaPage: React.FC<BerandaPageProps> = ({
  products,
  draft,
  transactions,
  onNavigate,
  onViewReceipt,
}) => {
  const todayStats = useMemo(() => {
    const now = new Date();
    const todayTx = transactions.filter((tx) => isSameDay(tx.createdAt, now));
    return {
      count: todayTx.length,
      revenue: todayTx.reduce((sum, tx) => sum + tx.total, 0),
      itemsSold: todayTx.reduce(
        (sum, tx) => sum + tx.items.reduce((s, item) => s + item.qty, 0),
        0
      ),
    };
  }, [transactions]);

  const activeProductsCount = useMemo(
    () => products.filter((p) => p.active).length,
    [products]
  );

  const draftSummary = useMemo(() => {
    const count = draft.items.reduce((sum, item) => sum + item.qty, 0);
    const total = draft.items.reduce(
      (sum, item) => sum + item.unitPrice * item.qty,
      0
    );
    return { count, total };
  }, [draft.items]);

  const MENU: Array<{
    id: AppPage;
    label: string;
    detail: string;
  }> = [
    {
      id: 'transaksi',
      label: 'Buka kasir',
      detail: 'Pilih produk, hitung total, terima tunai',
    },
    {
      id: 'produk',
      label: 'Kelola produk',
      detail: `${activeProductsCount} produk aktif di katalog`,
    },
    {
      id: 'rekap',
      label: 'Rekap penjualan',
      detail: 'Uang masuk dan barang keluar per hari',
    },
    {
      id: 'riwayat',
      label: 'Riwayat transaksi',
      detail: 'Cari nota dan cetak ulang struk',
    },
  ];

  return (
    <div className="space-y-7">
      <header className="rule-b pb-5">
        <h1 className="text-2xl font-semibold text-arang">Uang masuk hari ini</h1>
        <p className="figure mt-3">{formatRp(todayStats.revenue)}</p>
        <p className="meta meta-mono mt-3 flex flex-wrap gap-x-5 gap-y-1">
          <span>{todayStats.count} transaksi selesai</span>
          <span>{todayStats.itemsSold} barang keluar</span>
          <span>{activeProductsCount} produk aktif</span>
        </p>
      </header>

      {draftSummary.count > 0 && (
        <section
          aria-label="Transaksi sementara aktif"
          className="panel draft-mark px-4 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <StatusBadge status="belum_dibayar" />
            <span className="text-sm font-semibold text-arang">
              Daftar sementara · {draftSummary.count} item ·{' '}
              <span className="amount">{formatRp(draftSummary.total)}</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('transaksi')}
              className="btn btn-quiet press"
            >
              Ubah daftar
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pembayaran')}
              className="btn btn-solid press"
            >
              Bayar tunai
            </button>
          </div>
        </section>
      )}

      <section aria-labelledby="pintasan-kerja">
        <h2 id="pintasan-kerja" className="section-title mb-2">
          Pintasan kerja
        </h2>
        <div className="ledger">
          {MENU.map(({ id, label, detail }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className="ledger-row press"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-arang">
                  {label}
                </span>
                <span className="meta block truncate">{detail}</span>
              </span>
              <span className="text-xs font-semibold text-abu shrink-0">Buka</span>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="transaksi-terakhir">
        <div className="flex items-baseline justify-between gap-3 mb-2">
          <h2 id="transaksi-terakhir" className="section-title">
            Transaksi terakhir
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('riwayat')}
            className="link-action"
          >
            Semua riwayat
          </button>
        </div>

        {transactions.length === 0 ? (
          <p className="rule-dashed py-8 text-center meta">
            Belum ada transaksi final yang tercatat.
          </p>
        ) : (
          <div className="ledger">
            {transactions.slice(0, 5).map((tx) => {
              const unitCount = tx.items.reduce((s, item) => s + item.qty, 0);
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onViewReceipt(tx)}
                  className="ledger-row press"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="amount font-semibold text-arang">
                        {tx.code}
                      </span>
                      <span className="meta meta-mono">
                        {formatTime(tx.createdAt)}
                      </span>
                    </span>
                    <span className="meta block truncate">
                      {unitCount} barang ·{' '}
                      {tx.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
                    </span>
                  </span>
                  <span className="text-right shrink-0">
                    <span className="amount block text-base font-semibold text-arang">
                      {formatRp(tx.total)}
                    </span>
                    <span className="meta meta-mono block">
                      Kembali {formatRp(tx.change)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
