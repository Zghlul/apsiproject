<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DraftTransactionItem extends Model
{
    protected $fillable = [
        'draft_transaction_id', 'product_id', 'product_code', 'name',
        'unit_price', 'qty', 'subtotal', 'image_url', 'unit',
    ];

    protected $casts = [
        'unit_price' => 'integer',
        'qty' => 'integer',
        'subtotal' => 'integer',
    ];

    public function draftTransaction()
    {
        return $this->belongsTo(DraftTransaction::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
