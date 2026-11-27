import React, { useMemo, useState } from 'react';
import { CartItem, Product, ProductCategory } from '../types';
import { formatRp } from '../utils/format';

interface TransaksiBaruProps {
  products: Product[];
  cart: CartItem[];
  onAddProduct: (product: Product) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
  onProceedToPay: () => void;
  onNavigateBeranda: () => void;
}

const CATEGORIES: Array<'Semua' | ProductCategory> = [
  'Semua',
  'Sembako',
  'Makanan',
  'Minuman',
  'Kebutuhan',
];

export const TransaksiBaru: React.FC<TransaksiBaruProps> = ({
  products,
  cart,
  onAddProduct,
  onUpdateQty,
  onClearCart,
  onProceedToPay,
  onNavigateBeranda,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'Semua' | ProductCategory>('Semua');
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const activeProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.active) return false;
      if (activeCategory !== 'Semua' && p.category !== activeCategory) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, searchQuery, activeCategory]);

  const cartMap = useMemo(() => {
    const map = new Map<string, CartItem>();
    cart.forEach((item) => map.set(item.id, item));
    return map;
  }, [cart]);

  const { totalAmount, totalItems } = useMemo(() => {
    return cart.reduce(
      (acc, item) => ({
        totalAmount: acc.totalAmount + item.price * item.qty,
        totalItems: acc.totalItems + item.qty,
      }),
      { totalAmount: 0, totalItems: 0 }
    );
  }, [cart]);

  const handleBackClick = () => {
    if (cart.length === 0) {
      onNavigateBeranda();
    } else {
      setShowCancelDialog(true);
    }
  };

  const handleCancelClick = () => {
    if (cart.length === 0) {
      onNavigateBeranda();
    } else {
      setShowCancelDialog(true);
    }
  };

  const handleConfirmCancel = () => {
    onClearCart();
    setShowCancelDialog(false);
    onNavigateBeranda();
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col max-w-[1040px] mx-auto relative">
      {/* Sticky Header */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg md:px-gutter-xl py-gutter-md flex items-center gap-gutter-md sticky top-0 z-20">
        <button
          id="btn-back"
          type="button"
          onClick={handleBackClick}
          aria-label="Kembali ke beranda"
          className="w-12 h-12 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface inline-flex items-center justify-center shrink-0 hover:bg-light-surface-container active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_back
          </span>
        </button>

        <div className="flex-1 min-w-0">
          <h1 className="font-headline text-headline-md text-light-on-surface leading-tight truncate">
            Transaksi Baru
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
            Ketuk 1× produk di kiri untuk menambah ke daftar belanja di kanan
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateBeranda}
          className="min-h-[44px] px-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary"
        >
          Beranda
        </button>
      </header>

      {/* Two-Column Main Content */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-gutter-lg p-gutter-lg items-start">
        {/* Kolom Kiri: Cari & Pilih Produk */}
        <section aria-label="Daftar produk" className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1 w-full">
            <span className="sr-only">Cari produk</span>
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined text-[20px] text-light-outline absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari atau ketuk 1× untuk tambah..."
                className="w-full min-h-[48px] pl-10 pr-3.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>
          </label>

          {/* Filter Kategori */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" role="tablist" aria-label="Kategori produk">
            {CATEGORIES.map((category) => {
              const selected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[40px] px-3.5 rounded-lg font-label text-label-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary ${
                    selected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {activeProducts.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg py-gutter-xl px-gutter-lg text-center">
              <p className="font-body text-body-md text-light-on-surface-variant">
                Produk tidak ditemukan.
              </p>
              {(searchQuery || activeCategory !== 'Semua') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('Semua');
                  }}
                  className="mt-gutter-md min-h-[44px] px-4 rounded-lg bg-light-secondary-container text-light-on-secondary-container font-label text-label-md cursor-pointer"
                >
                  Tampilkan Semua Produk
                </button>
              )}
            </div>
          ) : (
            <div id="catalog-list" className="grid grid-cols-1 gap-gutter-sm">
              {activeProducts.map((product) => {
                const inCart = cartMap.get(product.id);
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => onAddProduct(product)}
                    className={`min-h-[64px] bg-light-surface-container-lowest border ${
                      inCart ? 'border-light-primary' : 'border-light-outline-variant'
                    } rounded-lg p-gutter-md text-left flex items-center justify-between gap-gutter-sm hover:border-light-primary active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary`}
                  >
                    <div className="flex-1 min-w-0">
                      <span className="font-title text-title-md text-light-on-surface block truncate">
                        {product.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-mono-md text-light-primary tabular-nums">
                          {formatRp(product.price)}
                        </span>
                        <span className="text-light-outline" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          Stok {product.stock}
                        </span>
                      </div>
                    </div>

                    {inCart ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-sm tabular-nums shrink-0">
                        {inCart.qty}×
                      </span>
                    ) : (
                      <span className="w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          add
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Kolom Kanan: Daftar Belanja & Total Sticky */}
        <section
          aria-label="Daftar belanja dan total"
          className="md:sticky md:top-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Daftar Belanja
            </h2>
            <span
              id="cart-count-badge"
              className="font-label text-label-sm px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container tabular-nums whitespace-nowrap shrink-0"
            >
              {totalItems} item
            </span>
          </div>

          {cart.length === 0 ? (
            <div
              id="cart-empty"
              className="py-gutter-xl text-center flex flex-col items-center gap-gutter-sm"
            >
              <span
                className="material-symbols-outlined text-[36px] text-light-outline"
                aria-hidden="true"
              >
                shopping_basket
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Belum ada barang dipilih.
              </p>
            </div>
          ) : (
            <div id="cart-list" className="flex flex-col gap-gutter-sm max-h-[420px] overflow-y-auto pr-0.5">
              {cart.map((item) => (
                <article
                  key={item.id}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface truncate">
                      {item.name}
                    </h3>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {formatRp(item.price * item.qty)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, -1)}
                      aria-label={`Kurangi ${item.name}`}
                      className="w-12 h-12 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface inline-flex items-center justify-center hover:bg-light-surface-container active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary"
                    >
                      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                        remove
                      </span>
                    </button>

                    <span className="min-w-[28px] text-center font-mono text-title-md text-light-on-surface tabular-nums">
                      {item.qty}
                    </span>

                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, 1)}
                      aria-label={`Tambah ${item.name}`}
                      className="w-12 h-12 rounded-lg bg-light-primary text-light-on-primary inline-flex items-center justify-center hover:bg-light-primary-container active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary"
                    >
                      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                        add
                      </span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-md">
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                Total Belanja
              </span>
              <span
                id="sticky-total"
                className="font-mono text-display-lg-mobile text-light-on-surface tabular-nums"
              >
                {formatRp(totalAmount)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                id="btn-cancel-tx"
                type="button"
                onClick={handleCancelClick}
                className="min-h-[48px] px-4 rounded-lg bg-light-error-container text-light-on-error-container border border-light-error/20 font-label text-label-lg hover:brightness-95 active:scale-[0.99] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-light-error"
              >
                Batalkan
              </button>
              <button
                id="btn-pay"
                type="button"
                disabled={cart.length === 0}
                onClick={onProceedToPay}
                className="min-h-[48px] px-4 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-[0.99] transition-all disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary"
              >
                Bayar
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Dialog Konfirmasi Batalkan Transaksi */}
      {showCancelDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/50"
          role="presentation"
          onClick={() => setShowCancelDialog(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            aria-describedby="cancel-dialog-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-light-on-surface shadow-lg"
          >
            <header className="mb-gutter-sm">
              <h3
                id="cancel-dialog-title"
                className="font-headline text-headline-md text-light-on-surface"
              >
                Batalkan Transaksi?
              </h3>
            </header>
            <p
              id="cancel-dialog-desc"
              className="font-body text-body-md text-light-on-surface-variant mb-gutter-xl"
            >
              Daftar belanja saat ini akan dihapus dan tidak dicatat ke rekap maupun uang masuk.
            </p>
            <footer className="flex items-center justify-end gap-gutter-sm">
              <button
                id="btn-keep-tx"
                type="button"
                onClick={() => setShowCancelDialog(false)}
                className="min-h-[48px] px-4 rounded-lg bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container transition-colors whitespace-nowrap cursor-pointer"
              >
                Lanjut Belanja
              </button>
              <button
                id="btn-confirm-cancel-tx"
                type="button"
                onClick={handleConfirmCancel}
                className="min-h-[48px] px-4 rounded-lg bg-light-error text-light-on-error font-label text-label-md inline-flex items-center justify-center hover:brightness-95 transition-all whitespace-nowrap cursor-pointer"
              >
                Ya, Batalkan
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
};
