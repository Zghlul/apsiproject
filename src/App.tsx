import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { BerandaPage } from './pages/BerandaPage';
import { PembayaranPage } from './pages/PembayaranPage';
import { ProdukPage } from './pages/ProdukPage';
import { RekapPage } from './pages/RekapPage';
import { RiwayatPage } from './pages/RiwayatPage';
import { StrukPage } from './pages/StrukPage';
import { TransaksiPage } from './pages/TransaksiPage';
import {
  loadDraft,
  loadProducts,
  loadTransactions,
  saveDraft,
  saveProducts,
  saveTransactions,
} from './storage';
import { AppPage, DraftTransaction, Product, Transaction } from './types';

export default function App() {
  const [page, setPage] = useState<AppPage>('transaksi');
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [draft, setDraft] = useState<DraftTransaction>(() => loadDraft());
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveDraft(draft);
  }, [draft]);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  const draftItemCount = draft.items.reduce((sum, item) => sum + item.qty, 0);

  // FR-02.2 & FR-02.10: Tambah produk aktif ke D3 dengan menyalin harga satuan saat itu dari D1
  const handleAddProductToDraft = (product: Product, qty = 1) => {
    const now = new Date().toISOString();
    setDraft((prev) => {
      const existing = prev.items.find((item) => item.productId === product.id);
      if (existing) {
        return {
          items: prev.items.map((item) =>
            item.productId === product.id
              ? { ...item, qty: item.qty + qty }
              : item
          ),
          updatedAt: now,
        };
      }
      return {
        items: [
          ...prev.items,
          {
            productId: product.id,
            productCode: product.code,
            name: product.name,
            unitPrice: product.price,
            image: product.image,
            unit: product.unit,
            qty,
          },
        ],
        updatedAt: now,
      };
    });
  };

  // FR-02.7: Ubah jumlah item di D3
  const handleUpdateDraftQty = (productId: string, nextQty: number) => {
    const now = new Date().toISOString();
    setDraft((prev) => ({
      items: prev.items.map((item) =>
        item.productId === productId ? { ...item, qty: nextQty } : item
      ),
      updatedAt: now,
    }));
  };

  const handleRemoveDraftItem = (productId: string) => {
    const now = new Date().toISOString();
    setDraft((prev) => {
      const filtered = prev.items.filter((item) => item.productId !== productId);
      return {
        items: filtered,
        updatedAt: filtered.length > 0 ? now : null,
      };
    });
  };

  // FR-02.9 & AB-04: Batalkan transaksi -> kosongkan D3 tanpa menulis ke D2
  const handleCancelDraft = () => {
    setDraft({ items: [], updatedAt: null });
  };

  // FR-03.5 & FR-03.6: Simpan Transaksi Final ke D2 & kosongkan D3 bersama-sama
  const handleCompletePayment = (amountReceived: number) => {
    if (draft.items.length === 0) return;

    const details = draft.items.map((item) => ({
      productId: item.productId,
      productCode: item.productCode,
      name: item.name,
      unitPrice: item.unitPrice,
      qty: item.qty,
      subtotal: item.unitPrice * item.qty,
    }));

    const total = details.reduce((sum, item) => sum + item.subtotal, 0);
    if (amountReceived < total) return;

    const nextSeq = transactions.length + 1;
    const code = `TRX-${String(nextSeq).padStart(3, '0')}`;

    const finalTx: Transaction = {
      id: `tx-${Date.now()}`,
      code,
      createdAt: new Date().toISOString(),
      items: details,
      total,
      paymentMethod: 'tunai',
      amountPaid: amountReceived,
      change: amountReceived - total,
    };

    setTransactions((prev) => [finalTx, ...prev]);
    setDraft({ items: [], updatedAt: null });
    setActiveReceipt(finalTx);
    setPage('struk');
  };

  // FR-01.2, FR-01.3, FR-01.8: Simpan produk ke D1 (transaksi final lama di D2 tidak berubah)
  const handleSaveProduct = (updated: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (exists) {
        return prev.map((p) => (p.id === updated.id ? updated : p));
      }
      return [updated, ...prev];
    });
  };

  // FR-01.4 & AB-07: Jika pernah terjual -> nonaktifkan; jika belum -> hapus permanen
  const handleDeleteOrDeactivateProduct = (
    productId: string,
    hasSoldHistory: boolean
  ) => {
    if (hasSoldHistory) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, active: false, updatedAt: new Date().toISOString() }
            : p
        )
      );
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    }
  };

  const handleReactivateProduct = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, active: true, updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleViewReceipt = (tx: Transaction) => {
    setActiveReceipt(tx);
    setPage('struk');
  };

  return (
    <AppShell
      currentPage={page}
      draftItemCount={draftItemCount}
      onNavigate={setPage}
    >
      {page === 'beranda' && (
        <BerandaPage
          products={products}
          draft={draft}
          transactions={transactions}
          onNavigate={setPage}
          onViewReceipt={handleViewReceipt}
        />
      )}

      {page === 'transaksi' && (
        <TransaksiPage
          products={products}
          draft={draft}
          onAddProduct={handleAddProductToDraft}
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

      {page === 'rekap' && <RekapPage transactions={transactions} />}

      {page === 'riwayat' && (
        <RiwayatPage
          transactions={transactions}
          onViewReceipt={handleViewReceipt}
        />
      )}
    </AppShell>
  );
}
