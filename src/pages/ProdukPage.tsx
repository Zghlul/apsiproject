import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, SEED_PRODUCTS } from '../data/seed';
import { Product, ProductCategory, Transaction } from '../types';
import { formatNumberInput, formatRp } from '../utils/format';

interface ProdukPageProps {
  products: Product[];
  transactions: Transaction[];
  onSaveProduct: (product: Product) => void;
  onDeleteOrDeactivateProduct: (productId: string, hasSoldHistory: boolean) => void;
  onReactivateProduct: (productId: string) => void;
}

const IMAGE_PRESETS = SEED_PRODUCTS.map((p) => ({
  label: p.name,
  src: p.image,
}));

export const ProdukPage: React.FC<ProdukPageProps> = ({
  products,
  transactions,
  onSaveProduct,
  onDeleteOrDeactivateProduct,
  onReactivateProduct,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'semua' | 'aktif' | 'nonaktif'>('semua');

  // Add / Edit modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formName, setFormName] = useState('');
  const [formPriceRaw, setFormPriceRaw] = useState('');
  const [formStock, setFormStock] = useState('0');
  const [formCategory, setFormCategory] = useState<ProductCategory>('Sembako');
  const [formUnit, setFormUnit] = useState('Satuan');
  const [formImage, setFormImage] = useState('/images/products/minyak-goreng.jpg');
  const [formErrors, setFormErrors] = useState<{ name?: string; price?: string; stock?: string }>({});
  const [pendingConfirmSave, setPendingConfirmSave] = useState<{
    name: string;
    price: number;
    stock: number;
    category: ProductCategory;
    unit: string;
    image: string;
  } | null>(null);

  // Delete / Deactivate confirmation modal
  const [targetDeleteProduct, setTargetDeleteProduct] = useState<Product | null>(null);

  // Compute sold quantity per product from D2 (AB-07 / FR-01.4)
  const soldQtyByProductId = useMemo(() => {
    const map = new Map<string, number>();
    transactions.forEach((tx) => {
      tx.items.forEach((item) => {
        map.set(item.productId, (map.get(item.productId) ?? 0) + item.qty);
      });
    });
    return map;
  }, [transactions]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter === 'aktif' && !p.active) return false;
      if (statusFilter === 'nonaktif' && p.active) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.code.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, search, statusFilter]);

  const counts = useMemo(() => {
    const active = products.filter((p) => p.active).length;
    return { total: products.length, active, inactive: products.length - active };
  }, [products]);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormPriceRaw('');
    setFormStock('0');
    setFormCategory('Sembako');
    setFormUnit('Bungkus');
    setFormImage('/images/products/minyak-goreng.jpg');
    setFormErrors({});
    setPendingConfirmSave(null);
    setIsFormModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormPriceRaw(String(product.price));
    setFormStock(String(product.stock ?? 0));
    setFormCategory(product.category);
    setFormUnit(product.unit);
    setFormImage(product.image);
    setFormErrors({});
    setPendingConfirmSave(null);
    setIsFormModalOpen(true);
  };

  const handleValidateForm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    const parsedPrice = Number(formPriceRaw.replace(/\D/g, ''));
    const parsedStock = Number(formStock);
    const nextErrors: { name?: string; price?: string; stock?: string } = {};

    // FR-01.5: nama tidak kosong
    if (!trimmedName) {
      nextErrors.name = 'Nama produk wajib diisi.';
    } else {
      // FR-01.7: tolak nama produk yang sama dengan produk aktif lain
      const duplicate = products.find(
        (p) =>
          p.active &&
          p.id !== editingProduct?.id &&
          p.name.trim().toLowerCase() === trimmedName.toLowerCase()
      );
      if (duplicate) {
        nextErrors.name = `Nama "${duplicate.name}" sudah digunakan produk aktif lain.`;
      }
    }

    // FR-01.5: harga harus berupa angka positif (> 0)
    if (!formPriceRaw || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      nextErrors.price = 'Harga harus berupa angka positif.';
    }

    if (!/^\d+$/.test(formStock.trim()) || !Number.isSafeInteger(parsedStock) || parsedStock < 0) {
      nextErrors.stock = 'Stok harus berupa bilangan bulat 0 atau lebih.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    // FR-01.6: minta konfirmasi sebelum menyimpan
    setPendingConfirmSave({
      name: trimmedName,
      price: parsedPrice,
      stock: parsedStock,
      category: formCategory,
      unit: formUnit.trim() || 'Satuan',
      image: formImage.trim() || '/images/products/minyak-goreng.jpg',
    });
  };

  const handleConfirmSave = () => {
    if (!pendingConfirmSave) return;
    const now = new Date().toISOString();
    const nextCode =
      editingProduct?.code ??
      `PRD-${String(products.length + 1).padStart(3, '0')}`;

    onSaveProduct({
      id: editingProduct ? editingProduct.id : `p-${Date.now()}`,
      code: nextCode,
      name: pendingConfirmSave.name,
      price: pendingConfirmSave.price,
      stock: pendingConfirmSave.stock,
      category: pendingConfirmSave.category,
      unit: pendingConfirmSave.unit,
      image: pendingConfirmSave.image,
      isPopular: editingProduct?.isPopular ?? false,
      active: editingProduct ? editingProduct.active : true,
      createdAt: editingProduct ? editingProduct.createdAt : now,
      updatedAt: now,
    });

    setPendingConfirmSave(null);
    setIsFormModalOpen(false);
  };

  const targetSoldCount = targetDeleteProduct
    ? soldQtyByProductId.get(targetDeleteProduct.id) ?? 0
    : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-arang tracking-tight">
            Kelola Data Produk &amp; Harga
          </h1>
          <p className="text-sm text-abu">
            Perubahan harga hanya berlaku untuk transaksi baru; transaksi final lama tidak berubah
            (AB-08).
          </p>
        </div>

        {/* Tombol Kunyit "Tambah Produk" persis dari asset desain */}
        <button
          type="button"
          onClick={openAddModal}
          className="min-h-[48px] px-5 rounded-xl bg-kunyit hover:bg-kunyit-dark text-arang font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" strokeWidth={2.25} />
          Tambah Produk
        </button>
      </div>

      {/* Search & Filter Tabs */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search
            className="w-5 h-5 text-abu-halus absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={2}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau kode produk..."
            aria-label="Cari produk"
            className="w-full min-h-[48px] pl-12 pr-4 rounded-xl bg-kartu border border-kertas-border text-base text-arang placeholder:text-abu-halus focus:outline-none focus:border-cabai focus:ring-2 focus:ring-cabai/15 shadow-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-kartu border border-kertas-border rounded-xl p-1 shadow-xs">
          {(
            [
              { id: 'semua', label: `Semua (${counts.total})` },
              { id: 'aktif', label: `Aktif (${counts.active})` },
              { id: 'nonaktif', label: `Nonaktif (${counts.inactive})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-cabai text-white'
                  : 'text-abu hover:text-arang'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product List */}
      {filteredProducts.length === 0 ? (
        <div className="bg-kartu border border-kertas-border rounded-2xl p-10 text-center space-y-2 shadow-xs">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-kertas-hangat text-abu-halus flex items-center justify-center">
            <Package className="w-6 h-6" strokeWidth={2} />
          </div>
          <p className="text-base font-bold text-arang">Tidak ada produk yang cocok</p>
          <p className="text-sm text-abu">
            Ubah kata kunci pencarian atau tambah produk baru dengan tombol Kunyit di atas.
          </p>
        </div>
      ) : (
        <div className="bg-kartu border border-kertas-border rounded-2xl divide-y divide-kertas-border shadow-xs overflow-hidden">
          {filteredProducts.map((product) => {
            const soldCount = soldQtyByProductId.get(product.id) ?? 0;
            return (
              <div
                key={product.id}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-kertas/45 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div className="w-16 h-16 rounded-xl bg-[#FAF6EE] border border-kertas-border flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className={`w-full h-full object-contain p-1.5 ${
                        product.active ? '' : 'opacity-45 grayscale'
                      }`}
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-abu-halus">
                        {product.code}
                      </span>
                      <span className="text-xs font-semibold text-abu">
                        · {product.category} ({product.unit})
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          product.active
                            ? 'bg-daun-soft text-daun'
                            : 'bg-kertas-hangat text-abu'
                        }`}
                      >
                        {product.active ? 'Aktif' : 'Nonaktif'}
                      </span>
                      {soldCount > 0 && (
                        <span className="text-xs font-medium text-abu tabular-nums">
                          · Terjual {soldCount}×
                        </span>
                      )}
                    </div>

                    <h2
                      className={`text-base sm:text-lg font-bold truncate ${
                        product.active ? 'text-arang' : 'text-abu-halus line-through'
                      }`}
                    >
                      {product.name}
                    </h2>

                    <p className="text-lg sm:text-xl font-extrabold text-cabai tabular-nums">
                      {formatRp(product.price)}
                    </p>
                    <p className={`text-xs font-bold tabular-nums ${(product.stock ?? 0) === 0 ? 'text-cabai' : 'text-abu'}`}>
                      {(product.stock ?? 0) === 0 ? 'Stok habis' : `Sisa stok ${product.stock}`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(product)}
                    className="min-h-[42px] px-3.5 rounded-xl bg-kertas border border-kertas-border hover:border-arang/40 text-arang font-bold text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" strokeWidth={2} />
                    Ubah
                  </button>

                  {product.active ? (
                    <button
                      type="button"
                      onClick={() => setTargetDeleteProduct(product)}
                      className="min-h-[42px] px-3.5 rounded-xl bg-kartu border border-cabai text-cabai hover:bg-cabai-soft/40 font-bold text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={2} />
                      Hapus
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onReactivateProduct(product.id)}
                      className="min-h-[42px] px-3.5 rounded-xl bg-daun-soft text-daun hover:brightness-95 font-bold text-sm inline-flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" strokeWidth={2} />
                      Aktifkan Lagi
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Ubah Produk (FR-01.2, FR-01.3, FR-01.5, FR-01.6, FR-01.7) */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/50 backdrop-blur-[1px]"
          role="presentation"
          onClick={() => setIsFormModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-kartu border border-kertas-border rounded-2xl p-6 shadow-xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="product-form-title" className="text-xl font-extrabold text-arang">
                  {pendingConfirmSave
                    ? 'Konfirmasi Simpan Produk'
                    : editingProduct
                      ? 'Ubah Data Produk'
                      : 'Tambah Produk Baru'}
                </h2>
                <p className="text-xs text-abu mt-0.5">
                  {pendingConfirmSave
                    ? 'Periksa kembali data produk sebelum disimpan.'
                    : 'Isi nama produk, harga jual, kategori, dan pilih gambar tampilan.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                aria-label="Tutup"
                className="p-1.5 rounded-lg text-abu hover:bg-kertas-hangat cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {pendingConfirmSave ? (
              <div className="space-y-5">
                <div className="rounded-xl bg-kertas border border-kertas-border p-4 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-[#FAF6EE] border border-kertas-border flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={pendingConfirmSave.image}
                      alt={pendingConfirmSave.name}
                      className="w-full h-full object-contain p-1.5"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-xs font-bold text-abu">
                      {pendingConfirmSave.category} · {pendingConfirmSave.unit}
                    </p>
                    <p className="font-bold text-arang text-base truncate">
                      {pendingConfirmSave.name}
                    </p>
                    <p className="text-xl font-extrabold text-cabai tabular-nums">
                      {formatRp(pendingConfirmSave.price)}
                    </p>
                    <p className="text-xs font-bold text-abu">Stok tersedia {pendingConfirmSave.stock}</p>
                  </div>
                </div>

                {editingProduct && editingProduct.price !== pendingConfirmSave.price && (
                  <p className="text-xs text-abu bg-kunyit-soft/70 text-kunyit-ink rounded-xl p-3 font-medium">
                    Perubahan harga ini hanya berlaku untuk transaksi berikutnya. Transaksi lama
                    yang sudah selesai tidak berubah.
                  </p>
                )}

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setPendingConfirmSave(null)}
                    className="min-h-[44px] px-4 rounded-xl bg-kertas-hangat text-arang font-bold text-sm cursor-pointer"
                  >
                    Perbaiki
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFormModalOpen(false)}
                    className="min-h-[44px] px-4 rounded-xl bg-kartu border border-cabai text-cabai font-bold text-sm cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSave}
                    className="min-h-[44px] px-5 rounded-xl bg-daun hover:bg-daun-dark text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" strokeWidth={2.5} />
                    Ya, Simpan
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleValidateForm} className="space-y-4">
                <div>
                  <label
                    htmlFor="produk-nama"
                    className="block text-sm font-bold text-arang mb-1.5"
                  >
                    Nama Produk
                  </label>
                  <input
                    id="produk-nama"
                    type="text"
                    value={formName}
                    onChange={(e) => {
                      setFormName(e.target.value);
                      setFormErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Contoh: Minyak Goreng 1L"
                    className={`w-full min-h-[48px] px-4 rounded-xl bg-kartu border-2 text-base text-arang focus:outline-none ${
                      formErrors.name
                        ? 'border-cabai'
                        : 'border-kertas-border focus:border-cabai'
                    }`}
                  />
                  {formErrors.name && (
                    <p className="mt-1.5 text-xs font-semibold text-cabai flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{formErrors.name}</span>
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="produk-harga"
                      className="block text-sm font-bold text-arang mb-1.5"
                    >
                      Harga Jual (Rp)
                    </label>
                    <input
                      id="produk-harga"
                      type="text"
                      inputMode="numeric"
                      value={formPriceRaw ? formatNumberInput(Number(formPriceRaw)) : ''}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '');
                        setFormPriceRaw(digits.slice(0, 9));
                        setFormErrors((prev) => ({ ...prev, price: undefined }));
                      }}
                      placeholder="Contoh: 18.500"
                      className={`w-full min-h-[48px] px-4 rounded-xl bg-kartu border-2 text-lg font-extrabold text-arang tabular-nums focus:outline-none ${
                        formErrors.price
                          ? 'border-cabai'
                          : 'border-kertas-border focus:border-cabai'
                      }`}
                    />
                    {formErrors.price && (
                      <p className="mt-1.5 text-xs font-semibold text-cabai flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{formErrors.price}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="produk-kategori"
                      className="block text-sm font-bold text-arang mb-1.5"
                    >
                      Kategori Katalog
                    </label>
                    <select
                      id="produk-kategori"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                      className="w-full min-h-[48px] px-3.5 rounded-xl bg-kartu border-2 border-kertas-border text-sm font-bold text-arang focus:outline-none focus:border-cabai"
                    >
                      {PRODUCT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="produk-stok" className="block text-sm font-bold text-arang mb-1.5">
                    Stok tersedia
                  </label>
                  <input
                    id="produk-stok"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={formStock}
                    onChange={(e) => {
                      setFormStock(e.target.value);
                      setFormErrors((prev) => ({ ...prev, stock: undefined }));
                    }}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-kartu border-2 border-kertas-border text-base font-bold text-arang focus:outline-none focus:border-cabai"
                  />
                  {formErrors.stock && <p className="mt-1.5 text-xs font-semibold text-cabai">{formErrors.stock}</p>}
                  <p className="text-xs text-abu mt-1">Stok berkurang otomatis setelah pembayaran tunai selesai.</p>
                </div>

                <div>
                  <label
                    htmlFor="produk-satuan"
                    className="block text-sm font-bold text-arang mb-1.5"
                  >
                    Kemasan / Satuan
                  </label>
                  <input
                    id="produk-satuan"
                    type="text"
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    placeholder="Contoh: Bungkus 85g / Botol 600ml"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-kartu border-2 border-kertas-border text-sm text-arang focus:outline-none focus:border-cabai"
                  />
                </div>

                {/* Pilihan Gambar Produk */}
                <div>
                  <span className="block text-sm font-bold text-arang mb-2">
                    Pilih Gambar Produk
                  </span>
                  <div className="grid grid-cols-6 gap-2">
                    {IMAGE_PRESETS.map((preset) => {
                      const active = formImage === preset.src;
                      return (
                        <button
                          key={preset.src}
                          type="button"
                          onClick={() => setFormImage(preset.src)}
                          title={preset.label}
                          className={`aspect-square rounded-xl bg-[#FAF6EE] border-2 p-1 overflow-hidden transition-all cursor-pointer ${
                            active
                              ? 'border-cabai ring-2 ring-cabai/20'
                              : 'border-kertas-border hover:border-cabai/50'
                          }`}
                        >
                          <img
                            src={preset.src}
                            alt={preset.label}
                            className="w-full h-full object-contain"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsFormModalOpen(false)}
                    className="min-h-[46px] px-4 rounded-xl bg-kartu border-2 border-cabai text-cabai font-bold text-sm hover:bg-cabai-soft/40 transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="min-h-[46px] px-5 rounded-xl bg-kunyit hover:bg-kunyit-dark text-arang font-bold text-sm transition-colors cursor-pointer"
                  >
                    Lanjut Simpan
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal Hapus / Nonaktifkan Produk (FR-01.4, AB-07, TC-04) */}
      {targetDeleteProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/50 backdrop-blur-[1px]"
          role="presentation"
          onClick={() => setTargetDeleteProduct(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-kartu border border-kertas-border rounded-2xl p-6 shadow-xl space-y-4"
          >
            <div className="space-y-1.5">
              <h3 id="delete-product-title" className="text-xl font-extrabold text-arang">
                {targetSoldCount > 0 ? 'Nonaktifkan Produk?' : 'Hapus Produk?'}
              </h3>
              {targetSoldCount > 0 ? (
                <p className="text-sm text-abu">
                  Produk <span className="font-bold text-arang">{targetDeleteProduct.name}</span>{' '}
                  pernah terjual sebanyak{' '}
                  <span className="font-bold text-arang">{targetSoldCount} unit</span>. Sesuai
                  aturan warung (AB-07), produk akan{' '}
                  <span className="font-bold text-cabai">dinonaktifkan</span> agar tidak muncul di
                  transaksi baru sementara riwayat transaksi lama tetap utuh.
                </p>
              ) : (
                <p className="text-sm text-abu">
                  Produk <span className="font-bold text-arang">{targetDeleteProduct.name}</span>{' '}
                  belum pernah terjual dan akan dihapus permanen dari daftar produk.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setTargetDeleteProduct(null)}
                className="min-h-[44px] px-4 rounded-xl bg-kertas-hangat text-arang font-bold text-sm cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteOrDeactivateProduct(targetDeleteProduct.id, targetSoldCount > 0);
                  setTargetDeleteProduct(null);
                }}
                className="min-h-[44px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm cursor-pointer"
              >
                {targetSoldCount > 0 ? 'Ya, Nonaktifkan' : 'Ya, Hapus Permanen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
