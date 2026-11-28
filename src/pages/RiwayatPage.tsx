import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Banknote, Clock, Printer, X } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { Transaction } from '../types';
import { api, RiwayatSummary } from '../api';
import { formatDateTime, formatRp, toDateInputValue } from '../utils/format';

interface RiwayatPageProps {
  onViewReceipt: (tx: Transaction) => void;
}

type PresetPeriod = 'hari_ini' | '7_hari' | 'bulan_ini' | 'semua' | 'kustom';

const EMPTY_SUMMARY: RiwayatSummary = {
  count: 0,
  totalIncome: 0,
  totalCashReceived: 0,
  totalChange: 0,
};

export const RiwayatPage: React.FC<RiwayatPageProps> = ({ onViewReceipt }) => {
  const todayStr = toDateInputValue(new Date());
  const [preset, setPreset] = useState<PresetPeriod>('semua');
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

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

  // FR-05.5: Tolak periode tidak valid
  const isInvalidRange =
    preset !== 'semua' && Boolean(startDate && endDate && endDate < startDate);

  // FR-05.1 - FR-05.5: filter dan agregasi uang masuk dilakukan backend.
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<RiwayatSummary>(EMPTY_SUMMARY);

  useEffect(() => {
    if (isInvalidRange) {
      setTransactions([]);
      setSummary(EMPTY_SUMMARY);
      return;
    }
    const params = preset === 'semua' ? {} : { startDate, endDate };
    let active = true;
    api.riwayat(params)
      .then((result) => {
        if (!active) return;
        setTransactions(result.transactions);
        setSummary(result.summary);
      })
      .catch(() => {
        if (!active) return;
        setTransactions([]);
        setSummary(EMPTY_SUMMARY);
      });
    return () => { active = false; };
  }, [preset, startDate, endDate, isInvalidRange]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-arang tracking-tight">
          Riwayat Transaksi &amp; Uang Masuk
        </h1>
        <p className="text-sm text-abu">
          Pilih transaksi untuk melihat rincian lengkap (nomor, waktu, barang, total, uang diterima,
          kembalian).
        </p>
      </div>

      {/* Filter Periode (FR-05.1 & FR-05.5) */}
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
                htmlFor="riwayat-start-date"
                className="block text-xs font-bold text-abu mb-1"
              >
                Tanggal Awal
              </label>
              <input
                id="riwayat-start-date"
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
                htmlFor="riwayat-end-date"
                className="block text-xs font-bold text-abu mb-1"
              >
                Tanggal Akhir
              </label>
              <input
                id="riwayat-end-date"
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

      {/* Highlight Total Uang Masuk (Daun) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 bg-daun-soft/75 border border-daun/25 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-daun">
              <Banknote className="w-4 h-4" strokeWidth={2} />
              Total Uang Masuk Periode Ini
            </span>
            <p className="text-3xl sm:text-4xl font-extrabold text-daun tabular-nums">
              {formatRp(summary.totalIncome)}
            </p>
          </div>
          <div className="text-left sm:text-right text-xs sm:text-sm text-daun/90 space-y-0.5">
            <p className="font-semibold">Dari {summary.count} transaksi final (tunai)</p>
            <p className="tabular-nums">
              Uang diterima: {formatRp(summary.totalCashReceived)} · Kembalian:{' '}
              {formatRp(summary.totalChange)}
            </p>
          </div>
        </div>

        <div className="bg-kartu border border-kertas-border rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-center">
          <span className="text-xs font-bold uppercase tracking-wider text-abu">
            Jumlah Transaksi Final
          </span>
          <p className="mt-2 text-3xl font-extrabold text-arang tabular-nums">
            {summary.count}
          </p>
        </div>
      </div>

      {/* List Transaksi (FR-05.3, FR-05.4) */}
      {!isInvalidRange && transactions.length === 0 ? (
        <div className="bg-kartu border border-kertas-border rounded-2xl p-10 text-center space-y-2 shadow-xs">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-kertas-hangat text-abu-halus flex items-center justify-center">
            <Clock className="w-6 h-6" strokeWidth={2} />
          </div>
          <p className="text-base font-bold text-arang">Data tidak tersedia</p>
          <p className="text-sm text-abu">
            Tidak ada transaksi final pada periode terpilih.
          </p>
        </div>
      ) : (
        !isInvalidRange && (
          <div className="bg-kartu border border-kertas-border rounded-2xl divide-y divide-kertas-border shadow-xs overflow-hidden">
            {transactions.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => setSelectedTx(tx)}
                className="w-full p-4 sm:px-6 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-kertas/65 transition-colors cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-extrabold text-arang tabular-nums">{tx.code}</span>
                    <span className="text-xs text-abu">{formatDateTime(tx.createdAt)}</span>
                    <StatusBadge status="berhasil" />
                  </div>
                  <p className="text-sm text-abu truncate">
                    {tx.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="text-left sm:text-right">
                    <span className="text-xl font-extrabold text-arang tabular-nums block">
                      {formatRp(tx.total)}
                    </span>
                    <span className="text-xs text-daun font-semibold tabular-nums">
                      Tunai {formatRp(tx.amountPaid)} · Kembali {formatRp(tx.change)}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-abu-halus" />
                </div>
              </button>
            ))}
          </div>
        )
      )}

      {/* Modal Rincian Transaksi (FR-05.3) */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/50 backdrop-blur-[1px]"
          role="presentation"
          onClick={() => setSelectedTx(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-tx-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-kartu border border-kertas-border rounded-2xl p-6 shadow-xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 id="detail-tx-title" className="text-xl font-extrabold text-arang">
                    Rincian {selectedTx.code}
                  </h2>
                  <StatusBadge status="berhasil" />
                </div>
                <p className="text-xs text-abu mt-1">
                  {formatDateTime(selectedTx.createdAt)} · Pembayaran Tunai
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                aria-label="Tutup rincian"
                className="p-1.5 rounded-lg text-abu hover:bg-kertas-hangat cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-kertas border border-kertas-border p-4 space-y-3">
              {selectedTx.items.map((item) => (
                <div
                  key={`${item.productId}-${item.name}`}
                  className="flex items-baseline justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-arang block truncate">{item.name}</span>
                    <span className="text-xs text-abu tabular-nums">
                      {item.qty} × {formatRp(item.unitPrice)}
                    </span>
                  </div>
                  <span className="font-bold text-arang tabular-nums shrink-0">
                    {formatRp(item.subtotal)}
                  </span>
                </div>
              ))}

              <div className="border-t border-dashed border-kertas-border pt-3 space-y-1.5">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-arang">Total</span>
                  <span className="text-2xl font-extrabold text-arang tabular-nums">
                    {formatRp(selectedTx.total)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-abu">
                  <span>Uang diterima</span>
                  <span className="font-bold text-arang tabular-nums">
                    {formatRp(selectedTx.amountPaid)}
                  </span>
                </div>
                <div className="mt-2 rounded-xl bg-daun-soft text-daun px-3.5 py-2.5 flex justify-between items-baseline">
                  <span className="text-sm font-bold">Kembalian</span>
                  <span className="text-lg font-extrabold tabular-nums">
                    {formatRp(selectedTx.change)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="min-h-[44px] px-4 rounded-xl bg-kertas-hangat text-arang font-bold text-sm cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  const tx = selectedTx;
                  setSelectedTx(null);
                  onViewReceipt(tx);
                }}
                className="min-h-[44px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" strokeWidth={2} />
                Buka Struk Cetak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
