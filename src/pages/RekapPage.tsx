import React, { useMemo, useState } from 'react';
import { AlertCircle, BarChart2, Download } from 'lucide-react';
import { Transaction } from '../types';
import {
  formatRp,
  isWithinDateRange,
  toDateInputValue,
} from '../utils/format';

interface RekapPageProps {
  transactions: Transaction[];
}

type PresetPeriod = 'hari_ini' | '7_hari' | 'bulan_ini' | 'semua' | 'kustom';

export const RekapPage: React.FC<RekapPageProps> = ({ transactions }) => {
  const todayStr = toDateInputValue(new Date());
  const [preset, setPreset] = useState<PresetPeriod>('semua');
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);

  const selectPreset = (next: PresetPeriod) => {
    setPreset(next);
    const now = new Date();
    const end = toDateInputValue(now);

    if (next === 'hari_ini') {
      setStartDate(end);
      setEndDate(end);
    } else if (next === '7_hari') {
      const d = new Date(now);
      d.setDate(d.getDate() - 6);
      setStartDate(toDateInputValue(d));
      setEndDate(end);
    } else if (next === 'bulan_ini') {
      const d = new Date(now.getFullYear(), now.getMonth(), 1);
      setStartDate(toDateInputValue(d));
      setEndDate(end);
    }
  };

  // FR-04.5: Tolak periode tidak valid (tanggal akhir sebelum tanggal awal)
  const isInvalidRange =
    preset !== 'semua' && Boolean(startDate && endDate && endDate < startDate);

  // FR-04.2 & FR-04.3: Hanya membaca dari D2 (Transaksi Final)
  const filteredTransactions = useMemo(() => {
    if (isInvalidRange) return [];
    if (preset === 'semua') return transactions;
    return transactions.filter((tx) =>
      isWithinDateRange(tx.createdAt, startDate, endDate)
    );
  }, [transactions, preset, startDate, endDate, isInvalidRange]);

  const recapRows = useMemo(() => {
    const map = new Map<
      string,
      { productCode: string; name: string; qty: number; revenue: number }
    >();

    filteredTransactions.forEach((tx) => {
      tx.items.forEach((item) => {
        const key = `${item.productId}::${item.name}`;
        const existing = map.get(key);
        if (existing) {
          existing.qty += item.qty;
          existing.revenue += item.subtotal;
        } else {
          map.set(key, {
            productCode: item.productCode,
            name: item.name,
            qty: item.qty,
            revenue: item.subtotal,
          });
        }
      });
    });

    return Array.from(map.values()).sort((a, b) => b.qty - a.qty);
  }, [filteredTransactions]);

  const totalUnits = useMemo(
    () => recapRows.reduce((sum, r) => sum + r.qty, 0),
    [recapRows]
  );

  const totalRevenue = useMemo(
    () => recapRows.reduce((sum, r) => sum + r.revenue, 0),
    [recapRows]
  );

  const maxQty = recapRows[0]?.qty || 1;

  const handleDownloadCsv = () => {
    const header = ['Kode Produk', 'Nama Produk', 'Jumlah Terjual (Unit)', 'Total Nilai (Rp)'];
    const rows = recapRows.map((r) => [
      r.productCode,
      `"${r.name}"`,
      String(r.qty),
      String(r.revenue),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rekap-barang-keluar-${toDateInputValue(new Date())}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-arang tracking-tight">
            Rekap Barang Keluar per Produk
          </h1>
          <p className="text-sm text-abu">
            Dihitung hanya dari Transaksi Final (D2). Transaksi yang dibatalkan atau gagal bayar
            tidak ikut terhitung.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={recapRows.length === 0 || isInvalidRange}
          className="min-h-[46px] px-4 rounded-xl bg-kartu border border-kertas-border hover:border-arang/40 text-arang font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-40 disabled:pointer-events-none shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" strokeWidth={2} />
          Unduh CSV
        </button>
      </div>

      {/* Filter Periode (FR-04.1 & FR-04.5) */}
      <section className="bg-kartu border border-kertas-border rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'hari_ini', label: 'Hari Ini' },
              { id: '7_hari', label: '7 Hari Terakhir' },
              { id: 'bulan_ini', label: 'Bulan Ini' },
              { id: 'semua', label: 'Semua Waktu' },
              { id: 'kustom', label: 'Pilih Tanggal' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPreset(item.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                preset === item.id
                  ? 'bg-cabai text-white'
                  : 'bg-kertas border border-kertas-border text-abu hover:text-arang'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {preset !== 'semua' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label
                htmlFor="rekap-start-date"
                className="block text-xs font-bold text-abu mb-1"
              >
                Tanggal Awal
              </label>
              <input
                id="rekap-start-date"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setPreset('kustom');
                  setStartDate(e.target.value);
                }}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-kertas border border-kertas-border text-sm font-semibold text-arang focus:outline-none focus:border-cabai"
              />
            </div>
            <div>
              <label
                htmlFor="rekap-end-date"
                className="block text-xs font-bold text-abu mb-1"
              >
                Tanggal Akhir
              </label>
              <input
                id="rekap-end-date"
                type="date"
                value={endDate}
                onChange={(e) => {
                  setPreset('kustom');
                  setEndDate(e.target.value);
                }}
                className={`w-full min-h-[44px] px-3.5 rounded-xl bg-kertas border text-sm font-semibold text-arang focus:outline-none ${
                  isInvalidRange
                    ? 'border-cabai'
                    : 'border-kertas-border focus:border-cabai'
                }`}
              />
            </div>
          </div>
        )}

        {isInvalidRange && (
          <div
            role="alert"
            className="rounded-xl bg-cabai-soft text-cabai px-4 py-3 text-sm font-semibold flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Periode tidak valid: tanggal akhir tidak boleh sebelum tanggal awal. Silakan perbaiki
              tanggal.
            </span>
          </div>
        )}
      </section>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-abu">
            Total Barang Keluar
          </span>
          <p className="mt-2 text-3xl font-extrabold text-arang tabular-nums">
            {totalUnits} <span className="text-base font-semibold text-abu">unit</span>
          </p>
        </div>
        <div className="bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-abu">
            Jenis Produk Terjual
          </span>
          <p className="mt-2 text-3xl font-extrabold text-arang tabular-nums">
            {recapRows.length} <span className="text-base font-semibold text-abu">produk</span>
          </p>
        </div>
        <div className="bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-abu">
            Nilai Barang Terjual
          </span>
          <p className="mt-2 text-3xl font-extrabold text-daun tabular-nums">
            {formatRp(totalRevenue)}
          </p>
        </div>
      </div>

      {/* Table / List Rekap (FR-04.4 empty state) */}
      {!isInvalidRange && recapRows.length === 0 ? (
        <div className="bg-kartu border border-kertas-border rounded-2xl p-10 text-center space-y-2 shadow-xs">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-kertas-hangat text-abu-halus flex items-center justify-center">
            <BarChart2 className="w-6 h-6" strokeWidth={2} />
          </div>
          <p className="text-base font-bold text-arang">Data tidak tersedia</p>
          <p className="text-sm text-abu">
            Belum ada transaksi final pada periode yang dipilih.
          </p>
        </div>
      ) : (
        !isInvalidRange && (
          <div className="bg-kartu border border-kertas-border rounded-2xl divide-y divide-kertas-border shadow-xs overflow-hidden">
            {recapRows.map((row, idx) => {
              const barPct = Math.max(8, Math.round((row.qty / maxQty) * 100));
              return (
                <div key={`${row.productCode}-${row.name}`} className="p-4 sm:px-6 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-kertas-hangat text-arang text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-abu-halus block">
                          {row.productCode}
                        </span>
                        <h3 className="font-bold text-arang text-base truncate">{row.name}</h3>
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between sm:justify-end gap-6 shrink-0 pl-10 sm:pl-0">
                      <div className="text-left sm:text-right">
                        <span className="text-xs text-abu block">Terjual</span>
                        <span className="text-lg font-extrabold text-cabai tabular-nums">
                          {row.qty} unit
                        </span>
                      </div>
                      <div className="text-right min-w-[120px]">
                        <span className="text-xs text-abu block">Nilai Penjualan</span>
                        <span className="text-base font-extrabold text-arang tabular-nums">
                          {formatRp(row.revenue)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pl-10">
                    <div className="h-2 rounded-full bg-kertas-hangat overflow-hidden">
                      <div
                        className="h-full rounded-full bg-kunyit transition-all"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
};
