<?php

use App\Http\Controllers\BerandaController;
use App\Http\Controllers\ProdukController;
use App\Http\Controllers\RekapController;
use App\Http\Controllers\RiwayatController;
use App\Http\Controllers\TransaksiController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes — Warung Ucok Rambe (Laravel + Inertia Skeleton)
|--------------------------------------------------------------------------
| Status: Kerangka rute saja, belum ada implementasi backend.
*/

Route::get('/', [BerandaController::class, 'index'])->name('beranda');

// FR-01 — Kelola Data Produk dan Harga (D1 Produk)
Route::prefix('produk')->name('produk.')->group(function () {
    Route::get('/', [ProdukController::class, 'index'])->name('index');
    Route::post('/', [ProdukController::class, 'store'])->name('store');
    Route::put('/{product}', [ProdukController::class, 'update'])->name('update');
    Route::delete('/{product}', [ProdukController::class, 'destroy'])->name('destroy');
    Route::patch('/{product}/aktifkan', [ProdukController::class, 'activate'])->name('activate');
});

// FR-02 & FR-03 — Transaksi Sementara (D3) & Pembayaran Tunai (D2)
Route::prefix('transaksi')->name('transaksi.')->group(function () {
    Route::get('/', [TransaksiController::class, 'index'])->name('index');
    Route::post('/item', [TransaksiController::class, 'addItem'])->name('item.add');
    Route::patch('/item/{item}', [TransaksiController::class, 'updateItem'])->name('item.update');
    Route::delete('/item/{item}', [TransaksiController::class, 'removeItem'])->name('item.remove');
    Route::delete('/batal', [TransaksiController::class, 'cancel'])->name('cancel');

    Route::get('/pembayaran', [TransaksiController::class, 'paymentPage'])->name('pembayaran');
    Route::post('/bayar', [TransaksiController::class, 'pay'])->name('bayar');
});

// FR-04 — Rekap Barang Keluar per Produk (hanya baca D2)
Route::get('/rekap', [RekapController::class, 'index'])->name('rekap.index');

// FR-05 — Riwayat Transaksi & Uang Masuk (hanya baca D2)
Route::prefix('riwayat')->name('riwayat.')->group(function () {
    Route::get('/', [RiwayatController::class, 'index'])->name('index');
    Route::get('/{transaction}', [RiwayatController::class, 'show'])->name('show');
});
