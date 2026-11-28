import React from 'react';
import { Check, Clock, X } from 'lucide-react';

export type PaymentStatusType = 'berhasil' | 'gagal' | 'belum_dibayar';

interface StatusBadgeProps {
  status: PaymentStatusType;
  label?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  size = 'sm',
}) => {
  const config = {
    berhasil: {
      text: label ?? 'Pembayaran berhasil',
      classes: 'bg-daun-soft text-daun border-daun/15',
      Icon: Check,
    },
    gagal: {
      text: label ?? 'Pembayaran gagal',
      classes: 'bg-cabai-soft text-cabai border-cabai/20',
      Icon: X,
    },
    belum_dibayar: {
      text: label ?? 'Belum dibayar',
      classes: 'bg-kunyit-soft text-kunyit-ink border-kunyit/30',
      Icon: Clock,
    },
  }[status];

  const Icon = config.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${
        size === 'md' ? 'px-3.5 py-1.5 text-sm' : 'px-3 py-1 text-xs'
      } ${config.classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
      {config.text}
    </span>
  );
};
