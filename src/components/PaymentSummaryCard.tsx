import React from 'react';
import { ArrowRightToLine, X } from 'lucide-react';
import { DraftItem } from '../types';
import { formatRp } from '../utils/format';

interface PaymentSummaryCardProps {
  items: DraftItem[];
  total: number;
  amountReceived?: number;
  showPaymentStatus?: boolean;
  title?: string;
}

export const PaymentSummaryCard: React.FC<PaymentSummaryCardProps> = ({
  items,
  total,
  amountReceived,
  showPaymentStatus = true,
  title = 'Kartu Ringkasan Pembayaran',
}) => {
  const hasCashInput = typeof amountReceived === 'number';
  const diff = hasCashInput ? amountReceived - total : 0;
  const isSufficient = hasCashInput && amountReceived >= total && total > 0;

  return (
    <div className="bg-kartu border border-kertas-border rounded-2xl p-5 sm:p-6 shadow-xs">
      <p className="text-xs font-bold uppercase tracking-wider text-cabai mb-4">
        {title}
      </p>

      {items.length === 0 ? (
        <p className="text-sm text-abu py-4 text-center">
          Belum ada item pada daftar belanja.
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex items-baseline justify-between gap-3 text-sm sm:text-base"
            >
              <span className="text-abu font-medium truncate">
                {item.name} × {item.qty}
              </span>
              <span className="text-abu font-semibold tabular-nums shrink-0">
                {formatRp(item.unitPrice * item.qty)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="my-4 border-t border-dashed border-kertas-border" />

      <div className="flex items-baseline justify-between gap-4">
        <span className="text-base font-bold text-arang">Total</span>
        <span className="text-3xl sm:text-4xl font-extrabold text-arang tabular-nums tracking-tight">
          {formatRp(total)}
        </span>
      </div>

      {hasCashInput && (
        <>
          <div className="mt-3 flex items-baseline justify-between gap-4">
            <span className="text-sm text-abu font-medium">Uang diterima</span>
            <span className="text-base font-bold text-arang tabular-nums">
              {formatRp(amountReceived)}
            </span>
          </div>

          {showPaymentStatus && (
            <div
              className={`mt-4 rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 ${
                isSufficient
                  ? 'bg-daun-soft text-daun'
                  : 'bg-cabai-soft text-cabai'
              }`}
            >
              <span className="inline-flex items-center gap-2 text-sm font-bold">
                {isSufficient ? (
                  <ArrowRightToLine className="w-4 h-4 shrink-0" strokeWidth={2} />
                ) : (
                  <X className="w-4 h-4 shrink-0" strokeWidth={2.25} />
                )}
                {isSufficient ? 'Kembalian' : 'Uang kurang'}
              </span>
              <span className="text-xl sm:text-2xl font-extrabold tabular-nums">
                {formatRp(Math.abs(diff))}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
};
