<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * D2 — Transaksi Final (SRS 4.2)
 * Hanya dibuat setelah pembayaran tunai berhasil & dikonfirmasi.
 */
class Transaction extends Model
{
    protected $fillable = [
        'transaction_number',
        'transacted_at',
        'total',
        'amount_received',
        'change_amount',
    ];
}
