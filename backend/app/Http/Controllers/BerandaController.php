<?php

namespace App\Http\Controllers;

use App\Models\DraftTransaction;
use App\Models\Product;
use App\Models\Transaction;

/** Beranda: data yang dipakai BerandaPage, semua berasal dari D1, D2, D3. */
class BerandaController extends Controller
{
    public function index()
    {
        return response()->json([
            'products' => Product::orderBy('id')->get()->map(fn (Product $product) => $product->front()),
            'draft' => DraftTransaction::current()->front(),
            'transactions' => Transaction::with('details')
                ->orderByDesc('transacted_at')
                ->get()
                ->map(fn (Transaction $transaction) => $transaction->front()),
        ]);
    }
}
