<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class BerandaController extends Controller
{
    /**
     * Tampilkan halaman Beranda pengelola warung.
     * TODO: Ambil ringkasan hari ini dari D2 dan status D3 aktif.
     */
    public function index(): Response
    {
        return Inertia::render('BerandaPage', [
            // 'todaySummary' => ...,
            // 'recentTransactions' => ...,
        ]);
    }
}
