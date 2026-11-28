<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** D3 — Transaksi Sementara (satu daftar belanja aktif). */
class DraftTransaction extends Model
{
    protected $fillable = ['total'];

    protected $casts = ['total' => 'integer'];

    public function items()
    {
        return $this->hasMany(DraftTransactionItem::class);
    }

    public static function current(): self
    {
        return static::firstOrCreate(['id' => 1], ['total' => 0]);
    }

    /** Hitung ulang total dari item, bukan dari nilai yang disimpan. */
    public function recalculateTotal(): int
    {
        $total = (int) $this->items()->sum('subtotal');
        $this->update(['total' => $total]);

        return $total;
    }

    /** Bentuk JSON sesuai interface DraftTransaction di src/types.ts. */
    public function front(): array
    {
        return [
            'items' => $this->items()->orderBy('id')->get()->map(fn (DraftTransactionItem $item) => [
                'productId' => (string) $item->product_id,
                'productCode' => $item->product_code,
                'name' => $item->name,
                'unitPrice' => (int) $item->unit_price,
                'image' => $item->image_url ?? '/images/products/minyak-goreng.jpg',
                'unit' => $item->unit ?? 'Satuan',
                'qty' => (int) $item->qty,
                'stock' => (int) ($item->product?->stock ?? 0),
            ])->all(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
