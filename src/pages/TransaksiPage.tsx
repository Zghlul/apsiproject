import React, { useMemo, useRef, useState } from 'react';
import { Minus, Plus, Search, X } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { PRODUCT_CATEGORIES } from '../data/seed';
import { DraftTransaction, Product, ProductCategory } from '../types';
import { formatRp } from '../utils/format';

interface TransaksiPageProps {
  products: Product[];
  draft: DraftTransaction;
  onAddProduct: (product: Product, qty?: number) => void;
  onUpdateQty: (productId: string, nextQty: number) => void;
  onRemoveItem: (productId: string) => void;
  onCancelTransaction: () => void;
  onProceedToPay: () => void;
}

type CategoryFilter = 'Semua' | 'Terlaris' | ProductCategory;
type SortMode = 'terlaris' | 'nama' | 'termurah';

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'Semua', label: 'Semua' },
  { id: 'Terlaris', label: 'Terlaris' },
  { id: 'Sembako', label: 'Sembako' },
  { id: 'Makanan', label: 'Makanan' },
  { id: 'Minuman', label: 'Minuman' },
  { id: 'Kebutuhan', label: 'Kebutuhan' },
];

const validateQtyText = (raw: string): { value?: number; error?: string } => {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { error: 'Jumlah tidak boleh kosong (minimal 1).' };
  }
  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return { error: 'Jumlah harus berupa bilangan bulat lebih dari 0.' };
  }
  return { value: parsed };
};

