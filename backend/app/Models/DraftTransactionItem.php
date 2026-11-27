<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Item Daftar Belanja Sementara pada D3 (SRS 4.2)
 */
class DraftTransactionItem extends Model
{
    protected $fillable = [
        'draft_transaction_id',
        'product_id',
        'unit_price',
        'qty',
        'subtotal',
    ];
}
