import React from 'react';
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
  title = 'Ringkasan pembayaran',
}) => {
  // 0 means "belum diisi", not a failed payment. Stay neutral until cash is entered.
  const hasCashInput = typeof amountReceived === 'number' && amountReceived > 0;
  const diff = hasCashInput ? amountReceived - total : 0;
  const isSufficient = hasCashInput && amountReceived >= total && total > 0;

  return (
    <section aria-label={title}>
      <div className="flex items-baseline justify-between gap-3 mb-2">
        <h2 className="section-title">{title}</h2>
        <span className="meta meta-mono">{items.length} item</span>
      </div>

      {items.length === 0 ? (
        <p className="meta py-4">Belum ada item pada daftar belanja.</p>
      ) : (
        <div className="ledger">
          {items.map((item) => (
            <div key={item.productId} className="ledger-row">
              <div className="thumb">
                {item.image ? (
                  <img src={item.image} alt="" />
                ) : (
                  <span className="meta-mono text-abu-halus">·</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-arang truncate">{item.name}</p>
                <p className="meta meta-mono">
                  {item.qty} × {formatRp(item.unitPrice)}
                </p>
              </div>
              <span className="amount text-sm font-semibold shrink-0">
                {formatRp(item.unitPrice * item.qty)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="rule-dashed mt-4 pt-3 flex items-baseline justify-between gap-4">
        <span className="text-sm font-bold">Total</span>
        <span className="figure-sm">{formatRp(total)}</span>
      </div>

      {hasCashInput && (
        <>
          <div className="mt-3 flex items-baseline justify-between gap-4">
            <span className="meta">Uang diterima</span>
            <span className="amount font-semibold">{formatRp(amountReceived!)}</span>
          </div>

          {showPaymentStatus && (
            <div
              className={`mt-2 flex items-baseline justify-between gap-4 rule-b pb-3 ${
                isSufficient ? 'text-daun' : 'text-cabai'
              }`}
            >
              <span className="text-sm font-bold">
                {isSufficient ? 'Kembalian' : 'Uang kurang'}
              </span>
              <span className="figure-sm">{formatRp(Math.abs(diff))}</span>
            </div>
          )}
        </>
      )}
    </section>
  );
};
