<?php

use Illuminate\Support\Facades\Route;

Route::get('/{any?}', function () {
    // Frontend React hasil build (npm run build) disalin ke public/.
    // Semua rute non-API dilayani index.html; data tetap lewat /api.
    return response()->file(public_path('index.html'));
})->where('any', '^(?!api$|api/).*$');
