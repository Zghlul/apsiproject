<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProdukController extends Controller
{
    /**
     * FR-01.1: Tampilkan daftar produk (D1 Produk).
     */
    public function index(): Response
    {
        return Inertia::render('ProdukPage', [
            // 'products' => ...,
        ]);
    }

    /**
     * FR-01.2, FR-01.5, FR-01.7: Tambah produk baru ke D1.
     */
    public function store(Request $request): RedirectResponse
    {
        // TODO: Validasi nama tidak kosong, unik terhadap produk aktif, harga > 0.
        return back();
    }

    /**
     * FR-01.3, FR-01.8: Ubah nama/harga produk di D1 (tidak mengubah transaksi lama di D2).
     */
    public function update(Request $request, int $product): RedirectResponse
    {
        // TODO: Validasi dan perbarui data produk D1.
        return back();
    }

    /**
     * FR-01.4, AB-07: Hapus produk, atau nonaktifkan jika pernah terjual di D2.
     */
    public function destroy(int $product): RedirectResponse
    {
        // TODO: Cek apakah produk pernah terjual di transaction_details; jika ya nonaktifkan.
        return back();
    }

    /**
     * Aktifkan kembali produk nonaktif.
     */
    public function activate(int $product): RedirectResponse
    {
        // TODO: Ubah status produk menjadi aktif.
        return back();
    }
}
