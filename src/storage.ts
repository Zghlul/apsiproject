import { createSeedTransactions, SEED_DRAFT, SEED_PRODUCTS } from './data/seed';
import { DraftTransaction, Product, Transaction } from './types';

const PRODUCTS_KEY = 'warung_ucok_d1_products_v2';
const DRAFT_KEY = 'warung_ucok_d3_draft_v2';
const TRANSACTIONS_KEY = 'warung_ucok_d2_transactions_v2';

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
    return parsed.map((p, idx) => ({
      id: p.id,
      code: p.code || `PRD-${String(idx + 1).padStart(3, '0')}`,
      name: p.name,
      price: Number(p.price) || 0,
      active: p.active !== false,
      createdAt: p.createdAt || new Date().toISOString(),
      updatedAt: p.updatedAt || new Date().toISOString(),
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

export function loadDraft(): DraftTransaction {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw === null) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(SEED_DRAFT));
      return SEED_DRAFT;
    }
    const parsed = JSON.parse(raw) as DraftTransaction;
    if (!parsed || !Array.isArray(parsed.items)) {
      return { items: [], updatedAt: null };
    }
    return parsed;
  } catch {
    return SEED_DRAFT;
  }
}

export function saveDraft(draft: DraftTransaction): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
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
