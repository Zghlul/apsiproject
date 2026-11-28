<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TransactionDetail extends Model
{
    protected $fillable = [
        'transaction_id', 'product_id', 'product_code_snapshot', 'product_name_snapshot',
        'unit_price_snapshot', 'qty', 'subtotal',
    ];

    protected $casts = [
        'unit_price_snapshot' => 'integer',
        'qty' => 'integer',
        'subtotal' => 'integer',
    ];

    public function transaction()
    {
        return $this->belongsTo(Transaction::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
