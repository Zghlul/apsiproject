import React from 'react';
import {
  BarChart2,
  Clock,
  Home,
  Package,
  ShoppingCart,
} from 'lucide-react';
import { AppPage } from '../types';
import { formatTodayLabel } from '../utils/format';
import { WarungLogo } from './WarungLogo';

interface AppShellProps {
  currentPage: AppPage;
  draftItemCount: number;
  onNavigate: (page: AppPage) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppPage;
  label: string;
  shortLabel: string;
  Icon: React.FC<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'beranda', label: 'Beranda', shortLabel: 'Beranda', Icon: Home },
  { id: 'transaksi', label: 'Transaksi', shortLabel: 'Kasir', Icon: ShoppingCart },
  { id: 'produk', label: 'Produk', shortLabel: 'Produk', Icon: Package },
  { id: 'rekap', label: 'Rekap', shortLabel: 'Rekap', Icon: BarChart2 },
  { id: 'riwayat', label: 'Riwayat', shortLabel: 'Riwayat', Icon: Clock },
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

  return (
    <div className="min-h-screen bg-kertas text-arang flex flex-col">
      {/* Top Navigation Bar */}
      <header className="no-print sticky top-0 z-30 bg-kartu/95 backdrop-blur-sm border-b border-kertas-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-cabai rounded-xl"
          >
            <WarungLogo
              variant="cabai"
              size="sm"
              subtitle={`Kasir Tunai · ${formatTodayLabel()}`}
            />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5" aria-label="Navigasi utama">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = effectiveActive === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  className={`relative px-3.5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-cabai text-white shadow-xs'
                      : 'text-abu hover:text-arang hover:bg-kertas-hangat/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>{label}</span>
                  {id === 'transaksi' && draftItemCount > 0 && (
                    <span
                      className={`ml-0.5 px-2 py-0.5 rounded-full text-xs font-bold tabular-nums ${
                        isActive
                          ? 'bg-kunyit text-arang'
                          : 'bg-kunyit-soft text-kunyit-ink'
                      }`}
                    >
                      {draftItemCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Badge on Tablet/Mobile Header */}
          <div className="flex md:hidden items-center gap-2">
            {draftItemCount > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('transaksi')}
                className="px-3 py-1.5 rounded-full bg-kunyit-soft text-kunyit-ink border border-kunyit/30 text-xs font-bold tabular-nums cursor-pointer"
              >
                {draftItemCount} item aktif
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Page Body */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-kartu border-t border-kertas-border px-2 py-1.5 flex items-center justify-around shadow-lg"
        aria-label="Navigasi bawah"
      >
        {NAV_ITEMS.map(({ id, shortLabel, Icon }) => {
          const isActive = effectiveActive === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`relative flex-1 py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                isActive ? 'text-cabai bg-cabai-soft/50' : 'text-abu'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={2} />
                {id === 'transaksi' && draftItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-kunyit text-arang text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                    {draftItemCount}
                  </span>
                )}
              </div>
              <span>{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
