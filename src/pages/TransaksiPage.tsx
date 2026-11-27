import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { DraftTransaction, Product } from '../types';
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
  const [qtyInputs, setQtyInputs] = useState<Record<string, string>>({});
  const [qtyErrors, setQtyErrors] = useState<Record<string, string>>({});
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const activeProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.active) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery]);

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

    const trimmed = raw.trim();
    if (!trimmed) {
      setQtyErrors((prev) => ({
        ...prev,
        [productId]: 'Jumlah tidak boleh kosong (minimal 1).',
      }));
      return;
    }

    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      setQtyErrors((prev) => ({
        ...prev,
        [productId]: 'Jumlah harus berupa bilangan bulat lebih dari 0.',
      }));
      return;
    }

    setQtyErrors((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    onUpdateQty(productId, parsed);
  };

  const handleStepQty = (productId: string, delta: number, currentQty: number) => {
    const nextQty = currentQty + delta;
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

  const handleConfirmCancel = () => {
    setQtyInputs({});
    setQtyErrors({});
    setShowCancelDialog(false);
    onCancelTransaction();
  };

  return (
    <div className="space-y-5">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-arang tracking-tight">
            Buat Transaksi Penjualan
          </h1>
          <p className="text-sm text-abu">
            Ketuk produk di sebelah kiri untuk menambahkan ke Daftar Belanja Sementara (D3).
          </p>
        </div>
        {draft.items.length > 0 && <StatusBadge status="belum_dibayar" size="md" />}
      </div>

      {/* Main 2-Column POS Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Product Catalog (FR-02.2, FR-02.3) */}
        <section
          aria-label="Pilih produk aktif"
          className="lg:col-span-7 space-y-4"
        >
          <div className="relative">
            <Search
              className="w-5 h-5 text-abu-halus absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={2}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau kode produk..."
              aria-label="Cari produk"
              className="w-full min-h-[50px] pl-12 pr-4 rounded-xl bg-kartu border border-kertas-border text-base text-arang placeholder:text-abu-halus focus:outline-none focus:border-cabai focus:ring-2 focus:ring-cabai/15 shadow-xs"
            />
          </div>

          {activeProducts.length === 0 ? (
            <div className="bg-kartu border border-kertas-border rounded-2xl p-8 text-center space-y-3">
              <p className="text-base font-bold text-arang">Produk tidak tersedia</p>
              <p className="text-sm text-abu">
                Tidak ada produk aktif yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="min-h-[44px] px-4 rounded-xl bg-kertas-hangat text-arang font-semibold text-sm hover:bg-kertas-border/60 transition-colors cursor-pointer"
                >
                  Tampilkan Semua Produk Aktif
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeProducts.map((product) => {
                const inDraftQty = draftQtyMap.get(product.id) ?? 0;
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onAddProduct(product, 1);
                      setQtyInputs((prev) => ({
                        ...prev,
                        [product.id]: String(inDraftQty + 1),
                      }));
                      setQtyErrors((prev) => {
                        const copy = { ...prev };
                        delete copy[product.id];
                        return copy;
                      });
                    }}
                    className={`group text-left bg-kartu rounded-2xl p-4 border transition-all shadow-xs active:scale-[0.99] cursor-pointer flex items-center justify-between gap-3 ${
                      inDraftQty > 0
                        ? 'border-cabai ring-1 ring-cabai/20'
                        : 'border-kertas-border hover:border-cabai/50'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-abu-halus block">
                        {product.code}
                      </span>
                      <h3 className="text-base font-bold text-arang truncate">
                        {product.name}
                      </h3>
                      <p className="text-lg font-extrabold text-cabai tabular-nums">
                        {formatRp(product.price)}
                      </p>
                    </div>

                    {inDraftQty > 0 ? (
                      <span className="px-3 py-1.5 rounded-full bg-cabai text-white text-sm font-extrabold tabular-nums shrink-0">
                        {inDraftQty}×
                      </span>
                    ) : (
                      <span className="w-10 h-10 rounded-xl bg-kunyit text-arang inline-flex items-center justify-center shrink-0 group-hover:bg-kunyit-dark transition-colors">
                        <Plus className="w-5 h-5" strokeWidth={2.25} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Daftar Belanja Sementara D3 (FR-02.5 - FR-02.9) */}
        <section
          aria-label="Daftar belanja sementara"
          className="lg:col-span-5 lg:sticky lg:top-24 bg-kartu border border-kertas-border rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-kertas-border">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-cabai" strokeWidth={2} />
              <h2 className="text-lg font-bold text-arang">Daftar Belanja</h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-kertas-hangat text-arang text-xs font-bold tabular-nums">
              {totalItems} item
            </span>
          </div>

          {draft.items.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-kertas-hangat text-abu-halus flex items-center justify-center">
                <ShoppingCart className="w-6 h-6" strokeWidth={2} />
              </div>
              <p className="text-base font-semibold text-arang">Belum ada barang dipilih</p>
              <p className="text-sm text-abu">
                Ketuk salah satu produk di sebelah kiri untuk mulai menghitung belanjaan.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
              {draft.items.map((item) => {
                const inputVal = qtyInputs[item.productId] ?? String(item.qty);
                const err = qtyErrors[item.productId];
                return (
                  <div
                    key={item.productId}
                    className={`rounded-xl p-3.5 border transition-colors ${
                      err
                        ? 'bg-cabai-soft/40 border-cabai'
                        : 'bg-kertas/65 border-kertas-border'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-arang text-sm sm:text-base truncate">
                          {item.name}
                        </h3>
                        <p className="text-xs text-abu tabular-nums">
                          {formatRp(item.unitPrice)} / satuan
                        </p>
                      </div>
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
                        className="p-1.5 rounded-lg text-abu-halus hover:text-cabai hover:bg-cabai-soft/60 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={2} />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStepQty(item.productId, -1, item.qty)}
                          aria-label={`Kurangi jumlah ${item.name}`}
                          className="w-9 h-9 rounded-lg bg-kartu border border-kertas-border text-arang inline-flex items-center justify-center hover:bg-kertas-hangat active:scale-95 transition-all cursor-pointer"
                        >
                          <Minus className="w-4 h-4" strokeWidth={2} />
                        </button>

                        <input
                          type="number"
                          inputMode="numeric"
                          aria-label={`Jumlah ${item.name}`}
                          value={inputVal}
                          onChange={(e) => handleQtyTextChange(item.productId, e.target.value)}
                          className={`w-14 h-9 text-center rounded-lg bg-kartu border font-bold text-sm tabular-nums focus:outline-none ${
                            err
                              ? 'border-cabai text-cabai'
                              : 'border-kertas-border text-arang focus:border-cabai'
                          }`}
                        />

                        <button
                          type="button"
                          onClick={() => handleStepQty(item.productId, 1, item.qty)}
                          aria-label={`Tambah jumlah ${item.name}`}
                          className="w-9 h-9 rounded-lg bg-cabai text-white inline-flex items-center justify-center hover:bg-cabai-dark active:scale-95 transition-all cursor-pointer"
                        >
                          <Plus className="w-4 h-4" strokeWidth={2} />
                        </button>
                      </div>

                      <div className="text-right font-extrabold text-base text-arang tabular-nums">
                        {formatRp(item.unitPrice * item.qty)}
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

          {/* Total & Action Buttons */}
          <div className="pt-4 border-t border-dashed border-kertas-border space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-base font-bold text-abu">Total Belanja</span>
              <span className="text-3xl sm:text-4xl font-extrabold text-arang tabular-nums tracking-tight">
                {formatRp(totalAmount)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={draft.items.length === 0}
                onClick={() => setShowCancelDialog(true)}
                className="min-h-[48px] px-4 rounded-xl bg-kartu border-2 border-cabai text-cabai font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:bg-cabai-soft/40 transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={2.25} />
                Batal
              </button>
              <button
                type="button"
                disabled={draft.items.length === 0 || hasInvalidQty}
                onClick={onProceedToPay}
                className="min-h-[48px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-xs transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <Banknote className="w-4 h-4" strokeWidth={2} />
                Bayar Tunai
              </button>
            </div>
          </div>
        </section>
      </div>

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
