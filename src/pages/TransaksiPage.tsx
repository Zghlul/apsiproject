import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Coffee,
  Flame,
  LayoutGrid,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Trash2,
  Utensils,
  Wheat,
  X,
} from 'lucide-react';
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

const CATEGORY_TABS: Array<{
  id: CategoryFilter;
  label: string;
  Icon: React.FC<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'Semua', label: 'Semua', Icon: LayoutGrid },
  { id: 'Terlaris', label: 'Terlaris', Icon: Flame },
  { id: 'Sembako', label: 'Sembako', Icon: Wheat },
  { id: 'Makanan', label: 'Makanan', Icon: Utensils },
  { id: 'Minuman', label: 'Minuman', Icon: Coffee },
  { id: 'Kebutuhan', label: 'Kebutuhan', Icon: Sparkles },
];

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

  const handleQtyTextChange = (productId: string, raw: string) => {
    setQtyInputs((prev) => ({ ...prev, [productId]: raw }));
    const item = draft.items.find((entry) => entry.productId === productId);
    const product = products.find((entry) => entry.id === productId);
    const stock = item?.stock ?? product?.stock ?? 0;
    const trimmed = raw.trim();
    const parsed = Number(trimmed);
    const error = !trimmed
      ? 'Jumlah tidak boleh kosong (minimal 1).'
      : !Number.isInteger(parsed) || parsed <= 0
        ? 'Jumlah harus berupa bilangan bulat lebih dari 0.'
        : parsed > stock
          ? `Stok hanya tersisa ${stock}.`
          : '';
    setQtyErrors((prev) => {
      const next = { ...prev };
      if (error) next[productId] = error;
      else delete next[productId];
      return next;
    });
    if (!error && parsed !== item?.qty) onUpdateQty(productId, parsed);
  };

  const handleStepQty = (productId: string, delta: number, currentQty: number) => {
    const item = draft.items.find((entry) => entry.productId === productId);
    const product = products.find((entry) => entry.id === productId);
    const stock = item?.stock ?? product?.stock ?? 0;
    const nextQty = currentQty + delta;
    if (nextQty > stock) {
      setQtyErrors((prev) => ({ ...prev, [productId]: `Stok hanya tersisa ${stock}.` }));
      return;
    }
    if (nextQty <= 0) {
      setQtyErrors((prev) => {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      });
      setQtyInputs((prev) => {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      });
      onRemoveItem(productId);
      return;
    }
    setQtyErrors((prev) => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
    setQtyInputs((prev) => ({ ...prev, [productId]: String(nextQty) }));
    onUpdateQty(productId, nextQty);
  };

  const handleQuickAdd = (product: Product, qty = 1) => {
    const current = draftQtyMap.get(product.id) ?? 0;
    if (current + qty > (product.stock ?? 0)) return;
    onAddProduct(product, qty);
    setQtyInputs((prev) => ({
      ...prev,
      [product.id]: String(current + qty),
    }));
    setQtyErrors((prev) => {
      const copy = { ...prev };
      delete copy[product.id];
      return copy;
    });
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
    <div className="space-y-5 pb-20 lg:pb-0">
      {/* Alfagift-style Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-cabai via-[#C93B24] to-[#DE5A28] text-white p-5 sm:p-6 shadow-xs">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-kunyit text-arang text-xs font-extrabold tracking-wide">
              <ShoppingBag className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span>KATALOG BELANJA WARUNG UCOK RAMBE</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Pilih Produk Kebutuhan Harian, Total Langsung Terhitung
            </h1>
            <p className="text-xs sm:text-sm text-white/90">
              Ketuk <strong>+ Keranjang</strong> pada kartu produk bergambar atau klik gambarnya
              untuk lihat rincian sebelum dibayar tunai.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveCategory('Terlaris')}
              className="min-h-[40px] px-4 rounded-xl bg-white text-cabai font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-xs hover:bg-kertas transition-colors cursor-pointer"
            >
              <Flame className="w-4 h-4" strokeWidth={2.25} />
              Lihat Terlaris ({categoryCounts.Terlaris})
            </button>
          </div>
        </div>
      </section>

      {/* Main Layout: Catalog Left + Sticky Cart Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Alfagift-style Search, Category Pills & Product Card Grid */}
        <section aria-label="Katalog produk warung" className="lg:col-span-7 xl:col-span-8 space-y-4">
          {/* Search + Sort Bar */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search
                className="w-5 h-5 text-abu-halus absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={2}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk (minyak, indomie, kopi, beras, sabun)..."
                aria-label="Cari produk"
                className="w-full min-h-[48px] pl-12 pr-4 rounded-xl bg-kartu border border-kertas-border text-sm sm:text-base text-arang placeholder:text-abu-halus focus:outline-none focus:border-cabai focus:ring-2 focus:ring-cabai/15 shadow-xs"
              />
            </div>

            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Urutkan produk"
              className="min-h-[48px] px-3.5 rounded-xl bg-kartu border border-kertas-border text-sm font-bold text-arang focus:outline-none focus:border-cabai shadow-xs cursor-pointer"
            >
              <option value="terlaris">Urutkan: Terlaris</option>
              <option value="nama">Urutkan: Nama A–Z</option>
              <option value="termurah">Urutkan: Harga Termurah</option>
            </select>
          </div>

          {/* Alfagift-style Category Chips */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Kategori produk"
          >
            {CATEGORY_TABS.map(({ id, label, Icon }) => {
              const isSelected = activeCategory === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(id)}
                  className={`min-h-[42px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-cabai border-cabai text-white shadow-xs'
                      : 'bg-kartu border-kertas-border text-arang hover:border-cabai/45'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>{label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-kertas-hangat text-abu'
                    }`}
                  >
                    {categoryCounts[id]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-kartu border border-kertas-border rounded-2xl p-10 text-center space-y-3 shadow-xs">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-kertas-hangat text-abu-halus flex items-center justify-center">
                <Package className="w-6 h-6" strokeWidth={2} />
              </div>
              <p className="text-base font-bold text-arang">Produk tidak tersedia</p>
              <p className="text-sm text-abu">
                Tidak ada produk aktif yang cocok dengan filter atau pencarian saat ini.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('Semua');
                }}
                className="min-h-[42px] px-4 rounded-xl bg-kunyit hover:bg-kunyit-dark text-arang font-bold text-sm transition-colors cursor-pointer"
              >
                Tampilkan Semua Produk
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {filteredProducts.map((product) => {
                const inDraftQty = draftQtyMap.get(product.id) ?? 0;
                const remainingStock = Math.max(0, (product.stock ?? 0) - inDraftQty);

                return (
                  <article
                    key={product.id}
                    className={`group bg-kartu rounded-2xl border overflow-hidden flex flex-col justify-between shadow-xs transition-all ${
                      inDraftQty > 0
                        ? 'border-cabai ring-2 ring-cabai/15'
                        : 'border-kertas-border hover:border-cabai/45 hover:shadow-sm'
                    }`}
                  >
                    {/* Clickable Product Image & Title */}
                    <button
                      type="button"
                      onClick={() => openDetailModal(product)}
                      className="text-left flex flex-col flex-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-cabai"
                    >
                      <div className="relative aspect-square w-full bg-[#FAF6EE] border-b border-kertas-border/60 overflow-hidden flex items-center justify-center">
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-200"
                        />

                        {/* Badges */}
                        {product.isPopular && (
                          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-kunyit text-arang text-[10px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1 shadow-xs">
                            <Flame className="w-3 h-3" strokeWidth={2.5} />
                            Terlaris
                          </span>
                        )}

                        {inDraftQty > 0 && (
                          <span className="absolute top-2.5 right-2.5 min-w-[28px] h-7 px-2 rounded-full bg-cabai text-white text-xs font-extrabold inline-flex items-center justify-center tabular-nums shadow-xs">
                            {inDraftQty}×
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 pb-2 space-y-1 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="text-[11px] font-bold text-abu block truncate">
                            {product.category} · {product.unit}
                          </span>
                          <h3 className="mt-0.5 text-sm font-bold text-arang line-clamp-2 leading-snug min-h-[2.4rem]">
                            {product.name}
                          </h3>
                        </div>

                        <p className="pt-1 text-base sm:text-lg font-extrabold text-cabai tabular-nums">
                          {formatRp(product.price)}
                        </p>
                        <p className={`text-xs font-bold tabular-nums ${remainingStock === 0 ? 'text-cabai' : 'text-abu'}`}>
                          {remainingStock === 0 ? 'Stok habis' : `Sisa ${remainingStock}`}
                        </p>
                      </div>
                    </button>

                    {/* Alfagift-style + Keranjang / Inline Stepper */}
                    <div className="px-3.5 pb-3.5 pt-1">
                      {inDraftQty === 0 ? (
                        <button
                          type="button"
                          disabled={remainingStock === 0}
                          onClick={() => handleQuickAdd(product, 1)}
                          className="w-full min-h-[40px] px-3 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
                        >
                          <Plus className="w-4 h-4" strokeWidth={2.5} />
                          Keranjang
                        </button>
                      ) : (
                        <div className="w-full min-h-[40px] rounded-xl bg-cabai-soft/55 border border-cabai/30 p-1 flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              handleStepQty(product.id, -1, inDraftQty)
                            }
                            aria-label={`Kurangi ${product.name}`}
                            className="w-8 h-8 rounded-lg bg-kartu text-cabai border border-cabai/25 inline-flex items-center justify-center hover:bg-white active:scale-95 transition-all cursor-pointer"
                          >
                            <Minus className="w-4 h-4" strokeWidth={2.5} />
                          </button>
                          <span className="font-extrabold text-sm text-cabai tabular-nums">
                            {inDraftQty}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleStepQty(product.id, 1, inDraftQty)
                            }
                            aria-label={`Tambah ${product.name}`}
                            className="w-8 h-8 rounded-lg bg-cabai text-white inline-flex items-center justify-center hover:bg-cabai-dark active:scale-95 transition-all cursor-pointer"
                          >
                            <Plus className="w-4 h-4" strokeWidth={2.5} />
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Keranjang Belanja Sementara (D3) */}
        <section
          ref={cartPanelRef}
          aria-label="Keranjang belanja sementara"
          className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-kertas-border">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-cabai" strokeWidth={2} />
              <h2 className="text-lg font-bold text-arang">Keranjang</h2>
            </div>
            <div className="flex items-center gap-2">
              {draft.items.length > 0 && <StatusBadge status="belum_dibayar" />}
              <span className="px-2.5 py-1 rounded-full bg-kertas-hangat text-arang text-xs font-bold tabular-nums">
                {totalItems} item
              </span>
            </div>
          </div>

          {draft.items.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-kertas-hangat text-abu-halus flex items-center justify-center">
                <ShoppingCart className="w-6 h-6" strokeWidth={2} />
              </div>
              <p className="text-base font-bold text-arang">Keranjang masih kosong</p>
              <p className="text-xs sm:text-sm text-abu">
                Pilih produk dari katalog di sebelah kiri untuk mulai menghitung belanjaan.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[390px] overflow-y-auto pr-1">
              {draft.items.map((item) => {
                const inputVal = qtyInputs[item.productId] ?? String(item.qty);
                const err = qtyErrors[item.productId];
                const remainingStock = Math.max(0, (item.stock ?? 0) - item.qty);
                return (
                  <div
                    key={item.productId}
                    className={`rounded-xl p-3 border transition-colors ${
                      err
                        ? 'bg-cabai-soft/40 border-cabai'
                        : 'bg-kertas/65 border-kertas-border'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#FAF6EE] border border-kertas-border flex items-center justify-center shrink-0 overflow-hidden">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <Package className="w-5 h-5 text-abu-halus" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-arang text-sm leading-snug line-clamp-2">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => {
                              setQtyErrors((prev) => {
                                const copy = { ...prev };
                                delete copy[item.productId];
                                return copy;
                              });
                              onRemoveItem(item.productId);
                            }}
                            aria-label={`Hapus ${item.name}`}
                            className="p-1 rounded-lg text-abu-halus hover:text-cabai hover:bg-cabai-soft/60 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={2} />
                          </button>
                        </div>

                        <p className="text-xs text-abu tabular-nums mt-0.5">
                          {formatRp(item.unitPrice)} {item.unit ? `· ${item.unit}` : ''}
                        </p>
                        <p className="text-xs text-abu tabular-nums">Sisa tersedia {remainingStock}</p>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleStepQty(item.productId, -1, item.qty)
                              }
                              aria-label={`Kurangi jumlah ${item.name}`}
                              className="w-8 h-8 rounded-lg bg-kartu border border-kertas-border text-arang inline-flex items-center justify-center hover:bg-kertas-hangat active:scale-95 transition-all cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" strokeWidth={2.25} />
                            </button>

                            <input
                              type="number"
                              inputMode="numeric"
                              aria-label={`Jumlah ${item.name}`}
                              value={inputVal}
                              onChange={(e) =>
                                handleQtyTextChange(item.productId, e.target.value)
                              }
                              className={`w-12 h-8 text-center rounded-lg bg-kartu border font-bold text-sm tabular-nums focus:outline-none ${
                                err
                                  ? 'border-cabai text-cabai'
                                  : 'border-kertas-border text-arang focus:border-cabai'
                              }`}
                            />

                            <button
                              type="button"
                              disabled={remainingStock === 0}
                              onClick={() =>
                                handleStepQty(item.productId, 1, item.qty)
                              }
                              aria-label={`Tambah jumlah ${item.name}`}
                              className="w-8 h-8 rounded-lg bg-cabai text-white inline-flex items-center justify-center hover:bg-cabai-dark active:scale-95 transition-all cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" strokeWidth={2.25} />
                            </button>
                          </div>

                          <div className="text-right font-extrabold text-sm sm:text-base text-arang tabular-nums">
                            {formatRp(item.unitPrice * item.qty)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {err && (
                      <p className="mt-2 text-xs font-semibold text-cabai flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{err}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Total & Actions */}
          <div className="pt-4 border-t border-dashed border-kertas-border space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm sm:text-base font-bold text-abu">
                Total Belanja
              </span>
              <span className="text-3xl font-extrabold text-arang tabular-nums tracking-tight">
                {formatRp(totalAmount)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={draft.items.length === 0}
                onClick={() => setShowCancelDialog(true)}
                className="min-h-[46px] px-4 rounded-xl bg-kartu border-2 border-cabai text-cabai font-bold text-sm inline-flex items-center justify-center gap-1.5 hover:bg-cabai-soft/40 transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={2.25} />
                Batal
              </button>
              <button
                type="button"
                disabled={draft.items.length === 0 || hasInvalidQty}
                onClick={onProceedToPay}
                className="min-h-[46px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 shadow-xs transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <Banknote className="w-4 h-4" strokeWidth={2} />
                Bayar Tunai
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Mobile Floating Alfagift-style Checkout Bar */}
      {draft.items.length > 0 && (
        <div className="lg:hidden fixed bottom-[70px] inset-x-3 z-20 bg-cabai text-white rounded-2xl px-4 py-3 shadow-lg flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              cartPanelRef.current?.scrollIntoView({ behavior: 'smooth' })
            }
            className="text-left min-w-0 cursor-pointer"
          >
            <div className="text-xs font-semibold text-white/85">
              {totalItems} item di keranjang
            </div>
            <div className="text-lg font-extrabold tabular-nums">
              {formatRp(totalAmount)}
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                cartPanelRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
              className="min-h-[40px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs cursor-pointer"
            >
              Keranjang
            </button>
            <button
              type="button"
              disabled={hasInvalidQty}
              onClick={onProceedToPay}
              className="min-h-[40px] px-3.5 rounded-xl bg-kunyit hover:bg-kunyit-dark text-arang font-extrabold text-xs inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Banknote className="w-4 h-4" strokeWidth={2.25} />
              Bayar
            </button>
          </div>
        </div>
      )}

      {/* Modal Quick View Detail Produk ala Alfagift */}
      {detailProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/55 backdrop-blur-[1px]"
          role="presentation"
          onClick={() => setDetailProduct(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-product-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-kartu border border-kertas-border rounded-2xl overflow-hidden shadow-xl"
          >
            <div className="relative aspect-[4/3] bg-[#FAF6EE] flex items-center justify-center border-b border-kertas-border">
              <img
                src={detailProduct.image}
                alt={detailProduct.name}
                className="w-full h-full object-contain p-5"
              />
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                aria-label="Tutup detail produk"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-kartu/90 border border-kertas-border text-arang inline-flex items-center justify-center hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {detailProduct.isPopular && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-kunyit text-arang text-xs font-extrabold inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" strokeWidth={2.5} />
                  Produk Terlaris
                </span>
              )}
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-abu">
                  <span>{detailProduct.code}</span>
                  <span>·</span>
                  <span>{detailProduct.category}</span>
                  <span>·</span>
                  <span>{detailProduct.unit}</span>
                </div>
                <h3
                  id="detail-product-title"
                  className="text-xl font-extrabold text-arang"
                >
                  {detailProduct.name}
                </h3>
                <p className="text-2xl font-extrabold text-cabai tabular-nums pt-1">
                  {formatRp(detailProduct.price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl bg-kertas border border-kertas-border p-3">
                <span className="text-sm font-bold text-arang">Jumlah Beli</span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-lg bg-kartu border border-kertas-border text-arang inline-flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-extrabold text-base tabular-nums">
                    {detailQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDetailQty((q) => q + 1)}
                    className="w-9 h-9 rounded-lg bg-cabai text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleQuickAdd(detailProduct, detailQty);
                  setDetailProduct(null);
                }}
                className="w-full min-h-[48px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-base inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <Plus className="w-5 h-5" strokeWidth={2.25} />
                Tambah ke Keranjang ({formatRp(detailProduct.price * detailQty)})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Pembatalan Transaksi (FR-02.9) */}
      {showCancelDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/50 backdrop-blur-[1px]"
          role="presentation"
          onClick={() => setShowCancelDialog(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cancel-tx-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-kartu border border-kertas-border rounded-2xl p-6 shadow-xl space-y-4"
          >
            <div className="space-y-1.5">
              <h3 id="cancel-tx-title" className="text-xl font-bold text-arang">
                Batalkan Transaksi?
              </h3>
              <p className="text-sm text-abu">
                Daftar belanja sementara akan dikosongkan dan tidak dicatat ke rekap barang
                keluar maupun uang masuk.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCancelDialog(false)}
                className="min-h-[44px] px-4 rounded-xl bg-kertas-hangat text-arang font-semibold text-sm hover:bg-kertas-border/70 transition-colors cursor-pointer"
              >
                Lanjut Belanja
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="min-h-[44px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
