import { DraftTransaction, Product, Transaction } from '../types';

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'p1',
    code: 'PRD-001',
    name: 'Minyak Goreng 1L',
    price: 18500,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'p2',
    code: 'PRD-002',
    name: 'Indomie Goreng',
    price: 3500,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'p3',
    code: 'PRD-003',
    name: 'Telur Ayam 1kg',
    price: 28000,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'p4',
    code: 'PRD-004',
    name: 'Gula Pasir 1kg',
    price: 17500,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'p5',
    code: 'PRD-005',
    name: 'Kopi Kapal Api 165g',
    price: 14000,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'p6',
    code: 'PRD-006',
    name: 'Beras Ramos 5kg',
    price: 72000,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'p7',
    code: 'PRD-007',
    name: 'Teh Celup Sariwangi 25s',
    price: 7500,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'p8',
    code: 'PRD-008',
    name: 'Kecap Manis Bango 210ml',
    price: 12000,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'p9',
    code: 'PRD-009',
    name: 'Air Mineral 600ml',
    price: 3500,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'p10',
    code: 'PRD-010',
    name: 'Sabun Mandi Lifebuoy',
    price: 5000,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'p11',
    code: 'PRD-011',
    name: 'Susu Kental Manis 370g',
    price: 12500,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'p12',
    code: 'PRD-012',
    name: 'Garam Dapur 250g',
    price: 3000,
    active: true,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  },
];

export const SEED_DRAFT: DraftTransaction = {
  items: [
    {
      productId: 'p12',
      productCode: 'PRD-012',
      name: 'Garam Dapur 250g',
      unitPrice: 3000,
      qty: 2,
    },
    {
      productId: 'p10',
      productCode: 'PRD-010',
      name: 'Sabun Mandi Lifebuoy',
      unitPrice: 5000,
      qty: 1,
    },
  ],
  updatedAt: new Date().toISOString(),
};

export function createSeedTransactions(): Transaction[] {
  const now = new Date();
  const atOffset = (daysAgo: number, hours: number, minutes: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hours, minutes, 0, 0);
    if (daysAgo === 0 && d.getTime() > now.getTime()) {
      d.setTime(now.getTime() - (24 - hours) * 60000);
    }
    return d.toISOString();
  };

  return [
    {
      id: 'tx-seed-4',
      code: 'TRX-004',
      createdAt: atOffset(0, 10, 15),
      items: [
        {
          productId: 'p1',
          productCode: 'PRD-001',
          name: 'Minyak Goreng 1L',
          unitPrice: 18500,
          qty: 2,
          subtotal: 37000,
        },
        {
          productId: 'p8',
          productCode: 'PRD-008',
          name: 'Kecap Manis Bango 210ml',
          unitPrice: 12000,
          qty: 1,
          subtotal: 12000,
        },
        {
          productId: 'p10',
          productCode: 'PRD-010',
          name: 'Sabun Mandi Lifebuoy',
          unitPrice: 5000,
          qty: 2,
          subtotal: 10000,
        },
      ],
      total: 59000,
      paymentMethod: 'tunai',
      amountPaid: 100000,
      change: 41000,
    },
    {
      id: 'tx-seed-3',
      code: 'TRX-003',
      createdAt: atOffset(0, 8, 42),
      items: [
        {
          productId: 'p5',
          productCode: 'PRD-005',
          name: 'Kopi Kapal Api 165g',
          unitPrice: 14000,
          qty: 1,
          subtotal: 14000,
        },
        {
          productId: 'p7',
          productCode: 'PRD-007',
          name: 'Teh Celup Sariwangi 25s',
          unitPrice: 7500,
          qty: 2,
          subtotal: 15000,
        },
        {
          productId: 'p9',
          productCode: 'PRD-009',
          name: 'Air Mineral 600ml',
          unitPrice: 3500,
          qty: 2,
          subtotal: 7000,
        },
      ],
      total: 36000,
      paymentMethod: 'tunai',
      amountPaid: 50000,
      change: 14000,
    },
    {
      id: 'tx-seed-2',
      code: 'TRX-002',
      createdAt: atOffset(1, 16, 20),
      items: [
        {
          productId: 'p6',
          productCode: 'PRD-006',
          name: 'Beras Ramos 5kg',
          unitPrice: 72000,
          qty: 1,
          subtotal: 72000,
        },
        {
          productId: 'p3',
          productCode: 'PRD-003',
          name: 'Telur Ayam 1kg',
          unitPrice: 28000,
          qty: 1,
          subtotal: 28000,
        },
      ],
      total: 100000,
      paymentMethod: 'tunai',
      amountPaid: 100000,
      change: 0,
    },
    {
      id: 'tx-seed-1',
      code: 'TRX-001',
      createdAt: atOffset(2, 11, 5),
      items: [
        {
          productId: 'p2',
          productCode: 'PRD-002',
          name: 'Indomie Goreng',
          unitPrice: 3500,
          qty: 5,
          subtotal: 17500,
        },
        {
          productId: 'p4',
          productCode: 'PRD-004',
          name: 'Gula Pasir 1kg',
          unitPrice: 17500,
          qty: 1,
          subtotal: 17500,
        },
      ],
      total: 35000,
      paymentMethod: 'tunai',
      amountPaid: 50000,
      change: 15000,
    },
  ];
}