export const TransaksiPage: React.FC<TransaksiPageProps> = ({
  products,
  draft,
  onAddProduct,
  onUpdateQty,
  onRemoveItem,
  onCancelTransaction,
  onProceedToPay,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('Semua');
  const [sortMode, setSortMode] = useState<SortMode>('terlaris');
  const [qtyInputs, setQtyInputs] = useState<Record<string, string>>({});
  const [qtyErrors, setQtyErrors] = useState<Record<string, string>>({});
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState(1);

  const cartPanelRef = useRef<HTMLElement | null>(null);

  const allActiveProducts = useMemo(
    () => products.filter((p) => p.active),
    [products]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      Semua: allActiveProducts.length,
      Terlaris: allActiveProducts.filter((p) => p.isPopular).length,
      Sembako: 0,
      Makanan: 0,
      Minuman: 0,
      Kebutuhan: 0,
    };
    PRODUCT_CATEGORIES.forEach((cat) => {
      counts[cat] = allActiveProducts.filter((p) => p.category === cat).length;
    });
    return counts;
  }, [allActiveProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allActiveProducts.filter((p) => {
      if (activeCategory === 'Terlaris' && !p.isPopular) return false;
      if (
        activeCategory !== 'Semua' &&
        activeCategory !== 'Terlaris' &&
        p.category !== activeCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    if (sortMode === 'nama') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, 'id'));
    }
    if (sortMode === 'termurah') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    return [...list].sort(
      (a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular))
    );
  }, [allActiveProducts, activeCategory, searchQuery, sortMode]);

  const draftQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    draft.items.forEach((item) => map.set(item.productId, item.qty));
    return map;
  }, [draft.items]);

  const { totalAmount, totalItems } = useMemo(() => {
    return draft.items.reduce(
      (acc, item) => ({
        totalAmount: acc.totalAmount + item.unitPrice * item.qty,
        totalItems: acc.totalItems + item.qty,
      }),
      { totalAmount: 0, totalItems: 0 }
    );
  }, [draft.items]);

  const hasInvalidQty = Object.values(qtyErrors).some(Boolean);

  // Local text while typing. Validation feedback is immediate, but nothing is
  // written to the draft until the field is committed on blur.
  const handleQtyTextChange = (productId: string, raw: string, stock: number) => {
    setQtyInputs((prev) => ({ ...prev, [productId]: raw }));
    const { value, error } = validateQtyText(raw);
    const stockError =
      !error && value !== undefined && value > stock
        ? `Stok hanya tersisa ${stock}.`
        : error;
    setQtyErrors((prev) => {
      if (!stockError) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: stockError };
    });
  };

  // Commit on blur (Enter blurs the field through onKeyDown). Invalid text is
  // discarded and the field falls back to the authoritative draft quantity.
  const commitQty = (productId: string, serverQty: number) => {
    const raw = qtyInputs[productId];
    if (raw === undefined) return;

    const { value, error } = validateQtyText(raw);
    setQtyInputs((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    setQtyErrors((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    if (error || value === undefined) {
      return;
    }
    if (value !== serverQty) {
      onUpdateQty(productId, value);
    }
  };

  const clearLocalQty = (productId: string) => {
    setQtyInputs((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    setQtyErrors((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  };

  const handleStepQty = (productId: string, delta: number, currentQty: number) => {
    // Drop any typed text so the field tracks the server qty, never a stale
    // optimistic value that could survive a failed API call.
    clearLocalQty(productId);
    const nextQty = currentQty + delta;
    if (nextQty <= 0) {
      onRemoveItem(productId);
      return;
    }
    onUpdateQty(productId, nextQty);
  };

  const handleQuickAdd = (product: Product, qty = 1) => {
    const current = draftQtyMap.get(product.id) ?? 0;
    if (current + qty > (product.stock ?? 0)) return;
    clearLocalQty(product.id);
    onAddProduct(product, qty);
  };

  const handleConfirmCancel = () => {
    setQtyInputs({});
    setQtyErrors({});
    setShowCancelDialog(false);
    onCancelTransaction();
  };

  const openDetailModal = (product: Product) => {
    setDetailProduct(product);
    setDetailQty(1);
  };

  return (
    <div className="pb-20 lg:pb-0">
      <header className="rule-b pb-3">
        <h1 className="text-2xl font-semibold text-arang">Pilih produk</h1>
        <p className="meta mt-1 text-sm">Catat belanjaan, lalu bayar tunai di kasir.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mt-5">
        {/* Katalog — daftar berbaris, bukan kartu etalase. */}
        <section aria-label="Katalog produk warung" className="lg:col-span-7 xl:col-span-8">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-abu-halus pointer-events-none"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, kode, atau kategori produk…"
                aria-label="Cari produk"
                className="field h-12 pl-11 pr-3 text-base"
              />
            </div>
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Urutkan produk"
              className="field h-12 px-3 text-sm font-semibold sm:w-60"
            >
              <option value="terlaris">Urutkan: terlaris</option>
              <option value="nama">Urutkan: nama A–Z</option>
              <option value="termurah">Urutkan: harga termurah</option>
            </select>
          </div>

          <div className="tabbar mt-3" role="group" aria-label="Kategori produk">
            {CATEGORY_TABS.map(({ id, label }) => {
              const isSelected = activeCategory === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveCategory(id)}
                  className={`tab ${isSelected ? 'is-active' : ''}`}
                >
                  {label}
                  <span className="tab-count">{categoryCounts[id]}</span>
                </button>
              );
            })}
          </div>

          {/* Etalase kasir: foto besar dulu, lalu nama dan harga; empat per baris di layar lebar. */}
          {filteredProducts.length === 0 ? (
            <p className="meta py-8">
              Tidak ada produk yang cocok.{' '}
              <button
                type="button"
                className="link-action"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('Semua');
                }}
              >
                Lihat semua produk
              </button>
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 mt-4">
              {filteredProducts.map((product) => {
                const inDraftQty = draftQtyMap.get(product.id) ?? 0;
                const remainingStock = Math.max(0, (product.stock ?? 0) - inDraftQty);
                const err = qtyErrors[product.id];

                return (
                  <div
                    key={product.id}
                    className={`product-card ${inDraftQty > 0 ? 'is-in-cart' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => openDetailModal(product)}
                      aria-label={`Lihat detail ${product.name}`}
                      className="product-photo press"
                    >
                      <img src={product.image} alt="" loading="lazy" />
                    </button>

                    <div className="flex flex-1 flex-col gap-2 p-3 sm:p-3.5">
                      <button
                        type="button"
                        onClick={() => openDetailModal(product)}
                        className="min-w-0 text-left"
                        aria-label={`Lihat detail ${product.name}`}
                      >
                        <span className="product-name line-clamp-2 block">
                          {product.name}
                        </span>
                        <span className="meta meta-mono mt-1 block truncate">
                          {product.unit} · {product.category}
                        </span>
                      </button>

                      <p className="product-price">{formatRp(product.price)}</p>
                      <p
                        className={`meta-mono text-xs font-semibold ${
                          remainingStock === 0 ? 'text-cabai' : 'text-abu'
                        }`}
                      >
                        {remainingStock === 0 ? 'Stok habis' : `Sisa ${remainingStock}`}
                      </p>

                      {inDraftQty === 0 ? (
                        <button
                          type="button"
                          disabled={remainingStock === 0}
                          onClick={() => handleQuickAdd(product, 1)}
                          aria-label={`Tambah ${product.name} ke keranjang`}
                          className="btn btn-outline press w-full min-h-[44px] mt-auto"
                        >
                          <Plus className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                          {remainingStock === 0 ? 'Habis' : 'Tambah'}
                        </button>
                      ) : (
                        <div className="mt-auto">
                          <div className="stepper press w-full justify-between">
                            <button
                              type="button"
                              onClick={() => handleStepQty(product.id, -1, inDraftQty)}
                              aria-label={`Kurangi ${product.name}`}
                            >
                              <Minus className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            </button>
                            <input
                              type="number"
                              inputMode="numeric"
                              min={1}
                              aria-label={`Jumlah ${product.name}`}
                              aria-invalid={Boolean(err)}
                              aria-describedby={err ? `catalog-qty-error-${product.id}` : undefined}
                              value={qtyInputs[product.id] ?? String(inDraftQty)}
                              onChange={(e) =>
                                handleQtyTextChange(product.id, e.target.value, product.stock ?? 0)
                              }
                              onBlur={() => commitQty(product.id, inDraftQty)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') e.currentTarget.blur();
                              }}
                            />
                            <button
                              type="button"
                              disabled={remainingStock === 0}
                              onClick={() => handleStepQty(product.id, 1, inDraftQty)}
                              aria-label={`Tambah ${product.name}`}
                              className="is-add"
                            >
                              <Plus className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            </button>
                          </div>
                          {err && (
                            <p
                              id={`catalog-qty-error-${product.id}`}
                              role="alert"
                              className="mt-1 text-xs font-semibold text-cabai"
                            >
                              {err}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Keranjang — satu panel, baris-baris tipis, tanpa kartu bersarang. */}
        <section
          ref={cartPanelRef}
          aria-label="Keranjang belanja sementara"
          className="panel p-4 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20"
        >
          <div className="rule-b pb-3 flex items-baseline justify-between gap-2">
            <h2 className="section-title">Keranjang</h2>
            <div className="flex items-baseline gap-3">
              {draft.items.length > 0 && <StatusBadge status="belum_dibayar" />}
              <span className="meta meta-mono">{totalItems} item</span>
            </div>
          </div>

          {draft.items.length === 0 ? (
            <p className="meta py-8">
              Belum ada barang. Pilih produk dari daftar di sebelah kiri.
            </p>
          ) : (
            <div className="ledger mt-1 max-h-[380px] overflow-y-auto" role="list">
              {draft.items.map((item) => {
                const err = qtyErrors[item.productId];
                return (
                  <div key={item.productId} role="listitem" className="ledger-row flex-wrap">
                    <div className="thumb shrink-0" aria-hidden="true">
                      {item.image ? <img src={item.image} alt="" /> : null}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="min-w-0 truncate text-sm font-semibold text-arang">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            clearLocalQty(item.productId);
                            onRemoveItem(item.productId);
                          }}
                          aria-label={`Hapus ${item.name} dari keranjang`}
                          className="link-action press shrink-0 text-xs"
                        >
                          Hapus
                        </button>
                      </div>

                      <p className="meta meta-mono">
                        {formatRp(item.unitPrice)}
                        {item.unit ? ` · ${item.unit}` : ''}
                      </p>
                      <p className="meta-mono text-xs text-abu">
                        Stok tersedia {item.stock ?? 0}
                      </p>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="stepper press">
                          <button
                            type="button"
                            onClick={() => handleStepQty(item.productId, -1, item.qty)}
                            aria-label={`Kurangi jumlah ${item.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
                          </button>
                          <input
                            type="number"
                            inputMode="numeric"
                            min={1}
                            aria-label={`Jumlah ${item.name}`}
                            aria-invalid={Boolean(err)}
                            aria-describedby={err ? `cart-qty-error-${item.productId}` : undefined}
                            value={qtyInputs[item.productId] ?? String(item.qty)}
                            onChange={(e) =>
                              handleQtyTextChange(item.productId, e.target.value, item.stock ?? 0)
                            }
                            onBlur={() => commitQty(item.productId, item.qty)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') e.currentTarget.blur();
                            }}
                          />
                          <button
                            type="button"
                            disabled={(item.stock ?? 0) <= item.qty}
                            onClick={() => handleStepQty(item.productId, 1, item.qty)}
                            aria-label={`Tambah jumlah ${item.name}`}
                            className="is-add"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
                          </button>
                        </div>

                        <span className="amount text-sm font-semibold text-arang">
                          {formatRp(item.unitPrice * item.qty)}
                        </span>
                      </div>

                      {err && (
                        <p
                          id={`cart-qty-error-${item.productId}`}
                          role="alert"
                          className="mt-1 text-xs font-semibold text-cabai"
                        >
                          {err}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="rule-dashed pt-4 mt-4">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold text-abu">Total</span>
              <span className="figure-sm">{formatRp(totalAmount)}</span>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                type="button"
                disabled={draft.items.length === 0}
                onClick={() => setShowCancelDialog(true)}
                className="btn btn-quiet press flex-1"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={draft.items.length === 0 || hasInvalidQty}
                onClick={onProceedToPay}
                className="btn btn-solid press flex-1"
              >
                Bayar tunai
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Bar checkout mobile — kertas tipis, bukan lempengan warna. */}
      {draft.items.length > 0 && (
        <div className="panel lg:hidden fixed bottom-[70px] inset-x-3 z-20 px-3 py-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => cartPanelRef.current?.scrollIntoView()}
            className="text-left min-w-0"
            aria-label={`Lihat keranjang, ${totalItems} item, total ${formatRp(totalAmount)}`}
          >
            <span className="meta meta-mono block">{totalItems} item</span>
            <span className="amount text-base font-semibold text-arang">
              {formatRp(totalAmount)}
            </span>
          </button>
          <button
            type="button"
            disabled={hasInvalidQty}
            onClick={onProceedToPay}
            className="btn btn-outline press shrink-0"
          >
            Bayar
          </button>
        </div>
      )}

      {/* Detail produk */}
      {detailProduct && (
        <div
          className="sheet-backdrop no-print"
          role="presentation"
          onClick={() => setDetailProduct(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-product-title"
            onClick={(e) => e.stopPropagation()}
            className="sheet sheet-enter p-5 sm:max-w-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="meta meta-mono">
                  {detailProduct.code} · {detailProduct.category} · {detailProduct.unit}
                </p>
                <h2 id="detail-product-title" className="section-title text-lg mt-0.5">
                  {detailProduct.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                aria-label="Tutup detail produk"
                className="btn btn-quiet press h-10 w-10 px-0 shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <div className="sheet-photo mt-4">
              <img src={detailProduct.image} alt="" />
            </div>

            <div className="rule-b pb-4 mt-4">
              <p className="figure">{formatRp(detailProduct.price)}</p>
              <p className="meta mt-2">
                Stok tersisa{' '}
                {Math.max(
                  0,
                  (detailProduct.stock ?? 0) - (draftQtyMap.get(detailProduct.id) ?? 0)
                )}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 mt-4">
              <span className="text-sm font-semibold text-abu">Jumlah beli</span>
              <div className="stepper press">
                <button
                  type="button"
                  onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah beli"
                >
                  <Minus className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  aria-label="Jumlah beli"
                  value={detailQty}
                  readOnly
                />
                <button
                  type="button"
                  disabled={
                    detailQty >=
                    (detailProduct.stock ?? 0) - (draftQtyMap.get(detailProduct.id) ?? 0)
                  }
                  onClick={() => setDetailQty((q) => q + 1)}
                  aria-label="Tambah jumlah beli"
                  className="is-add"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={
                detailQty >
                (detailProduct.stock ?? 0) - (draftQtyMap.get(detailProduct.id) ?? 0)
              }
              onClick={() => {
                handleQuickAdd(detailProduct, detailQty);
                setDetailProduct(null);
              }}
              className="btn btn-solid btn-lg press w-full mt-5"
            >
              Tambah ke keranjang ({formatRp(detailProduct.price * detailQty)})
            </button>
          </div>
        </div>
      )}

      {/* Konfirmasi pembatalan transaksi */}
      {showCancelDialog && (
        <div
          className="sheet-backdrop no-print"
          role="presentation"
          onClick={() => setShowCancelDialog(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cancel-tx-title"
            aria-describedby="cancel-tx-desc"
            onClick={(e) => e.stopPropagation()}
            className="sheet sheet-enter p-5"
          >
            <h2 id="cancel-tx-title" className="section-title text-lg">
              Batalkan transaksi?
            </h2>
            <p id="cancel-tx-desc" className="meta mt-2">
              Daftar belanja sementara akan dikosongkan dan tidak dicatat ke rekap barang
              keluar maupun uang masuk.
            </p>
            <div className="flex justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => setShowCancelDialog(false)}
                className="btn btn-quiet press"
              >
                Lanjut belanja
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="btn btn-solid press"
              >
                Ya, batalkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
