# Design System — Kasir Warung Ucok Rambe

## Contract
- Product: point-of-sale kasir warung (transaksi tunai cepat). Bukan marketplace, bukan SaaS dashboard.
- Jangan ubah API/backend, `.env`, `src/api.ts`, `src/types.ts`, `src/data/seed.ts`, `src/storage.ts`, atau cloudflared.
- Commit dan push ke origin diizinkan atas permintaan pemilik.

## Visual thesis
Satu ide: **buku jurnal meja kasir**. Kertas dan garis, bukan kartu dan bayangan. Satu aksi utama per layar. Angka besar tunggal sebagai fokus.

## Foundation
Warna (token di `src/index.css`):
- Kertas `#F5F0E4` — kanvas. Permukaan `#FFFCF5` — hanya untuk lapisan depan nyata (sheet, panel). Garis `#D9CFBD` — 1px hairline.
- Arang `#1C1A17` — teks. Abu `#655C50` — meta. Abu halus `#918572` — sekunder.
- Cabai `#A32F1B` — SATU-SATUNYA accent interaksi (tombol utama, tab aktif, nav aktif).
- Kunyit `#9A6B12` — penanda draf saja. Jangan dipakai sebagai CTA atau badge promosi.
- Daun `#2C6138` — konfirmasi uang masuk / kembalian saja, bukan status umum.

Tipografi: Plus Jakarta Sans; angka memakai mono + `font-variant-numeric: tabular-nums` (`.amount`, `.figure`, `.meta-mono`). Heading tracking `-0.02em`, berat 600–700. Tanpa eyebrow uppercase tracking.

Grid/spacing: container 1152px (`max-w-6xl`), ritme 8px. Radius 3–4px. Tanpa shadow (kecuali inset 2px penanda baris terpilih). Garis putus-putus untuk pemisah struk/total.

Motion (hanya dua): tekan tombol 1px translate (`.press`), sheet modal masuk 120ms (`.sheet-enter`). `prefers-reduced-motion: reduce` mematikan keduanya. Tanpa smooth scroll, scale-on-hover, marquee, atau entrance animation berulang.

## Komponen (semantic classes di `src/index.css`)
`.panel`, `.ledger`, `.ledger-row` (＋ `.is-selected`), `.thumb`, `.figure`, `.figure-sm`, `.amount`, `.field`, `.btn` + `.btn-solid` / `.btn-outline` / `.btn-quiet` / `.btn-leaf`, `.link-action`, `.tabbar` / `.tab` / `.tab.is-active` / `.tab-count`, `.stepper`, `.status` + `.status-draft` / `.status-ok` / `.status-bad`, `.draft-mark`, `.sheet-backdrop`, `.sheet`, `.section-title`, `.meta`, `.rule` / `.rule-b` / `.rule-dashed`.

## Layout
- Top bar: tanda warung + tanggal + status koneksi (teks, bukan badge berdenyut). Navigasi underline, bukan pill.
- Transaksi: katalog berupa **etalase** 4 produk per baris di layar lebar (2 di ponsel): foto produk besar persegi di atas, lalu nama tebal dan harga mono di bawah, tombol Tambah / stepper 44px. Operator adalah orang tua, jadi pengenalan visual cepat lebih penting daripada kepadatan ledger. Tepi 1px, tanpa shadow/badge. Sisa stok ditulis sebagai angka mono biasa, bukan badge; tombol Tambah berubah menjadi "Habis" dan stepper "+" mati saat stok habis. Keranjang tetap sticky kanan berupa satu panel berisi baris-baris.
- Beranda: satu angka uang masuk besar; pintasan dan transaksi terakhir berbentuk ledger berbaris.
- Pembayaran: input uang tunai besar + nominal cepat + keypad; satu tombol bayar; kembalian memakai hijau.
- Rekap/Riwayat: satu figure besar + tabel berbaris, bukan kartu metrik identik.
- Struk: lembar struk dengan garis putus-putus dan angka mono, siap cetak.

## Dilarang
Gradient, hero banner, 3–4 kartu metrik identik, pill badge generik, emoji, ikon Sparkles/ArrowRight, shadow tebal, radius-full dekoratif, eyebrow uppercase, icon tile, kartu bersarang, `!important`, `backdrop-blur`, `scale-on-hover`, status dot palsu, copy generik ("Selamat datang", "Temukan semua kebutuhan Anda"), "Terlaris" sebagai bukti statis.

## State & interaksi wajib
Pencarian, filter kategori, sort, qty inline + modal, detail produk, keranjang, pembayaran tunai + kembalian, struk cetak, kelola produk (tambah/edit/hapus/stok), rekap periode, riwayat + detail. Semua tetap berfungsi. Error API harus terlihat, bukan disamarkan sebagai data kosong.

## Stok (ruang lingkup minimal)
Satu angka `stock` per produk, diatur di form Kelola Produk (bilangan bulat >= 0), ditampilkan di etalase dan keranjang, dan dikurangi secara atomik saat pembayaran tunai berhasil. Jumlah belanja yang melebihi stok ditolak oleh backend dengan pesan yang menjelaskan sisa stok. Tidak ada modul pemasok, pengadaan, riwayat mutasi stok, atau laporan stok tambahan.
