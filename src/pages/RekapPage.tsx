import React, { useEffect, useMemo, useState } from 'react';
import { api, RecapRow } from '../api';
import { formatRp, toDateInputValue } from '../utils/format';

type PresetPeriod = 'hari_ini' | '7_hari' | 'bulan_ini' | 'semua' | 'kustom';

const errorMessage = (error: unknown) =>
  error instanceof Error && error.message ? error.message : 'Gagal memuat data rekap.';

export const RekapPage: React.FC = () => {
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

  // FR-04.2 - FR-04.4: agregasi D2 dilakukan backend, frontend hanya menampilkan.
  const [recapRows, setRecapRows] = useState<RecapRow[]>([]);
  const [rekapError, setRekapError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (isInvalidRange) {
      setRecapRows([]);
      setRekapError(null);
      return;
    }
    const params = preset === 'semua' ? {} : { startDate, endDate };
    let active = true;
    setRekapError(null);
    api.rekap(params)
      .then((result) => {
        if (!active) return;
        setRecapRows(result.recap);
        setRekapError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setRecapRows([]);
        setRekapError(errorMessage(error));
      });
    return () => { active = false; };
  }, [preset, startDate, endDate, isInvalidRange, reloadKey]);

  const totalUnits = useMemo(
    () => recapRows.reduce((sum, r) => sum + r.qty, 0),
    [recapRows]
  );

  const totalRevenue = useMemo(
    () => recapRows.reduce((sum, r) => sum + r.revenue, 0),
    [recapRows]
  );

  // Tertinggi dihitung dari semua baris, bukan dari asumsi urutan backend.
  const maxQty = useMemo(
    () => Math.max(0, ...recapRows.map((r) => r.qty)),
    [recapRows]
  );

  const retry = () => setReloadKey((key) => key + 1);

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

  const periods = [
    { id: 'hari_ini' as const, label: 'Hari ini' },
    { id: '7_hari' as const, label: '7 hari' },
    { id: 'bulan_ini' as const, label: 'Bulan ini' },
    { id: 'semua' as const, label: 'Semua waktu' },
    { id: 'kustom' as const, label: 'Pilih tanggal' },
  ];

  return (
    <div className="space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 rule-b pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-arang">Rekap barang keluar</h1>
          <p className="meta mt-1">
            Dihitung dari transaksi final tunai; transaksi batal tidak ikut terhitung.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={recapRows.length === 0 || isInvalidRange}
          className="btn btn-outline press shrink-0"
        >
          Unduh CSV
        </button>
      </header>

      <section aria-label="Periode rekap" className="space-y-3 rule-b pb-4">
        <div className="tabbar" role="group" aria-label="Pilih periode rekap">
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
              <label htmlFor="rekap-start-date" className="block text-xs font-semibold text-abu mb-1">
                Tanggal awal
              </label>
              <input
                id="rekap-start-date"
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
              <label htmlFor="rekap-end-date" className="block text-xs font-semibold text-abu mb-1">
                Tanggal akhir
              </label>
              <input
                id="rekap-end-date"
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

      {rekapError && (
        <p role="alert" className="text-sm text-cabai">
          {rekapError}{' '}
          <button type="button" onClick={retry} className="link-action">
            Coba lagi
          </button>
        </p>
      )}

      <section aria-label="Ringkasan penjualan" className="rule-b pb-5">
        <strong className="figure block">{formatRp(totalRevenue)}</strong>
        <p className="text-xs text-abu mt-3 tabular-nums">
          {recapRows.length} produk · {totalUnits} unit keluar · tertinggi {maxQty} unit
        </p>
      </section>

      {!isInvalidRange && !rekapError && recapRows.length === 0 ? (
        <div className="rule-dashed py-10 text-center">
          <p className="font-semibold text-arang">Belum ada penjualan pada periode ini.</p>
          <p className="text-xs text-abu mt-1">Data hanya berisi transaksi final tunai.</p>
        </div>
      ) : (
        !isInvalidRange &&
        !rekapError && (
          <section aria-label="Rekap per produk">
            <h2 className="section-title mb-2">Per produk</h2>
            <div className="hidden sm:flex items-center justify-between pb-2 text-xs font-semibold text-abu">
              <span>Produk</span>
              <span>Terjual · Nilai</span>
            </div>
            <div className="ledger">
              {recapRows.map((row, idx) => (
                <div
                  className="ledger-row flex-wrap sm:flex-nowrap"
                  key={`${row.productCode}-${row.name}`}
                >
                  <span className="amount text-xs text-abu-halus w-6 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block font-semibold text-arang truncate">{row.name}</span>
                    <span className="text-xs text-abu-halus tabular-nums block truncate">
                      {row.productCode}
                    </span>
                  </div>
                  <div className="w-full sm:w-auto flex items-baseline justify-between sm:justify-end gap-5 pl-8 sm:pl-0">
                    <span className="text-xs text-abu shrink-0">
                      Terjual{' '}
                      <span className="amount text-sm font-semibold text-arang">
                        {row.qty} unit
                      </span>
                    </span>
                    <span className="amount text-sm sm:text-base font-semibold text-arang">
                      {formatRp(row.revenue)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )
      )}
    </div>
  );
};
