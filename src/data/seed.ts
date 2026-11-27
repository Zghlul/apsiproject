import { CartItem, Product, Transaction } from '../types';

export const SEED_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Minyak Goreng 1L', price: 18500, category: 'Sembako', stock: 24, active: true },
  { id: 'p2', name: 'Indomie Goreng', price: 3500, category: 'Makanan', stock: 72, active: true },
  { id: 'p3', name: 'Telur Ayam 1kg', price: 28000, category: 'Sembako', stock: 15, active: true },
  { id: 'p4', name: 'Gula Pasir 1kg', price: 17500, category: 'Sembako', stock: 30, active: true },
  { id: 'p5', name: 'Kopi Kapal Api 165g', price: 14000, category: 'Minuman', stock: 18, active: true },
  { id: 'p6', name: 'Beras Ramos 5kg', price: 72000, category: 'Sembako', stock: 10, active: true },
  { id: 'p7', name: 'Teh Celup Sariwangi 25s', price: 7500, category: 'Minuman', stock: 22, active: true },
  { id: 'p8', name: 'Kecap Manis Bango 210ml', price: 12000, category: 'Sembako', stock: 16, active: true },
  { id: 'p9', name: 'Air Mineral 600ml', price: 3500, category: 'Minuman', stock: 48, active: true },
  { id: 'p10', name: 'Sabun Mandi Lifebuoy', price: 5000, category: 'Kebutuhan', stock: 25, active: true },
  { id: 'p11', name: 'Susu Kental Manis 370g', price: 12500, category: 'Minuman', stock: 20, active: true },
  { id: 'p12', name: 'Garam Dapur 250g', price: 3000, category: 'Sembako', stock: 35, active: true },
];

export const SEED_CART: CartItem[] = [
  { id: 'p1', name: 'Minyak Goreng 1L', price: 18500, qty: 1 },
  { id: 'p2', name: 'Indomie Goreng', price: 3500, qty: 2 },
  { id: 'p4', name: 'Gula Pasir 1kg', price: 17500, qty: 1 },
];

export function createSeedTransactions(): Transaction[] {
  const now = new Date();
  const todayAt = (hours: number, minutes: number) => {
    const d = new Date(now);
    d.setHours(hours, minutes, 0, 0);
    if (d.getTime() > now.getTime()) {
      d.setTime(now.getTime() - (24 - hours) * 60000);
    }
    return d.toISOString();
  };

  return [
    {
      id: 'tx-seed-1',
      code: 'TRX-001',
      createdAt: todayAt(8, 15),
      items: [
        { id: 'p6', name: 'Beras Ramos 5kg', price: 72000, qty: 1 },
        { id: 'p3', name: 'Telur Ayam 1kg', price: 28000, qty: 1 },
      ],
      total: 100000,
      paymentMethod: 'tunai',
      amountPaid: 100000,
      change: 0,
    },
    {
      id: 'tx-seed-2',
      code: 'TRX-002',
      createdAt: todayAt(9, 42),
      items: [
        { id: 'p5', name: 'Kopi Kapal Api 165g', price: 14000, qty: 1 },
        { id: 'p7', name: 'Teh Celup Sariwangi 25s', price: 7500, qty: 2 },
        { id: 'p9', name: 'Air Mineral 600ml', price: 3500, qty: 2 },
      ],
      total: 36000,
      paymentMethod: 'qris',
      amountPaid: 36000,
      change: 0,
    },
    {
      id: 'tx-seed-3',
      code: 'TRX-003',
      createdAt: todayAt(10, 5),
      items: [
        { id: 'p1', name: 'Minyak Goreng 1L', price: 18500, qty: 2 },
        { id: 'p8', name: 'Kecap Manis Bango 210ml', price: 12000, qty: 1 },
        { id: 'p10', name: 'Sabun Mandi Lifebuoy', price: 5000, qty: 2 },
      ],
      total: 59000,
      paymentMethod: 'tunai',
      amountPaid: 100000,
      change: 41000,
    },
  ];
}
