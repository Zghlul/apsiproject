import { createSeedTransactions, SEED_CART, SEED_PRODUCTS } from './data/seed';
import { CartItem, Product, Transaction } from './types';

const PRODUCTS_KEY = 'warung_ucok_products_v1';
const CART_KEY = 'warung_ucok_cart_v1';
const TRANSACTIONS_KEY = 'warung_ucok_transactions_v1';

export function loadProducts(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (!raw) {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(SEED_PRODUCTS));
      return SEED_PRODUCTS;
    }
    const parsed = JSON.parse(raw) as Product[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return SEED_PRODUCTS;
    }
    return parsed.map((p) => ({
      id: p.id,
      name: p.name,
      price: Number(p.price) || 0,
      category: p.category || 'Sembako',
      stock: typeof p.stock === 'number' ? p.stock : 20,
      active: p.active !== false,
    }));
  } catch {
    return SEED_PRODUCTS;
  }
}

export function saveProducts(products: Product[]): void {
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  } catch {
    // ignore storage errors
  }
}

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (raw === null) {
      localStorage.setItem(CART_KEY, JSON.stringify(SEED_CART));
      return SEED_CART;
    }
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return SEED_CART;
  }
}

export function saveCart(cart: CartItem[]): void {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // ignore storage errors
  }
}

export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(TRANSACTIONS_KEY);
    if (!raw) {
      const seed = createSeedTransactions();
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Transaction[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return createSeedTransactions();
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  } catch {
    // ignore storage errors
  }
}
