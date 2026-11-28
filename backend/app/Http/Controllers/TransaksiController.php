<?php

namespace App\Http\Controllers;

use App\Models\DraftTransaction;
use App\Models\DraftTransactionItem;
use App\Models\Product;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/** UC-02 + UC-03 — Daftar belanja sementara (D3) dan pembayaran tunai (D2). */
class TransaksiController extends Controller
{
    public function index()
    {
        return response()->json([
            'products' => Product::where('is_active', true)->orderBy('id')->get()
                ->map(fn (Product $p) => $p->front()),
            'draft' => DraftTransaction::current()->front(),
        ]);
    }

    public function addItem(Request $request)
    {
        $data = $request->validate([
            'productId' => ['required', 'exists:products,id'],
            'qty' => ['required', 'integer', 'min:1'],
        ]);

        $product = Product::findOrFail($data['productId']);
        if (! $product->is_active) {
            throw ValidationException::withMessages(['productId' => 'Produk tidak tersedia.']);
        }

        $draft = DraftTransaction::current();
        $currentQty = (int) ($draft->items()->where('product_id', $product->id)->first()?->qty ?? 0);
        if ($currentQty + (int) $data['qty'] > (int) $product->stock) {
            throw ValidationException::withMessages([
                'qty' => 'Stok '.$product->name.' hanya tersisa '.(int) $product->stock.'.',
            ]);
        }

        DB::transaction(function () use ($draft, $product, $data) {
            $qty = (int) $data['qty'];
            $item = $draft->items()->where('product_id', $product->id)->first();

            if ($item) {
                $item->update([
                    'qty' => $item->qty + $qty,
                    'subtotal' => $product->price * ($item->qty + $qty),
                ]);
            } else {
                $draft->items()->create([
                    'product_id' => $product->id,
                    'product_code' => $product->code,
                    'name' => $product->name,
                    'unit_price' => $product->price,
                    'qty' => $qty,
                    'subtotal' => $product->price * $qty,
                    'image_url' => $product->image_url,
                    'unit' => $product->unit,
                ]);
            }

            $draft->recalculateTotal();
        });

        return response()->json($draft->fresh()->front());
    }

    public function updateItem(Request $request)
    {
        $data = $request->validate([
            'productId' => ['required'],
            'qty' => ['required', 'integer', 'min:1'],
        ]);

        $draft = DraftTransaction::current();
        $item = $draft->items()->where('product_id', $data['productId'])->firstOrFail();
        $product = Product::findOrFail($item->product_id);
        if ((int) $data['qty'] > (int) $product->stock) {
            throw ValidationException::withMessages([
                'qty' => 'Stok '.$product->name.' hanya tersisa '.(int) $product->stock.'.',
            ]);
        }
        $item->update([
            'qty' => $data['qty'],
            'subtotal' => $item->unit_price * (int) $data['qty'],
        ]);
        $draft->recalculateTotal();

        return response()->json($draft->fresh()->front());
    }

    public function removeItem(Request $request)
    {
        $data = $request->validate(['productId' => ['required']]);
        $draft = DraftTransaction::current();
        $draft->items()->where('product_id', $data['productId'])->delete();
        $draft->recalculateTotal();

        return response()->json($draft->fresh()->front());
    }

    /** AB-04: batalkan transaksi, D3 dikosongkan tanpa menulis D2. */
    public function cancel()
    {
        $draft = DraftTransaction::current();
        $draft->items()->delete();
        $draft->recalculateTotal();

        return response()->json($draft->fresh()->front());
    }

    /** UC-03: D3 -> D2 secara atomik; D3 hanya dikosongkan setelah D2 tersimpan. */
    public function pay(Request $request)
    {
        $data = $request->validate(['amountPaid' => ['required', 'integer', 'min:0']]);

        $transaction = DB::transaction(function () use ($data) {
            $draft = DraftTransaction::whereKey(1)->lockForUpdate()->firstOrFail();
            $items = $draft->items()->orderBy('id')->get();

            if ($items->isEmpty()) {
                throw ValidationException::withMessages(['amountPaid' => 'Daftar belanja kosong.']);
            }

            $total = (int) $items->sum('subtotal');
            if ($data['amountPaid'] < $total) {
                throw ValidationException::withMessages([
                    'amountPaid' => 'Pembayaran gagal: uang kurang Rp'.number_format($total - $data['amountPaid'], 0, ',', '.').'. Transaksi belum disimpan.',
                ]);
            }

            // Kunci stok sebelum menulis D2: jangan sampai dua pembayaran
            // bersamaan menjual barang yang sama dua kali.
            foreach ($items as $item) {
                $product = Product::whereKey($item->product_id)->lockForUpdate()->first();
                if (! $product || (int) $product->stock < (int) $item->qty) {
                    throw ValidationException::withMessages([
                        'amountPaid' => 'Stok '.$item->name.' tidak cukup. Transaksi belum disimpan.',
                    ]);
                }
            }

            $transaction = Transaction::create([
                'transaction_number' => Transaction::nextNumber(),
                'transacted_at' => now(),
                'total' => $total,
                'amount_received' => $data['amountPaid'],
                'change_amount' => $data['amountPaid'] - $total,
            ]);

            foreach ($items as $item) {
                $decremented = Product::whereKey($item->product_id)
                    ->where('stock', '>=', $item->qty)
                    ->decrement('stock', $item->qty);
                if ($decremented !== 1) {
                    throw ValidationException::withMessages([
                        'amountPaid' => 'Stok '.$item->name.' berubah saat pembayaran. Transaksi belum disimpan.',
                    ]);
                }

                $transaction->details()->create([
                    'product_id' => $item->product_id,
                    'product_code_snapshot' => $item->product_code,
                    'product_name_snapshot' => $item->name,
                    'unit_price_snapshot' => $item->unit_price,
                    'qty' => $item->qty,
                    'subtotal' => $item->subtotal,
                ]);
            }

            $draft->items()->delete();
            $draft->update(['total' => 0]);

            return $transaction;
        });

        return response()->json($transaction->load('details')->front(), 201);
    }
}
