import React, { useEffect, useState } from 'react';
import { api, RiwayatSummary } from '../api';
import { Transaction } from '../types';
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

const errorMessage = (error: unknown) =>
  error instanceof Error && error.message ? error.message : 'Gagal memuat data riwayat.';

export const RiwayatPage: React.FC<RiwayatPageProps> = ({ onViewReceipt }) => {
  const todayStr = toDateInputValue(new Date());
  const [preset, setPreset] = useState<PresetPeriod>('semua');
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [receiptPending, setReceiptPending] = useState(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);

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
  const [riwayatError, setRiwayatError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (isInvalidRange) {
      setTransactions([]);
      setSummary(EMPTY_SUMMARY);
      setRiwayatError(null);
      return;
    }
    const params = preset === 'semua' ? {} : { startDate, endDate };
    let active = true;
    setRiwayatError(null);
    api.riwayat(params)
      .then((result) => {
        if (!active) return;
        setTransactions(result.transactions);
        setSummary(result.summary);
        setRiwayatError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setTransactions([]);
        setSummary(EMPTY_SUMMARY);
        setRiwayatError(errorMessage(error));
      });
    return () => { active = false; };
  }, [preset, startDate, endDate, isInvalidRange, reloadKey]);

  const retry = () => setReloadKey((key) => key + 1);

  const openDetail = (tx: Transaction) => {
    setReceiptError(null);
    setReceiptPending(false);
    setSelectedTx(tx);
  };

  // Struk diambil ulang dari backend agar tidak memakai objek lama dari daftar.
  const openReceipt = async (tx: Transaction) => {
    setReceiptPending(true);
    setReceiptError(null);
    let fresh: Transaction;
    try {
      fresh = await api.struk(tx.id);
    } catch (error) {
      setReceiptError(errorMessage(error));
      setReceiptPending(false);
      return;
    }
    setReceiptPending(false);
    setSelectedTx(null);
    onViewReceipt(fresh);
  };

  const periods = [
    { id: 'hari_ini' as const, label: 'Hari ini' },
    { id: '7_hari' as const, label: '7 hari' },
    { id: 'bulan_ini' as const, label: 'Bulan ini' },
    { id: 'semua' as const, label: 'Semua waktu' },
    { id: 'kustom' as const, label: 'Pilih tanggal' },
  ];

  return (
    <div className="space-y-5">
      <header className="rule-b pb-4">
        <h1 className="text-2xl font-semibold text-arang">Riwayat transaksi</h1>
        <p className="meta mt-1">
          Pilih transaksi untuk melihat rincian dan membuka struk cetak.
        </p>
      </header>

      <section aria-label="Periode riwayat" className="space-y-3 rule-b pb-4">
        <div className="tabbar" role="group" aria-label="Pilih periode riwayat">
          {periods.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPreset(item.id)}
              aria-pressed={preset === item.id}
              className={`tab ${preset === item.id ? 'is-active' : 'text-abu'}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {preset !== 'semua' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="riwayat-start-date" className="block text-xs font-semibold text-abu mb-1">
                Tanggal awal
              </label>
              <input
                id="riwayat-start-date"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setPreset('kustom');
                  setStartDate(e.target.value);
                }}
                className="field min-h-[42px] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="riwayat-end-date" className="block text-xs font-semibold text-abu mb-1">
                Tanggal akhir
              </label>
              <input
                id="riwayat-end-date"
                type="date"
                value={endDate}
                onChange={(e) => {
                  setPreset('kustom');
                  setEndDate(e.target.value);
                }}
                className="field min-h-[42px] px-3 text-sm"
              />
            </div>
          </div>
        )}

        {isInvalidRange && (
          <p role="alert" className="text-sm text-cabai">
            Periode tidak valid: tanggal akhir tidak boleh sebelum tanggal awal.
          </p>
        )}
      </section>

      {riwayatError && (
        <p role="alert" className="text-sm text-cabai">
          {riwayatError}{' '}
          <button type="button" onClick={retry} className="link-action">
            Coba lagi
          </button>
        </p>
      )}

      <section aria-label="Total uang masuk periode ini" className="rule-b pb-5">
        <strong className="figure block text-daun">{formatRp(summary.totalIncome)}</strong>
        <p className="text-xs text-abu mt-3 tabular-nums">
          {summary.count} transaksi final · diterima {formatRp(summary.totalCashReceived)} ·
          kembalian {formatRp(summary.totalChange)}
        </p>
      </section>

      {!isInvalidRange && !riwayatError && transactions.length === 0 ? (
        <div className="rule-dashed py-10 text-center">
          <p className="font-semibold text-arang">Belum ada transaksi pada periode ini.</p>
          <p className="text-xs text-abu mt-1">Hanya transaksi final tunai yang tercatat.</p>
        </div>
      ) : (
        !isInvalidRange &&
        !riwayatError && (
          <section aria-label="Daftar transaksi">
            <h2 className="section-title mb-2">Transaksi</h2>
            <div className="ledger">
              {transactions.map((tx) => {
                const itemCount = tx.items.reduce((sum, item) => sum + item.qty, 0);
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => openDetail(tx)}
                    className="ledger-row flex-wrap sm:flex-nowrap"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="amount font-semibold text-arang">{tx.code}</span>
                        <span className="text-xs text-abu tabular-nums">{formatDateTime(tx.createdAt)}</span>
                        <span className="status status-ok">Lunas</span>
                      </div>
                      <p className="text-xs text-abu truncate">
                        {itemCount} barang · {tx.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
                      </p>
                    </div>
                    <div className="w-full sm:w-auto flex items-baseline justify-between sm:justify-end gap-5 sm:pl-6">
                      <span className="amount text-base font-semibold text-arang">
                        {formatRp(tx.total)}
                      </span>
                      <span className="amount text-xs text-daun shrink-0">
                        Kembali {formatRp(tx.change)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )
      )}

      {/* Modal Rincian Transaksi (FR-05.3) */}
      {selectedTx && (
        <div
          className="sheet-backdrop"
          role="presentation"
          onClick={() => setSelectedTx(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-tx-title"
            onClick={(e) => e.stopPropagation()}
            className="sheet sheet-enter p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3 rule-b pb-3">
              <div>
                <h2 id="detail-tx-title" className="text-lg font-semibold text-arang">
                  Rincian {selectedTx.code}
                </h2>
                <p className="text-xs text-abu mt-1">
                  {formatDateTime(selectedTx.createdAt)} · Pembayaran tunai
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="link-action shrink-0"
              >
                Tutup
              </button>
            </div>

            <div className="ledger">
              {selectedTx.items.map((item) => (
                <div
                  className="ledger-row"
                  key={`${item.productId}-${item.name}`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="block font-semibold text-arang truncate">{item.name}</span>
                    <span className="text-xs text-abu tabular-nums">
                      {item.qty} × {formatRp(item.unitPrice)}
                    </span>
                  </div>
                  <span className="amount text-sm font-semibold shrink-0">
                    {formatRp(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="rule-dashed pt-4 space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold text-arang">Total</span>
                <span className="figure-sm">{formatRp(selectedTx.total)}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-xs text-abu">
                <span>Uang diterima</span>
                <span className="amount">{formatRp(selectedTx.amountPaid)}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-daun">
                <span className="text-sm font-semibold">Kembalian</span>
                <span className="figure-sm">{formatRp(selectedTx.change)}</span>
              </div>
            </div>

            {receiptError && (
              <p role="alert" className="text-sm text-cabai">
                {receiptError}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="btn btn-quiet"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={receiptPending}
                onClick={() => void openReceipt(selectedTx)}
                className="btn btn-solid press"
              >
                {receiptPending ? 'Memuat struk…' : 'Buka struk cetak'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
