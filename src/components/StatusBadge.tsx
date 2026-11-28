import React from 'react';

export type PaymentStatusType = 'berhasil' | 'gagal' | 'belum_dibayar';

interface StatusBadgeProps {
  status: PaymentStatusType;
  label?: string;
  size?: 'sm' | 'md';
}

const STATUS: Record<PaymentStatusType, { text: string; className: string }> = {
  berhasil: { text: 'Lunas', className: 'status-ok' },
  gagal: { text: 'Gagal', className: 'status-bad' },
  belum_dibayar: { text: 'Belum dibayar', className: 'status-draft' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  size = 'sm',
}) => {
  const config = STATUS[status];
  return (
    <span
      className={`status ${config.className} ${size === 'md' ? 'text-sm' : 'text-xs'}`}
    >
      {label ?? config.text}
    </span>
  );
};
