<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** D1 — Data Produk dan Harga. */
class Product extends Model
{
    protected $fillable = [
        'code', 'name', 'price', 'stock', 'category', 'unit', 'image_url', 'is_popular', 'is_active',
    ];

    protected $casts = [
        'price' => 'integer',
        'stock' => 'integer',
        'is_popular' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function draftItems()
    {
        return $this->hasMany(DraftTransactionItem::class);
    }

    public function transactionDetails()
    {
        return $this->hasMany(TransactionDetail::class);
    }

    /** Bentuk JSON sesuai interface Product di src/types.ts. */
    public function front(): array
    {
        return [
            'id' => (string) $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'price' => (int) $this->price,
            'stock' => (int) $this->stock,
            'category' => $this->category,
            'unit' => $this->unit,
            'image' => $this->image_url ?? '/images/products/minyak-goreng.jpg',
            'isPopular' => (bool) $this->is_popular,
            'active' => (bool) $this->is_active,
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
