import React, { useMemo } from 'react';
import { AppView, CartItem, Product, Transaction } from '../types';
import { formatRp, formatTime, formatTodayLabel, isSameDay } from '../utils/format';

interface BerandaKasirProps {
  products: Product[];
  cart: CartItem[];
  transactions: Transaction[];
  onNavigate: (view: AppView) => void;
  onViewReceipt: (tx: Transaction) => void;
}

export const BerandaKasir: React.FC<BerandaKasirProps> = ({
  products,
  cart,
  transactions,
  onNavigate,
  onViewReceipt,
}) => {
  const todayStats = useMemo(() => {
    const now = new Date();
    const todayTx = transactions.filter((tx) => isSameDay(tx.createdAt, now));
    const revenue = todayTx.reduce((sum, tx) => sum + tx.total, 0);
    const itemsSold = todayTx.reduce(
      (sum, tx) => sum + tx.items.reduce((s, item) => s + item.qty, 0),
      0
    );
    const tunaiTotal = todayTx
      .filter((tx) => tx.paymentMethod === 'tunai')
      .reduce((sum, tx) => sum + tx.total, 0);
    const qrisTotal = todayTx
      .filter((tx) => tx.paymentMethod === 'qris')
      .reduce((sum, tx) => sum + tx.total, 0);

    return {
      todayTx,
      revenue,
      count: todayTx.length,
      itemsSold,
      tunaiTotal,
      qrisTotal,
    };
  }, [transactions]);

  const activeProductCount = useMemo(
    () => products.filter((p) => p.active).length,
    [products]
  );

  const lowStockCount = useMemo(
    () => products.filter((p) => p.active && p.stock <= 10).length,
    [products]
  );

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col max-w-[1040px] mx-auto">
      {/* Top Bar */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg md:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md sticky top-0 z-20">
        <div className="min-w-0">
          <h1 className="font-headline text-headline-md text-light-on-surface leading-tight truncate">
            Warung Ucok Rambe
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
            {formatTodayLabel()}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('transaksi')}
          className="min-h-[48px] px-5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center gap-2 hover:bg-light-primary-container active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            point_of_sale
          </span>
          {cartItemCount > 0 ? `Lanjut Kasir (${cartItemCount})` : 'Transaksi Baru'}
        </button>
      </header>

      <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-xl">
        {/* Ringkasan Penjualan Hari Ini */}
        <section aria-label="Ringkasan hari ini" className="flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Ringkasan Hari Ini
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('rekap')}
              className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
            >
              Lihat Rekap Lengkap
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Omzet Hari Ini
              </span>
              <span className="font-mono text-headline-md text-light-primary tabular-nums">
                {formatRp(todayStats.revenue)}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Tunai {formatRp(todayStats.tunaiTotal)}
              </span>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Total Transaksi
              </span>
              <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                {todayStats.count}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                QRIS {formatRp(todayStats.qrisTotal)}
              </span>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Barang Terjual
              </span>
              <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                {todayStats.itemsSold} unit
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Dari {todayStats.count} struk
              </span>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Produk Aktif
              </span>
              <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                {activeProductCount}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {lowStockCount > 0 ? `${lowStockCount} stok menipis` : 'Stok aman'}
              </span>
            </div>
          </div>
        </section>

        {/* Menu Utama Kasir */}
        <section aria-label="Menu utama" className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Menu Utama
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <button
              type="button"
              onClick={() => onNavigate('transaksi')}
              className="bg-light-primary text-light-on-primary rounded-lg p-gutter-lg text-left flex flex-col justify-between gap-gutter-md min-h-[140px] hover:bg-light-primary-container active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                  shopping_cart
                </span>
                {cartItemCount > 0 && (
                  <span className="px-3 py-0.5 rounded-full bg-light-on-primary text-light-primary font-mono text-mono-sm tabular-nums">
                    {cartItemCount} di keranjang
                  </span>
                )}
              </div>
              <div>
                <h3 className="font-headline text-headline-md">Transaksi Baru</h3>
                <p className="font-body text-body-sm text-light-on-primary-container mt-0.5">
                  Catat belanja pelanggan dan terima pembayaran tunai atau QRIS
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('produk')}
              className="bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface rounded-lg p-gutter-lg text-left flex flex-col justify-between gap-gutter-md min-h-[140px] hover:border-light-primary active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="material-symbols-outlined text-[28px] text-light-primary" aria-hidden="true">
                  inventory_2
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {products.length} produk
                </span>
              </div>
              <div>
                <h3 className="font-headline text-headline-md">Kelola Produk</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  Tambah barang baru, perbarui harga jual, dan atur stok warung
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('rekap')}
              className="bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface rounded-lg p-gutter-lg text-left flex flex-col justify-between gap-gutter-md min-h-[140px] hover:border-light-primary active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="material-symbols-outlined text-[28px] text-light-primary" aria-hidden="true">
                  receipt_long
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {transactions.length} riwayat
                </span>
              </div>
              <div>
                <h3 className="font-headline text-headline-md">Rekap Penjualan</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  Pantau daftar transaksi, metode bayar, dan unduh laporan CSV
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Transaksi Terakhir */}
        <section aria-label="Transaksi terakhir" className="flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Transaksi Terakhir
            </h2>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Ketuk transaksi untuk melihat struk
            </span>
          </div>

          {todayStats.todayTx.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl text-center">
              <p className="font-body text-body-md text-light-on-surface-variant">
                Belum ada transaksi tercatat hari ini.
              </p>
            </div>
          ) : (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg divide-y divide-light-outline-variant/60">
              {todayStats.todayTx.slice(0, 5).map((tx) => {
                const count = tx.items.reduce((s, i) => s + i.qty, 0);
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onViewReceipt(tx)}
                    className="w-full p-gutter-md md:px-gutter-lg text-left flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-mono-md text-light-on-surface">
                          {tx.code}
                        </span>
                        <span className="text-light-outline" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {formatTime(tx.createdAt)}
                        </span>
                        <span className="text-light-outline" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant uppercase">
                          {tx.paymentMethod}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate mt-0.5">
                        {count} barang ({tx.items.map((i) => `${i.name} ${i.qty}×`).join(', ')})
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
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
