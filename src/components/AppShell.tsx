import React, { useEffect, useState } from 'react';
import { AppPage } from '../types';
import { formatTodayLabel } from '../utils/format';
import { WarungLogo } from './WarungLogo';

interface AppShellProps {
  currentPage: AppPage;
  draftItemCount: number;
  onNavigate: (page: AppPage) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: AppPage; label: string; shortLabel: string }> = [
  { id: 'beranda', label: 'Beranda', shortLabel: 'Beranda' },
  { id: 'transaksi', label: 'Transaksi', shortLabel: 'Kasir' },
  { id: 'produk', label: 'Produk', shortLabel: 'Produk' },
  { id: 'rekap', label: 'Rekap', shortLabel: 'Rekap' },
  { id: 'riwayat', label: 'Riwayat', shortLabel: 'Riwayat' },
];

export const AppShell: React.FC<AppShellProps> = ({
  currentPage,
  draftItemCount,
  onNavigate,
  children,
}) => {
  const effectiveActive: AppPage =
    currentPage === 'pembayaran'
      ? 'transaksi'
      : currentPage === 'struk'
        ? 'riwayat'
        : currentPage;

  const [online, setOnline] = useState(
    () => typeof navigator === 'undefined' || navigator.onLine
  );

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-kertas text-arang">
      <header className="no-print sticky top-0 z-30 bg-kertas rule-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-[64px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="text-left shrink-0 focus-visible:outline-2 focus-visible:outline-cabai"
            aria-label="Ke beranda"
          >
            <WarungLogo size="sm" subtitle={formatTodayLabel()} />
          </button>

          <nav className="hidden md:flex items-stretch self-stretch" aria-label="Navigasi utama">
            {NAV_ITEMS.map(({ id, label }) => {
              const isActive = effectiveActive === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`tab min-h-full px-3 text-sm ${
                    isActive
                      ? 'is-active'
                      : 'text-abu hover:text-arang'
                  }`}
                >
                  {label}
                  {id === 'transaksi' && draftItemCount > 0 && (
                    <span className="tab-count">/{draftItemCount}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <span
            className={`shrink-0 text-xs font-semibold ${
              online ? 'text-daun' : 'text-cabai'
            }`}
            role="status"
            aria-live="polite"
          >
            {online ? 'Tersambung' : 'Offline'}
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10">
        {children}
      </main>

      <nav
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-permukaan rule px-2"
        aria-label="Navigasi bawah"
      >
        <div className="flex items-stretch justify-around">
          {NAV_ITEMS.map(({ id, shortLabel }) => {
            const isActive = effectiveActive === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex-1 min-h-[58px] px-1 border-t-2 text-xs font-semibold ${
                  isActive
                    ? 'border-cabai text-cabai'
                    : 'border-transparent text-abu'
                }`}
              >
                <span className="block">{shortLabel}</span>
                {id === 'transaksi' && draftItemCount > 0 && (
                  <span className="meta-mono text-[10px] text-kunyit-ink block leading-tight">
                    {draftItemCount} item
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
