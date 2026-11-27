<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * D1 — Data Produk dan Harga (SRS 4.2)
 */
class Product extends Model
{
    protected $fillable = [
        'code',
        'name',
        'price',
        'is_active',
    ];
}
