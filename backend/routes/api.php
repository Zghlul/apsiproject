<?php

use App\Http\Controllers\BerandaController;
use App\Http\Controllers\ProdukController;
use App\Http\Controllers\RekapController;
use App\Http\Controllers\RiwayatController;
use App\Http\Controllers\TransaksiController;
use Illuminate\Support\Facades\Route;

Route::get('/beranda', [BerandaController::class, 'index']);

// UC-01 — Kelola data produk dan harga (D1)
Route::prefix('produk')->group(function () {
    Route::get('/', [ProdukController::class, 'index']);
    Route::post('/', [ProdukController::class, 'store']);
    Route::put('/{product}', [ProdukController::class, 'update']);
    Route::delete('/{product}', [ProdukController::class, 'destroy']);
    Route::patch('/{product}/aktifkan', [ProdukController::class, 'activate']);
});

// UC-02 + UC-03 — Transaksi sementara (D3) dan pembayaran tunai (D2)
Route::prefix('transaksi')->group(function () {
    Route::get('/', [TransaksiController::class, 'index']);
    Route::post('/item', [TransaksiController::class, 'addItem']);
    Route::patch('/item', [TransaksiController::class, 'updateItem']);
    Route::delete('/item', [TransaksiController::class, 'removeItem']);
    Route::delete('/batal', [TransaksiController::class, 'cancel']);
    Route::post('/bayar', [TransaksiController::class, 'pay']);
});

// UC-04 + UC-05 — Laporan hanya dari D2
Route::get('/rekap', [RekapController::class, 'index']);
Route::prefix('riwayat')->group(function () {
    Route::get('/', [RiwayatController::class, 'index']);
    Route::get('/{transaction}', [RiwayatController::class, 'show']);
});
