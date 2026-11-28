import React, { useMemo, useState } from 'react';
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
    // Kode baru tidak boleh memakai kode yang masih dipakai, termasuk setelah penghapusan.
    const usedCodes = new Set(products.map((p) => p.code));
    let nextNumber = products.length + 1;
    while (usedCodes.has(`PRD-${String(nextNumber).padStart(3, '0')}`)) {
      nextNumber += 1;
    }
    const nextCode =
      editingProduct?.code ?? `PRD-${String(nextNumber).padStart(3, '0')}`;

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

  const statusTabs = [
    { id: 'semua' as const, label: 'Semua', count: counts.total },
    { id: 'aktif' as const, label: 'Aktif', count: counts.active },
    { id: 'nonaktif' as const, label: 'Nonaktif', count: counts.inactive },
  ];

  return (
    <div className="space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 rule-b pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-arang">Produk &amp; harga</h1>
          <p className="meta mt-1">
            Perubahan harga berlaku untuk transaksi berikutnya; struk lama tetap utuh.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="btn btn-solid press min-h-[44px] shrink-0"
        >
          Tambah produk
        </button>
      </header>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama atau kode produk"
          aria-label="Cari produk"
          className="field min-h-[42px] px-3 text-sm flex-1 min-w-0"
        />
        <div className="tabbar shrink-0" role="group" aria-label="Filter status produk">
          {statusTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              aria-pressed={statusFilter === tab.id}
              className={`tab ${statusFilter === tab.id ? 'is-active' : 'text-abu'}`}
            >
              {tab.label}
              <span className="tab-count">{tab.count}</span>
            </button>
          ))}
        </div>
      </div>

      <section aria-label="Daftar produk">
        <h2 className="section-title mb-2">Daftar produk</h2>

        {/* Etalase produk: foto besar, empat per baris di layar lebar. */}
        {filteredProducts.length === 0 ? (
          <div className="rule-dashed py-10 text-center">
            <p className="font-semibold text-arang">Tidak ada produk yang cocok.</p>
            <p className="text-xs text-abu mt-1">Ubah kata kunci atau tambah produk baru.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 mt-3">
            {filteredProducts.map((product) => {
              const soldCount = soldQtyByProductId.get(product.id) ?? 0;
              return (
                <div className="product-card" key={product.id}>
                  <div className="product-photo relative">
                    <img
                      src={product.image}
                      alt=""
                      className={product.active ? '' : 'opacity-45 grayscale'}
                    />
                    <span
                      className={`absolute left-2 top-2 border-l-2 pl-1.5 text-[11px] font-bold ${
                        product.active ? 'status-ok' : 'text-abu'
                      }`}
                    >
                      {product.active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-3 sm:p-3.5">
                    <div className="min-w-0">
                      <p
                        className={`product-name line-clamp-2 ${
                          product.active ? '' : 'text-abu line-through'
                        }`}
                      >
                        {product.name}
                      </p>
                      <p className="meta meta-mono mt-1 truncate">
                        {product.code} · {product.category} · {product.unit}
                        {soldCount > 0 ? ` · Terjual ${soldCount}×` : ''}
                      </p>
                      <p
                        className={`meta-mono mt-1 text-xs font-semibold ${
                          (product.stock ?? 0) === 0 ? 'text-cabai' : 'text-abu'
                        }`}
                      >
                        {(product.stock ?? 0) === 0
                          ? 'Stok habis'
                          : `Sisa stok ${product.stock}`}
                      </p>
                    </div>

                    <p className="product-price">{formatRp(product.price)}</p>

                    <div className="flex gap-2 mt-auto pt-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="btn btn-outline press flex-1 min-h-[44px]"
                      >
                        Ubah
                      </button>
                      {product.active ? (
                        <button
                          type="button"
                          onClick={() => setTargetDeleteProduct(product)}
                          className="btn btn-quiet press flex-1 min-h-[44px]"
                        >
                          Hapus
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onReactivateProduct(product.id)}
                          className="btn btn-quiet press flex-1 min-h-[44px]"
                        >
                          Aktifkan lagi
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Tambah / Ubah Produk (FR-01.2, FR-01.3, FR-01.5, FR-01.6, FR-01.7) */}
      {isFormModalOpen && (
        <div
          className="sheet-backdrop"
          role="presentation"
          onClick={() => setIsFormModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
            onClick={(e) => e.stopPropagation()}
            className="sheet sheet-enter p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3 rule-b pb-3">
              <div>
                <h2 id="product-form-title" className="text-lg font-semibold text-arang">
                  {pendingConfirmSave
                    ? 'Konfirmasi simpan produk'
                    : editingProduct
                      ? 'Ubah data produk'
                      : 'Tambah produk baru'}
                </h2>
                <p className="text-xs text-abu mt-1">
                  {pendingConfirmSave
                    ? 'Periksa kembali data sebelum disimpan.'
                    : 'Nama, harga jual, kategori, kemasan, dan gambar tampilan.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                className="link-action shrink-0"
              >
                Tutup
              </button>
            </div>

            {pendingConfirmSave ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 rule-b pb-4">
                  <div className="thumb">
                    <img src={pendingConfirmSave.image} alt="" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-abu">
                      {pendingConfirmSave.category} · {pendingConfirmSave.unit}
                    </p>
                    <p className="font-semibold text-arang truncate">
                      {pendingConfirmSave.name}
                    </p>
                    <p className="figure-sm amount mt-1">{formatRp(pendingConfirmSave.price)}</p>
                    <p className="meta mt-1">Stok tersedia {pendingConfirmSave.stock}</p>
                  </div>
                </div>

                {editingProduct && editingProduct.price !== pendingConfirmSave.price && (
                  <p className="draft-mark pl-3 text-sm text-kunyit-ink">
                    Perubahan harga hanya berlaku untuk transaksi berikutnya. Transaksi lama yang
                    sudah selesai tidak berubah.
                  </p>
                )}

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPendingConfirmSave(null)}
                    className="btn btn-quiet"
                  >
                    Perbaiki
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFormModalOpen(false)}
                    className="btn btn-quiet"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSave}
                    className="btn btn-solid press"
                  >
                    Ya, simpan
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleValidateForm} className="space-y-4">
                <div>
                  <label htmlFor="produk-nama" className="block text-sm font-semibold text-arang mb-1">
                    Nama produk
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
                    className="field min-h-[42px] px-3 text-sm"
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-xs text-cabai">{formErrors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="produk-harga" className="block text-sm font-semibold text-arang mb-1">
                      Harga jual (Rp)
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
                      className="field amount min-h-[42px] px-3 text-base"
                    />
                    {formErrors.price && (
                      <p className="mt-1 text-xs text-cabai">{formErrors.price}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="produk-kategori" className="block text-sm font-semibold text-arang mb-1">
                      Kategori
                    </label>
                    <select
                      id="produk-kategori"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                      className="field min-h-[42px] px-3 text-sm"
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
                  <label htmlFor="produk-stok" className="block text-sm font-semibold text-arang mb-1">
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
                    placeholder="Contoh: 24"
                    className="field amount min-h-[42px] px-3 text-base"
                  />
                  {formErrors.stock && (
                    <p className="mt-1 text-xs text-cabai">{formErrors.stock}</p>
                  )}
                  <p className="meta mt-1">
                    Stok berkurang otomatis setelah pembayaran tunai selesai.
                  </p>
                </div>

                <div>
                  <label htmlFor="produk-satuan" className="block text-sm font-semibold text-arang mb-1">
                    Kemasan / satuan
                  </label>
                  <input
                    id="produk-satuan"
                    type="text"
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    placeholder="Contoh: Bungkus 85g / Botol 600ml"
                    className="field min-h-[42px] px-3 text-sm"
                  />
                </div>

                <div>
                  <span className="block text-sm font-semibold text-arang mb-2">
                    Gambar produk
                  </span>
                  <div className="grid grid-cols-6 gap-2">
                    {IMAGE_PRESETS.map((preset, idx) => {
                      const active = formImage === preset.src;
                      return (
                        <button
                          key={`${preset.src}-${idx}`}
                          type="button"
                          onClick={() => setFormImage(preset.src)}
                          title={preset.label}
                          aria-label={`Gambar ${preset.label}`}
                          aria-pressed={active}
                          className={`thumb ${active ? 'border-cabai' : 'hover:border-abu'}`}
                        >
                          <img src={preset.src} alt="" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsFormModalOpen(false)}
                    className="btn btn-quiet"
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn btn-solid press">
                    Lanjut simpan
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
          className="sheet-backdrop"
          role="presentation"
          onClick={() => setTargetDeleteProduct(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            onClick={(e) => e.stopPropagation()}
            className="sheet sheet-enter p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="delete-product-title" className="text-lg font-semibold text-arang">
                {targetSoldCount > 0 ? 'Nonaktifkan produk?' : 'Hapus produk?'}
              </h2>
              <button
                type="button"
                onClick={() => setTargetDeleteProduct(null)}
                className="link-action shrink-0"
              >
                Tutup
              </button>
            </div>

            <p className="text-sm text-abu">
              {targetSoldCount > 0 ? (
                <>
                  <span className="font-semibold text-arang">{targetDeleteProduct.name}</span>{' '}
                  terjual {targetSoldCount} unit. Sesuai aturan warung (AB-07), produk akan
                  dinonaktifkan agar tidak muncul di transaksi baru; riwayat lama tetap utuh.
                </>
              ) : (
                <>
                  <span className="font-semibold text-arang">{targetDeleteProduct.name}</span>{' '}
                  belum pernah terjual dan akan dihapus permanen dari daftar produk.
                </>
              )}
            </p>

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTargetDeleteProduct(null)}
                className="btn btn-quiet"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteOrDeactivateProduct(targetDeleteProduct.id, targetSoldCount > 0);
                  setTargetDeleteProduct(null);
                }}
                className="btn btn-solid press"
              >
                {targetSoldCount > 0 ? 'Ya, nonaktifkan' : 'Ya, hapus permanen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
