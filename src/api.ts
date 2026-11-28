import { DraftTransaction, Product, Transaction } from './types';

export interface Bootstrap {
  products: Product[];
  draft: DraftTransaction;
  transactions: Transaction[];
}

export interface RecapRow {
  productCode: string;
  name: string;
  qty: number;
  revenue: number;
}

export interface RiwayatSummary {
  count: number;
  totalIncome: number;
  totalCashReceived: number;
  totalChange: number;
}

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...init.headers },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errors = body.errors ? Object.values(body.errors)[0] : null;
    throw new Error(body.message || (Array.isArray(errors) ? String(errors[0]) : '') || `HTTP ${response.status}`);
  }
  return body as T;
}

function query(params: Record<string, string>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) search.set(key, value);
  });
  const text = search.toString();
  return text ? `?${text}` : '';
}

export const api = {
  bootstrap: () => request<Bootstrap>('/beranda'),
  saveProduct: (product: Product) => request<Product>('/produk', { method: 'POST', body: JSON.stringify(product) }),
  updateProduct: (id: string, product: Product) => request<Product>(`/produk/${id}`, { method: 'PUT', body: JSON.stringify(product) }),
  deleteProduct: (id: string) => request<{ deleted: boolean; product?: Product }>(`/produk/${id}`, { method: 'DELETE' }),
  activateProduct: (id: string) => request<Product>(`/produk/${id}/aktifkan`, { method: 'PATCH' }),
  addItem: (productId: string, qty: number) => request<DraftTransaction>('/transaksi/item', { method: 'POST', body: JSON.stringify({ productId, qty }) }),
  updateItem: (productId: string, qty: number) => request<DraftTransaction>('/transaksi/item', { method: 'PATCH', body: JSON.stringify({ productId, qty }) }),
  removeItem: (productId: string) => request<DraftTransaction>('/transaksi/item', { method: 'DELETE', body: JSON.stringify({ productId }) }),
  cancel: () => request<DraftTransaction>('/transaksi/batal', { method: 'DELETE' }),
  pay: (amountPaid: number) => request<Transaction>('/transaksi/bayar', { method: 'POST', body: JSON.stringify({ amountPaid }) }),
  rekap: (params: { startDate?: string; endDate?: string }) => request<{ recap: RecapRow[] }>(`/rekap${query(params)}`),
  riwayat: (params: { startDate?: string; endDate?: string }) => request<{ transactions: Transaction[]; summary: RiwayatSummary }>(`/riwayat${query(params)}`),
  struk: (id: string) => request<Transaction>(`/riwayat/${id}`),
};
