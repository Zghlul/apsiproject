import React, { useMemo, useState } from 'react';
import { Transaction } from '../types';
import { formatDateTime, formatRp, isSameDay } from '../utils/format';

interface RekapPenjualanProps {
  transactions: Transaction[];
  onViewReceipt: (tx: Transaction) => void;
  onBack: () => void;
}

export const RekapPenjualan: React.FC<RekapPenjualanProps> = ({
  transactions,
  onViewReceipt,
  onBack,
}) => {
  const [periodFilter, setPeriodFilter] = useState<'hari_ini' | 'semua'>('hari_ini');
  const [methodFilter, setMethodFilter] = useState<'semua' | 'tunai' | 'qris'>('semua');

  const filtered = useMemo(() => {
    const now = new Date();
    return transactions.filter((tx) => {
      if (periodFilter === 'hari_ini' && !isSameDay(tx.createdAt, now)) return false;
      if (methodFilter !== 'semua' && tx.paymentMethod !== methodFilter) return false;
      return true;
    });
  }, [transactions, periodFilter, methodFilter]);

  const summary = useMemo(() => {
    let total = 0;
    let tunai = 0;
    let qris = 0;
    let units = 0;

    filtered.forEach((tx) => {
      total += tx.total;
      if (tx.paymentMethod === 'tunai') tunai += tx.total;
      else qris += tx.total;
      tx.items.forEach((item) => {
        units += item.qty;
      });
    });

    return { total, tunai, qris, units, count: filtered.length };
  }, [filtered]);

  const topProducts = useMemo(() => {
    const counts = new Map<string, { name: string; qty: number; revenue: number }>();
    filtered.forEach((tx) => {
      tx.items.forEach((item) => {
        const existing = counts.get(item.id);
        if (existing) {
          existing.qty += item.qty;
          existing.revenue += item.price * item.qty;
        } else {
          counts.set(item.id, {
            name: item.name,
            qty: item.qty,
            revenue: item.price * item.qty,
          });
        }
      });
    });
    return Array.from(counts.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [filtered]);

  const handleDownloadCsv = () => {
    const header = ['Kode', 'Waktu', 'Metode', 'Total', 'Dibayar', 'Kembalian', 'Daftar Barang'];
    const rows = filtered.map((tx) => [
      tx.code,
      formatDateTime(tx.createdAt),
      tx.paymentMethod.toUpperCase(),
      String(tx.total),
      String(tx.amountPaid),
      String(tx.change),
      `"${tx.items.map((i) => `${i.name} (${i.qty}x)`).join('; ')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rekap-warung-ucok-rambe-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col max-w-[1040px] mx-auto">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg md:px-gutter-xl py-gutter-md flex items-center gap-gutter-md sticky top-0 z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke beranda"
          className="w-12 h-12 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface inline-flex items-center justify-center shrink-0 hover:bg-light-surface-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-headline text-headline-md text-light-on-surface leading-tight truncate">
            Rekap Penjualan
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
            Catatan uang masuk dan riwayat struk Warung Ucok Rambe
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={filtered.length === 0}
          className="min-h-[44px] px-4 rounded-lg bg-light-secondary-container text-light-on-secondary-container font-label text-label-md inline-flex items-center gap-1.5 hover:brightness-95 transition-all disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            download
          </span>
          Unduh CSV
        </button>
      </header>

      <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-xl">
        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPeriodFilter('hari_ini')}
              className={`min-h-[44px] px-4 rounded-lg font-label text-label-md transition-colors cursor-pointer ${
                periodFilter === 'hari_ini'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
              }`}
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={() => setPeriodFilter('semua')}
              className={`min-h-[44px] px-4 rounded-lg font-label text-label-md transition-colors cursor-pointer ${
                periodFilter === 'semua'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
              }`}
            >
              Semua Waktu
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {(['semua', 'tunai', 'qris'] as const).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setMethodFilter(method)}
                className={`min-h-[44px] px-3.5 rounded-lg font-label text-label-sm uppercase transition-colors cursor-pointer ${
                  methodFilter === method
                    ? 'bg-light-secondary-container text-light-on-secondary-container border border-light-secondary/30'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
                }`}
              >
                {method === 'semua' ? 'Semua Metode' : method}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Metrics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg">
            <p className="font-label text-label-sm text-light-on-surface-variant">Total Omzet</p>
            <p className="font-mono text-headline-md text-light-primary tabular-nums mt-1">
              {formatRp(summary.total)}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg">
            <p className="font-label text-label-sm text-light-on-surface-variant">Uang Tunai</p>
            <p className="font-mono text-headline-md text-light-on-surface tabular-nums mt-1">
              {formatRp(summary.tunai)}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg">
            <p className="font-label text-label-sm text-light-on-surface-variant">Uang QRIS</p>
            <p className="font-mono text-headline-md text-light-on-surface tabular-nums mt-1">
              {formatRp(summary.qris)}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg">
            <p className="font-label text-label-sm text-light-on-surface-variant">
              Struk &amp; Unit
            </p>
            <p className="font-mono text-headline-md text-light-on-surface tabular-nums mt-1">
              {summary.count} / {summary.units}
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
          {/* Daftar Transaksi */}
          <section className="lg:col-span-2 flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Daftar Transaksi
            </h2>

            {filtered.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl text-center">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Belum ada transaksi untuk filter ini.
                </p>
              </div>
            ) : (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg divide-y divide-light-outline-variant/60">
                {filtered.map((tx) => (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onViewReceipt(tx)}
                    className="w-full p-gutter-md md:px-gutter-lg text-left flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-mono-md text-light-on-surface">
                          {tx.code}
                        </span>
                        <span className="text-light-outline" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {formatDateTime(tx.createdAt)}
                        </span>
                        <span className="text-light-outline" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-label text-label-sm uppercase text-light-secondary">
                          {tx.paymentMethod}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate mt-0.5">
                        {tx.items.map((i) => `${i.name} (${i.qty}×)`).join(', ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-mono-md text-light-primary tabular-nums">
                        {formatRp(tx.total)}
                      </span>
                      <span
                        className="material-symbols-outlined text-[20px] text-light-outline"
                        aria-hidden="true"
                      >
                        chevron_right
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Produk Terlaris */}
          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Produk Terlaris
            </h2>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg divide-y divide-light-outline-variant/60">
              {topProducts.length === 0 ? (
                <p className="p-gutter-lg font-body text-body-sm text-light-on-surface-variant text-center">
                  Belum ada data penjualan.
                </p>
              ) : (
                topProducts.map((item, idx) => (
                  <div
                    key={item.name}
                    className="p-gutter-md flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-title text-body-md font-semibold text-light-on-surface truncate">
                        {idx + 1}. {item.name}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {item.qty} terjual
                      </p>
                    </div>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                      {formatRp(item.revenue)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
