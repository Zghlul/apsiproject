<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * D3 — Transaksi Sementara (SRS 4.2)
 */
class DraftTransaction extends Model
{
    protected $fillable = [
        'total',
    ];
}
