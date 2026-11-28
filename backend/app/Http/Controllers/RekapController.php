<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;

/** UC-04 — Rekap barang keluar per produk, hanya baca D2. */
class RekapController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'startDate' => ['sometimes', 'date_format:Y-m-d'],
            'endDate' => ['sometimes', 'date_format:Y-m-d', 'after_or_equal:startDate'],
        ]);

        $query = Transaction::with('details')->orderBy('transacted_at');
        if (! empty($filters['startDate'])) {
            $query->whereDate('transacted_at', '>=', $filters['startDate']);
        }
        if (! empty($filters['endDate'])) {
            $query->whereDate('transacted_at', '<=', $filters['endDate']);
        }

        $rows = [];
        foreach ($query->get() as $transaction) {
            foreach ($transaction->details as $detail) {
                $key = $detail->product_id.'::'.$detail->product_name_snapshot;
                if (! isset($rows[$key])) {
                    $rows[$key] = [
                        'productCode' => $detail->product_code_snapshot,
                        'name' => $detail->product_name_snapshot,
                        'qty' => 0,
                        'revenue' => 0,
                    ];
                }
                $rows[$key]['qty'] += (int) $detail->qty;
                $rows[$key]['revenue'] += (int) $detail->subtotal;
            }
        }

        $recap = array_values($rows);
        usort($recap, fn ($a, $b) => $b['qty'] <=> $a['qty']);

        return response()->json(['recap' => $recap]);
    }
}
