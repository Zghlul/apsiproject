<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Detail Transaksi Final pada D2 (SRS 4.2)
 * Menyimpan salinan nama & harga satuan saat transaksi (AB-08).
 */
class TransactionDetail extends Model
{
    protected $fillable = [
        'transaction_id',
        'product_id',
        'product_name_snapshot',
        'unit_price_snapshot',
        'qty',
        'subtotal',
    ];
}
