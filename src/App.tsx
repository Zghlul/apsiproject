import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { BerandaPage } from './pages/BerandaPage';
import { PembayaranPage } from './pages/PembayaranPage';
import { ProdukPage } from './pages/ProdukPage';
import { RekapPage } from './pages/RekapPage';
import { RiwayatPage } from './pages/RiwayatPage';
import { StrukPage } from './pages/StrukPage';
import { TransaksiPage } from './pages/TransaksiPage';
import { api, Bootstrap } from './api';
import { AppPage, Transaction } from './types';

const message = (error: unknown) => (error instanceof Error ? error.message : 'Terjadi kesalahan.');

export default function App() {
  const [page, setPage] = useState<AppPage>('transaksi');
  const [data, setData] = useState<Bootstrap | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.bootstrap()
      .then(setData)
      .catch((e) => setError(message(e)));
  }, []);

  const guard = async (action: () => Promise<void>) => {
    try {
      await action();
      setError(null);
    } catch (e) {
      setError(message(e));
    }
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-kertas text-arang">
        {error ? <p role="alert" className="font-bold">{error}</p> : <p className="font-bold">Memuat data warung…</p>}
      </div>
    );
  }

  const { products, draft, transactions } = data;
  const draftItemCount = draft.items.reduce((sum, item) => sum + item.qty, 0);

  const handleAddProductToDraft = (productId: string, qty = 1) =>
    guard(async () => {
      setDraft(await api.addItem(productId, qty));
    });

  const handleUpdateDraftQty = (productId: string, nextQty: number) =>
    guard(async () => {
      if (nextQty < 1) {
        setDraft(await api.removeItem(productId));
        return;
      }
      setDraft(await api.updateItem(productId, nextQty));
    });

  const handleRemoveDraftItem = (productId: string) =>
    guard(async () => {
      setDraft(await api.removeItem(productId));
    });

  const handleCancelDraft = () =>
    guard(async () => {
      setDraft(await api.cancel());
    });

  const handleCompletePayment = (amountPaid: number) =>
    guard(async () => {
      const transaction = await api.pay(amountPaid);
      setData((prev) => prev && {
        ...prev,
        transactions: [transaction, ...prev.transactions],
        draft: { items: [], updatedAt: null },
      });
      setActiveReceipt(transaction);
      setPage('struk');
    });

  const handleSaveProduct = (updated: (typeof products)[number]) =>
    guard(async () => {
      const exists = products.some((p) => p.id === updated.id);
      const saved = exists
        ? await api.updateProduct(updated.id, updated)
        : await api.saveProduct(updated);
      setData((prev) => prev && {
        ...prev,
        products: exists
          ? prev.products.map((p) => (p.id === saved.id ? saved : p))
          : [saved, ...prev.products],
      });
    });

  const handleDeleteOrDeactivateProduct = (productId: string) =>
    guard(async () => {
      const result = await api.deleteProduct(productId);
      setData((prev) => prev && {
        ...prev,
        products: result.deleted
          ? prev.products.filter((p) => p.id !== productId)
          : prev.products.map((p) => (p.id === productId ? { ...p, active: false } : p)),
      });
    });

  const handleReactivateProduct = (productId: string) =>
    guard(async () => {
      const saved = await api.activateProduct(productId);
      setData((prev) => prev && {
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? saved : p)),
      });
    });

  const setDraft = (next: Bootstrap['draft']) =>
    setData((prev) => prev && { ...prev, draft: next });

  return (
    <AppShell currentPage={page} draftItemCount={draftItemCount} onNavigate={setPage}>
      {error && (
        <div role="alert" className="mb-5 rounded-xl border-2 border-cabai bg-cabai-soft px-4 py-3 text-sm font-bold text-cabai">
          {error}
        </div>
      )}

      {page === 'beranda' && (
        <BerandaPage
          products={products}
          draft={draft}
          transactions={transactions}
          onNavigate={setPage}
          onViewReceipt={(tx) => { setActiveReceipt(tx); setPage('struk'); }}
        />
      )}

      {page === 'transaksi' && (
        <TransaksiPage
          products={products}
          draft={draft}
          onAddProduct={(product, qty) => handleAddProductToDraft(product.id, qty)}
          onUpdateQty={handleUpdateDraftQty}
          onRemoveItem={handleRemoveDraftItem}
          onCancelTransaction={handleCancelDraft}
          onProceedToPay={() => setPage('pembayaran')}
        />
      )}

      {page === 'pembayaran' && (
        <PembayaranPage
          draft={draft}
          onBackToDraft={() => setPage('transaksi')}
          onCompletePayment={handleCompletePayment}
        />
      )}

      {page === 'struk' && activeReceipt && (
        <StrukPage
          transaction={activeReceipt}
          onNewTransaction={() => setPage('transaksi')}
          onBackToHistory={() => setPage('riwayat')}
        />
      )}

      {page === 'produk' && (
        <ProdukPage
          products={products}
          transactions={transactions}
          onSaveProduct={handleSaveProduct}
          onDeleteOrDeactivateProduct={handleDeleteOrDeactivateProduct}
          onReactivateProduct={handleReactivateProduct}
        />
      )}

      {page === 'rekap' && <RekapPage />}

      {page === 'riwayat' && (
        <RiwayatPage onViewReceipt={(tx) => { setActiveReceipt(tx); setPage('struk'); }} />
      )}
    </AppShell>
  );
}
