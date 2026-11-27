<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TransaksiController extends Controller
{
    /**
     * FR-02.1, FR-02.8: Tampilkan halaman buat transaksi & Daftar Belanja Sementara (D3).
     */
    public function index(): Response
    {
        return Inertia::render('TransaksiPage', [
            // 'products' => ..., // hanya produk aktif dari D1
            // 'draft' => ...,    // isi D3 Transaksi Sementara
        ]);
    }

    /**
     * FR-02.2, FR-02.5, FR-02.10: Tambah produk ke D3 dengan menyalin harga dari D1.
     */
    public function addItem(Request $request): RedirectResponse
    {
        // TODO: Implementasi penambahan item ke D3 dan hitung ulang subtotal/total.
        return back();
    }

    /**
     * FR-02.4, FR-02.7: Ubah jumlah item pada D3.
     */
    public function updateItem(Request $request, int $item): RedirectResponse
    {
        // TODO: Validasi jumlah > 0 dan perbarui D3.
        return back();
    }

    /**
     * Hapus satu item dari D3.
     */
    public function removeItem(int $item): RedirectResponse
    {
        // TODO: Hapus item dari D3.
        return back();
    }

    /**
     * FR-02.9, AB-04: Batalkan transaksi berjalan (kosongkan D3 tanpa menulis D2).
     */
    public function cancel(): RedirectResponse
    {
        // TODO: Kosongkan D3 Transaksi Sementara.
        return back();
    }

    /**
     * FR-03.1: Halaman pencatatan pembayaran tunai.
     */
    public function paymentPage(): Response
    {
        return Inertia::render('PembayaranPage', [
            // 'draft' => ...,
        ]);
    }

    /**
     * FR-03.2 - FR-03.8: Proses pembayaran tunai (D3 -> D2 secara atomik).
     */
    public function pay(Request $request): RedirectResponse
    {
        // TODO:
        // 1. Cek uang diterima >= total D3 (jika kurang, kembalikan pesan Pembayaran Gagal & pertahankan D3).
        // 2. Dalam DB::transaction: simpan Transaksi Final ke D2 + detailnya, lalu kosongkan D3.
        return back();
    }
}
