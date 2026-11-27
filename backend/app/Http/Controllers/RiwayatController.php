<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RiwayatController extends Controller
{
    /**
     * FR-05.1, FR-05.2, FR-05.4, FR-05.5: Riwayat transaksi final & total uang masuk (D2).
     */
    public function index(Request $request): Response
    {
        // TODO: Validasi rentang tanggal dan ambil Transaksi Final dari D2.
        return Inertia::render('RiwayatPage', [
            // 'transactions' => ...,
            // 'totalIncome' => ...,
        ]);
    }

    /**
     * FR-05.3: Rincian / struk satu transaksi final.
     */
    public function show(int $transaction): Response
    {
        return Inertia::render('StrukPage', [
            // 'transaction' => ...,
        ]);
    }
}
