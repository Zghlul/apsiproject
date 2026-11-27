import { useEffect, useState } from 'react';
import { BerandaKasir } from './components/BerandaKasir';
import { KelolaProduk } from './components/KelolaProduk';
import { PembayaranTunai } from './components/PembayaranTunai';
import { RekapPenjualan } from './components/RekapPenjualan';
import { StrukTransaksi } from './components/StrukTransaksi';
import { TransaksiBaru } from './components/TransaksiBaru';
import {
  loadCart,
  loadProducts,
  loadTransactions,
  saveCart,
  saveProducts,
  saveTransactions,
} from './storage';
import { AppView, CartItem, PaymentMethod, Product, Transaction } from './types';

export default function App() {
  const [view, setView] = useState<AppView>('transaksi');
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  const handleAddProductToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { id: product.id, name: product.name, price: product.price, qty: 1 }];
    });
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleCompletePayment = (paymentMethod: PaymentMethod, amountPaid: number) => {
    if (cart.length === 0) return;

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const nextNumber = transactions.length + 1;
    const code = `TRX-${String(nextNumber).padStart(3, '0')}`;

    const newTransaction: Transaction = {
      id: `tx-${Date.now()}`,
      code,
      createdAt: new Date().toISOString(),
      items: cart.map((item) => ({ ...item })),
      total,
      paymentMethod,
      amountPaid,
      change: Math.max(0, amountPaid - total),
    };

    // Update stock for purchased items
    const qtyById = new Map<string, number>();
    cart.forEach((item) => qtyById.set(item.id, item.qty));

    setProducts((prev) =>
      prev.map((p) => {
        const bought = qtyById.get(p.id);
        if (!bought) return p;
        return { ...p, stock: Math.max(0, p.stock - bought) };
      })
    );

    setTransactions((prev) => [newTransaction, ...prev]);
    setCart([]);
    setActiveReceipt(newTransaction);
    setView('struk');
  };

  const handleSaveProduct = (updated: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (exists) {
        return prev.map((p) => (p.id === updated.id ? updated : p));
      }
      return [updated, ...prev];
    });
    // Sync price/name in active cart if present
    setCart((prev) =>
      prev.map((c) =>
        c.id === updated.id ? { ...c, name: updated.name, price: updated.price } : c
      )
    );
  };

  const handleToggleProductActive = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, active: !p.active } : p))
    );
  };

  const handleViewReceipt = (tx: Transaction) => {
    setActiveReceipt(tx);
    setView('struk');
  };

  if (view === 'beranda') {
    return (
      <BerandaKasir
        products={products}
        cart={cart}
        transactions={transactions}
        onNavigate={(nextView) => setView(nextView)}
        onViewReceipt={handleViewReceipt}
      />
    );
  }

  if (view === 'pembayaran') {
    return (
      <PembayaranTunai
        cart={cart}
        onBack={() => setView('transaksi')}
        onCompletePayment={handleCompletePayment}
      />
    );
  }

  if (view === 'struk' && activeReceipt) {
    return (
      <StrukTransaksi
        transaction={activeReceipt}
        onNewTransaction={() => setView('transaksi')}
        onNavigateBeranda={() => setView('beranda')}
      />
    );
  }

  if (view === 'produk') {
    return (
      <KelolaProduk
        products={products}
        onSaveProduct={handleSaveProduct}
        onToggleActive={handleToggleProductActive}
        onBack={() => setView('beranda')}
      />
    );
  }

  if (view === 'rekap') {
    return (
      <RekapPenjualan
        transactions={transactions}
        onViewReceipt={handleViewReceipt}
        onBack={() => setView('beranda')}
      />
    );
  }

  return (
    <TransaksiBaru
      products={products}
      cart={cart}
      onAddProduct={handleAddProductToCart}
      onUpdateQty={handleUpdateCartQty}
      onClearCart={handleClearCart}
      onProceedToPay={() => setView('pembayaran')}
      onNavigateBeranda={() => setView('beranda')}
    />
  );
}
