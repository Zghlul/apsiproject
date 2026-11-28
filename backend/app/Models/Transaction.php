<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** D2 — Transaksi Final, hanya dibuat setelah pembayaran tunai berhasil. */
class Transaction extends Model
{
    protected $fillable = [
        'transaction_number', 'transacted_at', 'total', 'amount_received', 'change_amount',
    ];

    protected $casts = [
        'transacted_at' => 'datetime',
        'total' => 'integer',
        'amount_received' => 'integer',
        'change_amount' => 'integer',
    ];

    public function details()
    {
        return $this->hasMany(TransactionDetail::class);
    }

    public static function nextNumber(): string
    {
        return 'TRX-'.str_pad((string) ((int) static::max('id') + 1), 3, '0', STR_PAD_LEFT);
    }

    /** Bentuk JSON sesuai interface Transaction di src/types.ts. */
    public function front(): array
    {
        return [
            'id' => (string) $this->id,
            'code' => $this->transaction_number,
            'createdAt' => $this->transacted_at?->toISOString(),
            'items' => $this->details()->orderBy('id')->get()->map(fn (TransactionDetail $item) => [
                'productId' => (string) $item->product_id,
                'productCode' => $item->product_code_snapshot,
                'name' => $item->product_name_snapshot,
                'unitPrice' => (int) $item->unit_price_snapshot,
                'qty' => (int) $item->qty,
                'subtotal' => (int) $item->subtotal,
            ])->all(),
            'total' => (int) $this->total,
            'paymentMethod' => 'tunai',
            'amountPaid' => (int) $this->amount_received,
            'change' => (int) $this->change_amount,
        ];
    }
}
