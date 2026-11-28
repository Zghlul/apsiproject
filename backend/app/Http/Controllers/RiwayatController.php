<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;

/** UC-05 — Riwayat transaksi final dan uang masuk, hanya baca D2. */
class RiwayatController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'startDate' => ['sometimes', 'date_format:Y-m-d'],
            'endDate' => ['sometimes', 'date_format:Y-m-d', 'after_or_equal:startDate'],
        ]);

        $query = Transaction::with('details')->orderByDesc('transacted_at');
        if (! empty($filters['startDate'])) {
            $query->whereDate('transacted_at', '>=', $filters['startDate']);
        }
        if (! empty($filters['endDate'])) {
            $query->whereDate('transacted_at', '<=', $filters['endDate']);
        }

        $transactions = $query->get();
        $front = $transactions->map(fn (Transaction $t) => $t->front())->all();

        return response()->json([
            'transactions' => $front,
            'summary' => [
                'count' => $transactions->count(),
                'totalIncome' => (int) $transactions->sum('total'),
                'totalCashReceived' => (int) $transactions->sum('amount_received'),
                'totalChange' => (int) $transactions->sum('change_amount'),
            ],
        ]);
    }

    public function show(int $transaction)
    {
        return response()->json(
            Transaction::with('details')->findOrFail($transaction)->front()
        );
    }
}
