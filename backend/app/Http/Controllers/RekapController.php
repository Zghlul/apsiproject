<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RekapController extends Controller
{
    /**
     * FR-04.1 - FR-04.5: Rekap barang keluar per produk (dibaca hanya dari D2).
     */
    public function index(Request $request): Response
    {
        // TODO: Validasi tanggal akhir >= tanggal awal dan agregasi jumlah terjual dari D2.
        return Inertia::render('RekapPage', [
            // 'recap' => ...,
            // 'filters' => ...,
        ]);
    }
}
