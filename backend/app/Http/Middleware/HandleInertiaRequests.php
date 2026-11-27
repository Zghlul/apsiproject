<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * Root template yang dimuat pada kunjungan pertama.
     */
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Data bersama (shared props) untuk seluruh halaman Inertia.
     * TODO: Isi saat implementasi backend (mis. ringkasan jumlah item D3 aktif).
     */
    public function share(Request $request): array
    {
        return array_merge(parent::share($request), [
            // 'draftItemCount' => ...,
        ]);
    }
}
