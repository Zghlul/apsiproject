import React, { useMemo } from 'react';
import {
  ArrowRight,
  Banknote,
  BarChart2,
  Clock,
  Package,
  ShoppingCart,
} from 'lucide-react';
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
    const revenue = todayTx.reduce((sum, tx) => sum + tx.total, 0);
    const itemsSold = todayTx.reduce(
      (sum, tx) => sum + tx.items.reduce((s, item) => s + item.qty, 0),
      0
    );

    return {
      todayTx,
      revenue,
      count: todayTx.length,
      itemsSold,
    };
  }, [transactions]);

  const activeProductsCount = useMemo(
    () => products.filter((p) => p.active).length,
    [products]
  );

  const draftSummary = useMemo(() => {
    const count = draft.items.reduce((sum, item) => sum + item.qty, 0);
    const total = draft.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    return { count, total };
  }, [draft.items]);

  return (
    <div className="space-y-7">
      {/* Hero / Greeting Banner */}
      <section className="bg-kartu border border-kertas-border rounded-2xl p-5 sm:p-7 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-kertas-hangat text-abu text-xs font-semibold">
            <span>Sistem Informasi Penjualan · Rilis 1</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-arang tracking-tight">
            Selamat melayani, Pengelola Warung
          </h1>
          <p className="text-sm sm:text-base text-abu max-w-2xl">
            Hitung total belanja pelanggan secara otomatis, catat pembayaran tunai, dan pantau
            barang keluar maupun uang masuk dari satu tempat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('transaksi')}
            className="min-h-[48px] px-5 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm sm:text-base inline-flex items-center gap-2.5 shadow-xs active:scale-[0.99] transition-all cursor-pointer"
          >
            <ShoppingCart className="w-5 h-5" strokeWidth={2} />
            <span>{draftSummary.count > 0 ? 'Lanjutkan Transaksi' : 'Mulai Transaksi Baru'}</span>
          </button>
        </div>
      </section>

      {/* Active Draft Banner (D3 Transaksi Sementara - tahan interupsi IF-02) */}
      {draftSummary.count > 0 && (
        <section
          aria-label="Transaksi sementara aktif"
          className="bg-kartu border-2 border-kunyit rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status="belum_dibayar" />
              <span className="text-sm font-bold text-arang">
                Daftar Belanja Sementara ({draftSummary.count} item)
              </span>
            </div>
            <p className="text-sm text-abu">
              Total sementara{' '}
              <span className="font-extrabold text-arang tabular-nums">
                {formatRp(draftSummary.total)}
              </span>{' '}
              — belum masuk ke rekap atau uang masuk sebelum dibayar tunai.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('transaksi')}
              className="min-h-[44px] px-4 rounded-xl bg-kunyit hover:bg-kunyit-dark text-arang font-bold text-sm transition-colors cursor-pointer"
            >
              Ubah Daftar
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pembayaran')}
              className="min-h-[44px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Banknote className="w-4 h-4" strokeWidth={2} />
              Bayar Tunai
            </button>
          </div>
        </section>
      )}

      {/* Ringkasan Hari Ini (Hanya dari D2 Transaksi Final) */}
      <section aria-label="Ringkasan hari ini" className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-bold text-arang">Ringkasan Hari Ini</h2>
          <span className="text-xs font-medium text-abu">
            Sumber: Transaksi Final (Tunai)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between text-abu text-sm font-semibold">
              <span>Uang Masuk Hari Ini</span>
              <span className="w-8 h-8 rounded-lg bg-daun-soft text-daun inline-flex items-center justify-center">
                <Banknote className="w-4 h-4" strokeWidth={2} />
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-daun tabular-nums">
              {formatRp(todayStats.revenue)}
            </p>
            <p className="mt-1 text-xs text-abu">
              Dari {todayStats.count} transaksi final
            </p>
          </div>

          <div className="bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between text-abu text-sm font-semibold">
              <span>Transaksi Selesai</span>
              <span className="w-8 h-8 rounded-lg bg-cabai-soft text-cabai inline-flex items-center justify-center">
                <Clock className="w-4 h-4" strokeWidth={2} />
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-arang tabular-nums">
              {todayStats.count}
            </p>
            <p className="mt-1 text-xs text-abu">
              Total riwayat tersimpan: {transactions.length}
            </p>
          </div>

          <div className="bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between text-abu text-sm font-semibold">
              <span>Barang Keluar</span>
              <span className="w-8 h-8 rounded-lg bg-kunyit-soft text-kunyit-ink inline-flex items-center justify-center">
                <BarChart2 className="w-4 h-4" strokeWidth={2} />
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-arang tabular-nums">
              {todayStats.itemsSold} <span className="text-base font-semibold text-abu">unit</span>
            </p>
            <p className="mt-1 text-xs text-abu">Akumulasi item terjual hari ini</p>
          </div>

          <div className="bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between text-abu text-sm font-semibold">
              <span>Produk Aktif</span>
              <span className="w-8 h-8 rounded-lg bg-kertas-hangat text-arang inline-flex items-center justify-center">
                <Package className="w-4 h-4" strokeWidth={2} />
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-arang tabular-nums">
              {activeProductsCount}
            </p>
            <p className="mt-1 text-xs text-abu">
              Dari {products.length} total produk terdaftar
            </p>
          </div>
        </div>
      </section>

      {/* Menu Cepat */}
      <section aria-label="Menu utama" className="space-y-3">
        <h2 className="text-xl font-bold text-arang">Menu Utama</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('transaksi')}
            className="group bg-cabai hover:bg-cabai-dark text-white rounded-2xl p-5 text-left flex flex-col justify-between gap-4 min-h-[148px] shadow-xs transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <span className="w-10 h-10 rounded-xl bg-white/15 inline-flex items-center justify-center">
                <ShoppingCart className="w-5 h-5" strokeWidth={2} />
              </span>
              <ArrowRight className="w-4 h-4 opacity-75 group-hover:translate-x-0.5 transition-transform" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Transaksi Baru</h3>
              <p className="text-xs text-white/85 mt-1">
                Pilih produk, hitung total otomatis, dan terima bayar tunai
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('produk')}
            className="group bg-kartu hover:border-kunyit border border-kertas-border text-arang rounded-2xl p-5 text-left flex flex-col justify-between gap-4 min-h-[148px] shadow-xs transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <span className="w-10 h-10 rounded-xl bg-kunyit-soft text-kunyit-ink inline-flex items-center justify-center">
                <Package className="w-5 h-5" strokeWidth={2} />
              </span>
              <ArrowRight className="w-4 h-4 text-abu group-hover:translate-x-0.5 transition-transform" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Kelola Produk</h3>
              <p className="text-xs text-abu mt-1">
                Tambah produk baru, ubah harga jual, atau nonaktifkan produk
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('rekap')}
            className="group bg-kartu hover:border-cabai/40 border border-kertas-border text-arang rounded-2xl p-5 text-left flex flex-col justify-between gap-4 min-h-[148px] shadow-xs transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <span className="w-10 h-10 rounded-xl bg-cabai-soft text-cabai inline-flex items-center justify-center">
                <BarChart2 className="w-5 h-5" strokeWidth={2} />
              </span>
              <ArrowRight className="w-4 h-4 text-abu group-hover:translate-x-0.5 transition-transform" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Rekap Barang Keluar</h3>
              <p className="text-xs text-abu mt-1">
                Lihat jumlah produk terjual berdasarkan periode tanggal
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('riwayat')}
            className="group bg-kartu hover:border-daun/50 border border-kertas-border text-arang rounded-2xl p-5 text-left flex flex-col justify-between gap-4 min-h-[148px] shadow-xs transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <span className="w-10 h-10 rounded-xl bg-daun-soft text-daun inline-flex items-center justify-center">
                <Clock className="w-5 h-5" strokeWidth={2} />
              </span>
              <ArrowRight className="w-4 h-4 text-abu group-hover:translate-x-0.5 transition-transform" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Riwayat & Uang Masuk</h3>
              <p className="text-xs text-abu mt-1">
                Pantau total uang masuk dan rincian tiap transaksi final
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Transaksi Final Terakhir */}
      <section aria-label="Transaksi terakhir" className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-arang">Transaksi Final Terakhir</h2>
          <button
            type="button"
            onClick={() => onNavigate('riwayat')}
            className="text-sm font-semibold text-cabai hover:underline cursor-pointer"
          >
            Lihat semua riwayat
          </button>
        </div>

        {transactions.length === 0 ? (
          <div className="bg-kartu border border-kertas-border rounded-2xl p-8 text-center text-abu">
            Belum ada transaksi final yang tercatat.
          </div>
        ) : (
          <div className="bg-kartu border border-kertas-border rounded-2xl divide-y divide-kertas-border shadow-xs overflow-hidden">
            {transactions.slice(0, 5).map((tx) => {
              const unitCount = tx.items.reduce((s, item) => s + item.qty, 0);
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onViewReceipt(tx)}
                  className="w-full px-5 py-4 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-kertas/70 transition-colors cursor-pointer"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-bold text-arang tabular-nums">{tx.code}</span>
                      <span className="text-xs text-abu">{formatTime(tx.createdAt)}</span>
                      <StatusBadge status="berhasil" />
                    </div>
                    <p className="text-sm text-abu truncate">
                      {unitCount} barang ({tx.items.map((i) => `${i.name} × ${i.qty}`).join(', ')})
                    </p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-left sm:text-right">
                      <div className="text-lg font-extrabold text-arang tabular-nums">
                        {formatRp(tx.total)}
                      </div>
                      <div className="text-xs text-daun font-semibold tabular-nums">
                        Kembalian {formatRp(tx.change)}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-abu-halus" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
