import React, { useMemo, useState } from 'react';
import { Product, ProductCategory } from '../types';
import { formatRp } from '../utils/format';

interface KelolaProdukProps {
  products: Product[];
  onSaveProduct: (product: Product) => void;
  onToggleActive: (productId: string) => void;
  onBack: () => void;
}

const CATEGORIES: ProductCategory[] = ['Sembako', 'Makanan', 'Minuman', 'Kebutuhan'];

export const KelolaProduk: React.FC<KelolaProdukProps> = ({
  products,
  onSaveProduct,
  onToggleActive,
  onBack,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'semua' | 'aktif' | 'nonaktif'>('semua');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formCategory, setFormCategory] = useState<ProductCategory>('Sembako');
  const [formStock, setFormStock] = useState('20');
  const [formActive, setFormActive] = useState(true);
  const [formError, setFormError] = useState('');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter === 'aktif' && !p.active) return false;
      if (statusFilter === 'nonaktif' && p.active) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, search, statusFilter]);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormPrice('');
    setFormCategory('Sembako');
    setFormStock('20');
    setFormActive(true);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormPrice(String(product.price));
    setFormCategory(product.category);
    setFormStock(String(product.stock));
    setFormActive(product.active);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    const parsedPrice = Number(formPrice.replace(/\D/g, ''));
    const parsedStock = Math.max(0, Number(formStock.replace(/\D/g, '') || 0));

    if (!trimmedName) {
      setFormError('Nama produk wajib diisi.');
      return;
    }
    if (!parsedPrice || parsedPrice <= 0) {
      setFormError('Harga jual harus lebih dari Rp0.');
      return;
    }

    onSaveProduct({
      id: editingProduct ? editingProduct.id : `p-${Date.now()}`,
      name: trimmedName,
      price: parsedPrice,
      category: formCategory,
      stock: parsedStock,
      active: formActive,
    });
    setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col max-w-[1040px] mx-auto">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg md:px-gutter-xl py-gutter-md flex items-center gap-gutter-md sticky top-0 z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke beranda"
          className="w-12 h-12 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface inline-flex items-center justify-center shrink-0 hover:bg-light-surface-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-headline text-headline-md text-light-on-surface leading-tight truncate">
            Kelola Produk
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
            Atur daftar barang, harga satuan, stok, dan status tampil di kasir
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="min-h-[48px] px-4 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-1.5 hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            add
          </span>
          Tambah Produk
        </button>
      </header>

      <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-md">
        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-gutter-sm items-stretch sm:items-center justify-between">
          <div className="relative flex items-center flex-1">
            <span
              className="material-symbols-outlined text-[20px] text-light-outline absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk..."
              className="w-full min-h-[48px] pl-10 pr-3.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(['semua', 'aktif', 'nonaktif'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`min-h-[44px] px-3.5 rounded-lg font-label text-label-sm capitalize transition-colors cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                {tab === 'semua' ? 'Semua' : tab === 'aktif' ? 'Aktif' : 'Nonaktif'}
              </button>
            ))}
          </div>
        </div>

        {/* Product List */}
        {filteredProducts.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Tidak ada produk yang cocok dengan pencarian.
            </p>
          </div>
        ) : (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg divide-y divide-light-outline-variant/60">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="p-gutter-md md:px-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h2
                      className={`font-title text-title-md truncate ${
                        product.active ? 'text-light-on-surface' : 'text-light-outline line-through'
                      }`}
                    >
                      {product.name}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5 text-body-sm text-light-on-surface-variant">
                    <span className="font-mono text-mono-md text-light-primary tabular-nums">
                      {formatRp(product.price)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Stok {product.stock}</span>
                    <span aria-hidden="true">·</span>
                    <span className={product.active ? 'text-success font-semibold' : 'text-light-error font-semibold'}>
                      {product.active ? 'Tampil di Kasir' : 'Disembunyikan'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-gutter-sm shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleActive(product.id)}
                    className={`min-h-[44px] px-3.5 rounded-lg border font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                      product.active
                        ? 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                        : 'bg-success-container border-success/30 text-on-success-container'
                    }`}
                  >
                    {product.active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(product)}
                    className="min-h-[44px] px-3.5 rounded-lg bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm hover:brightness-95 transition-all cursor-pointer whitespace-nowrap"
                  >
                    Ubah
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal Tambah / Ubah Produk */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/50"
          role="presentation"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-light-on-surface shadow-lg"
          >
            <h2
              id="product-modal-title"
              className="font-headline text-headline-md text-light-on-surface mb-gutter-md"
            >
              {editingProduct ? 'Ubah Produk' : 'Tambah Produk Baru'}
            </h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1">
                <label htmlFor="prod-name" className="font-label text-label-md text-light-on-surface">
                  Nama Produk
                </label>
                <input
                  id="prod-name"
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Beras Pandan Wangi 5kg"
                  className="w-full min-h-[48px] px-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="prod-price" className="font-label text-label-md text-light-on-surface">
                    Harga Jual (Rp)
                  </label>
                  <input
                    id="prod-price"
                    type="text"
                    inputMode="numeric"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value.replace(/\D/g, ''))}
                    placeholder="18500"
                    className="w-full min-h-[48px] px-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="prod-stock" className="font-label text-label-md text-light-on-surface">
                    Stok
                  </label>
                  <input
                    id="prod-stock"
                    type="text"
                    inputMode="numeric"
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value.replace(/\D/g, ''))}
                    placeholder="20"
                    className="w-full min-h-[48px] px-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="prod-category" className="font-label text-label-md text-light-on-surface">
                  Kategori
                </label>
                <select
                  id="prod-category"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                  className="w-full min-h-[48px] px-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2.5 min-h-[44px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formActive}
                  onChange={(e) => setFormActive(e.target.checked)}
                  className="w-5 h-5 rounded accent-light-primary"
                />
                <span className="font-body text-body-md text-light-on-surface">
                  Tampilkan produk di layar Transaksi Baru
                </span>
              </label>

              {formError && (
                <p className="font-body text-body-sm text-light-error">{formError}</p>
              )}

              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[48px] px-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-md cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
                >
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
