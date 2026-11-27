# Kerangka Backend Laravel + Inertia (Belum Diisi / Skeleton)

Direktori ini berisi **dokumen dan kerangka struktur Laravel + Inertia.js (React)** untuk **Sistem Informasi Penjualan Warung Ucok Rambe** sesuai BRD, PRD, dan SRS (Rilis 1).

> **Status saat ini:** Hanya kerangka struktur (*skeleton* / *stub*) tanpa implementasi logika backend maupun koneksi database. Seluruh tampilan frontend aktif berjalan di root proyek (`src/`) menggunakan Vite + React.

## Pemetaan Struktur ke Dokumen SRS

| Komponen Laravel | Fungsi | Referensi SRS / DFD |
|---|---|---|
| `routes/web.php` | Definisi rute Inertia halaman & aksi | UC-01 s.d. UC-05 |
| `ProdukController.php` & `Product.php` | Kelola data produk & harga | FR-01 / Proses 1.0 / **D1 Produk** |
| `TransaksiController.php` & `DraftTransaction*.php` | Transaksi berjalan & pembayaran tunai | FR-02, FR-03 / Proses 2.0 & 3.0 / **D3 Transaksi Sementara** |
| `Transaction.php` & `TransactionDetail.php` | Penyimpanan transaksi final | FR-03.5 / **D2 Transaksi** |
| `RekapController.php` | Rekap barang keluar per produk | FR-04 / Proses 4.0 (hanya baca D2) |
| `RiwayatController.php` | Riwayat transaksi & uang masuk | FR-05 / Proses 5.0 (hanya baca D2) |
| `database/migrations/` | Rancangan tabel D1, D3, dan D2 | Bagian 4 SRS |
| `resources/views/app.blade.php` & `resources/js/app.tsx` | Titik masuk Inertia.js + React | Frontend `src/pages/*` |
