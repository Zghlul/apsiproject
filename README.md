# Warung Ucok Rambe — Sistem Kasir (Rilis 1)

Frontend React + Vite (`src/`) terhubung ke backend Laravel 12 (`backend/`) lewat REST API JSON.
Lima use case sesuai Tugas 3 Kelompok 9: UC-01 produk, UC-02 transaksi, UC-03 bayar tunai, UC-04 rekap, UC-05 riwayat.
Stok tersedia per produk diatur lewat Kelola Produk dan berkurang otomatis setelah pembayaran tunai selesai; transaksi dengan jumlah melebihi stok ditolak. Tidak ada fitur di luar itu: tanpa login, pembayaran digital, pemesanan online, pengadaan/stok dari pemasok, riwayat stok, atau akuntansi.

## Menjalankan

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate:fresh --seed
php artisan serve
```

Terminal kedua:

```bash
cp .env.example .env
npm install
npm run dev
```

Buka `http://localhost:3000`. API ada di `http://localhost:8000/api`.
SQLite dipakai native: `backend/database/database.sqlite` dibuat otomatis oleh composer setup.

## Uji

```bash
cd backend
php artisan test
```

`tests/Feature/KasirTest.php` menguji pembayaran kurang, pembayaran berhasil (D3 ke D2 atomik),
produk terjual dinonaktifkan, dan penolakan periode terbalik.

## Endpoint

| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/beranda` | Bootstrap: produk, D3, D2 |
| GET/POST | `/api/produk` | Daftar / tambah produk |
| PUT/DELETE | `/api/produk/{id}` | Ubah / hapus atau nonaktifkan produk |
| PATCH | `/api/produk/{id}/aktifkan` | Aktifkan kembali produk |
| GET | `/api/transaksi` | Produk aktif + D3 |
| POST/PATCH/DELETE | `/api/transaksi/item` | Tambah / ubah qty / hapus item D3 |
| DELETE | `/api/transaksi/batal` | Kosongkan D3 |
| POST | `/api/transaksi/bayar` | Bayar tunai, tulis D2, kosongkan D3 |
| GET | `/api/rekap?startDate=&endDate=` | Rekap barang keluar per produk |
| GET | `/api/riwayat?startDate=&endDate=` | Riwayat + total uang masuk |
| GET | `/api/riwayat/{id}` | Rincian satu transaksi |

Semua response memakai nama field yang sama dengan `src/types.ts` (`productId`, `unitPrice`, `amountPaid`, `change`, dll).

## Build & deploy (penting)

Frontend tidak disajikan oleh Vite di produksi. Laravel menyajikan `backend/public/index.html`
untuk semua rute non-API. Setiap kali mengubah `src/`, jalankan:

```bash
npm run build
cp -a dist/. backend/public/
```

Tanpa langkah kedua, pengunjung tetap melihat bundle lama meskipun sumber sudah berubah.

## Catatan ruang lingkup

Satu pengelola, satu daftar belanja aktif (D3), pembayaran tunai saja.
`APP_DEBUG=true` hanya untuk lokal; hosting harus `false`.

Pedoman tampilan ada di [design.md](design.md): buku jurnal meja kasir, kertas + garis,
satu aksi utama per layar, satu aksen cabai.
