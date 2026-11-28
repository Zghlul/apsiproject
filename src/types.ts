export type ProductCategory = 'Sembako' | 'Makanan' | 'Minuman' | 'Kebutuhan';

export interface Product {
  id: string;
  code: string;
  name: string;
  price: number;
  stock: number;
  category: ProductCategory;
  unit: string;
  image: string;
  isPopular?: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DraftItem {
  productId: string;
  productCode: string;
  name: string;
  unitPrice: number;
  image?: string;
  unit?: string;
  qty: number;
  stock?: number;
}

export interface DraftTransaction {
  items: DraftItem[];
  updatedAt: string | null;
}

export interface TransactionDetail {
  productId: string;
  productCode: string;
  name: string;
  unitPrice: number;
  qty: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  code: string;
  createdAt: string;
  items: TransactionDetail[];
  total: number;
  paymentMethod: 'tunai';
  amountPaid: number;
  change: number;
}

export type AppPage =
  | 'beranda'
  | 'transaksi'
  | 'pembayaran'
  | 'struk'
  | 'produk'
  | 'rekap'
  | 'riwayat';
