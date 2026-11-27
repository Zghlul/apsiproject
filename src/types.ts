export type ProductCategory = 'Sembako' | 'Makanan' | 'Minuman' | 'Kebutuhan';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: ProductCategory;
  stock: number;
  active: boolean;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export type PaymentMethod = 'tunai' | 'qris';

export interface Transaction {
  id: string;
  code: string;
  createdAt: string;
  items: CartItem[];
  total: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  change: number;
}

export type AppView =
  | 'beranda'
  | 'transaksi'
  | 'pembayaran'
  | 'struk'
  | 'produk'
  | 'rekap';
