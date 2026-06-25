import { ProcurementRecord, MillingRecord, CostRecord, SalesRecord } from '../types';

export const initialProcurements: ProcurementRecord[] = [
  {
    id: 'proc-001',
    date: '2026-01-10',
    supplierId: 'SUP-101',
    paddyVariety: 'Basmati',
    batchNumber: 'BT-001',
    quantity: 10000, // 10 Tons
    purchasePrice: 1.2, // $1.20 per kg
    transportationCost: 800,
  },
  {
    id: 'proc-002',
    date: '2026-02-15',
    supplierId: 'SUP-102',
    paddyVariety: 'Jasmine',
    batchNumber: 'BT-002',
    quantity: 15000, // 15 Tons
    purchasePrice: 0.9, // $0.90 per kg
    transportationCost: 1200,
  },
  {
    id: 'proc-003',
    date: '2026-03-05',
    supplierId: 'SUP-101',
    paddyVariety: 'Sona Masuri',
    batchNumber: 'BT-003',
    quantity: 12000, // 12 Tons
    purchasePrice: 0.75, // $0.75 per kg
    transportationCost: 950,
  },
  {
    id: 'proc-004',
    date: '2026-04-20',
    supplierId: 'SUP-103',
    paddyVariety: 'Basmati',
    batchNumber: 'BT-004',
    quantity: 8000, // 8 Tons
    purchasePrice: 1.3, // $1.30 per kg
    transportationCost: 750,
  },
  {
    id: 'proc-005',
    date: '2026-05-12',
    supplierId: 'SUP-102',
    paddyVariety: 'Jasmine',
    batchNumber: 'BT-005',
    quantity: 18000, // 18 Tons
    purchasePrice: 0.85, // $0.85 per kg
    transportationCost: 1400,
  },
  {
    id: 'proc-006',
    date: '2026-06-01',
    supplierId: 'SUP-104',
    paddyVariety: 'Sona Masuri',
    batchNumber: 'BT-006',
    quantity: 20000, // 20 Tons
    purchasePrice: 0.7, // $0.70 per kg
    transportationCost: 1500,
  },
];

export const initialMillings: MillingRecord[] = [
  {
    id: 'mill-001',
    batchNumber: 'BT-001',
    millingDate: '2026-01-14',
    inputQuantity: 10000,
    outputQuantity: 6500, // 65% yield of Rice
    branOutput: 1800, // 18% Bran
    huskOutput: 1200, // 12% Husk
    wastage: 500, // 5% Wastage
  },
  {
    id: 'mill-002',
    batchNumber: 'BT-002',
    millingDate: '2026-02-18',
    inputQuantity: 15000,
    outputQuantity: 9900, // 66% yield
    branOutput: 2550, // 17% Bran
    huskOutput: 1800, // 12% Husk
    wastage: 750, // 5% Wastage
  },
  {
    id: 'mill-003',
    batchNumber: 'BT-003',
    millingDate: '2026-03-08',
    inputQuantity: 12000,
    outputQuantity: 8160, // 68% yield
    branOutput: 1920, // 16% Bran
    huskOutput: 1320, // 11% Husk
    wastage: 600, // 5% Wastage
  },
  {
    id: 'mill-004',
    batchNumber: 'BT-004',
    millingDate: '2026-04-23',
    inputQuantity: 8000,
    outputQuantity: 5280, // 66% yield
    branOutput: 1360, // 17% Bran
    huskOutput: 960, // 12% Husk
    wastage: 400, // 5% Wastage
  },
  {
    id: 'mill-005',
    batchNumber: 'BT-005',
    millingDate: '2026-05-16',
    inputQuantity: 18000,
    outputQuantity: 11700, // 65% yield
    branOutput: 3240, // 18% Bran
    huskOutput: 2160, // 12% Husk
    wastage: 900, // 5% Wastage
  },
];

export const initialCosts: CostRecord[] = [
  // BT-001 expenses
  {
    id: 'cost-001',
    expenseCategory: 'Procurement',
    amount: 12000, // 10000 * 1.2
    date: '2026-01-10',
    linkedBatchNumber: 'BT-001',
  },
  {
    id: 'cost-002',
    expenseCategory: 'Transport',
    amount: 800,
    date: '2026-01-10',
    linkedBatchNumber: 'BT-001',
  },
  {
    id: 'cost-003',
    expenseCategory: 'Labor',
    amount: 600,
    date: '2026-01-14',
    linkedBatchNumber: 'BT-001',
  },
  {
    id: 'cost-004',
    expenseCategory: 'Electricity',
    amount: 450,
    date: '2026-01-14',
    linkedBatchNumber: 'BT-001',
  },
  {
    id: 'cost-005',
    expenseCategory: 'Maintenance',
    amount: 200,
    date: '2026-01-15',
    linkedBatchNumber: 'BT-001',
  },

  // BT-002 expenses
  {
    id: 'cost-006',
    expenseCategory: 'Procurement',
    amount: 13500, // 15000 * 0.9
    date: '2026-02-15',
    linkedBatchNumber: 'BT-002',
  },
  {
    id: 'cost-007',
    expenseCategory: 'Transport',
    amount: 1200,
    date: '2026-02-15',
    linkedBatchNumber: 'BT-002',
  },
  {
    id: 'cost-008',
    expenseCategory: 'Labor',
    amount: 850,
    date: '2026-02-18',
    linkedBatchNumber: 'BT-002',
  },
  {
    id: 'cost-009',
    expenseCategory: 'Electricity',
    amount: 620,
    date: '2026-02-18',
    linkedBatchNumber: 'BT-002',
  },

  // BT-003 expenses
  {
    id: 'cost-010',
    expenseCategory: 'Procurement',
    amount: 9000, // 12000 * 0.75
    date: '2026-03-05',
    linkedBatchNumber: 'BT-003',
  },
  {
    id: 'cost-011',
    expenseCategory: 'Transport',
    amount: 950,
    date: '2026-03-05',
    linkedBatchNumber: 'BT-003',
  },
  {
    id: 'cost-012',
    expenseCategory: 'Labor',
    amount: 700,
    date: '2026-03-08',
    linkedBatchNumber: 'BT-003',
  },
  {
    id: 'cost-013',
    expenseCategory: 'Electricity',
    amount: 500,
    date: '2026-03-08',
    linkedBatchNumber: 'BT-003',
  },

  // BT-004 expenses
  {
    id: 'cost-014',
    expenseCategory: 'Procurement',
    amount: 10400, // 8000 * 1.3
    date: '2026-04-20',
    linkedBatchNumber: 'BT-004',
  },
  {
    id: 'cost-015',
    expenseCategory: 'Transport',
    amount: 750,
    date: '2026-04-20',
    linkedBatchNumber: 'BT-004',
  },
  {
    id: 'cost-016',
    expenseCategory: 'Labor',
    amount: 550,
    date: '2026-04-23',
    linkedBatchNumber: 'BT-004',
  },
  {
    id: 'cost-017',
    expenseCategory: 'Electricity',
    amount: 380,
    date: '2026-04-23',
    linkedBatchNumber: 'BT-004',
  },

  // BT-005 expenses
  {
    id: 'cost-018',
    expenseCategory: 'Procurement',
    amount: 15300, // 18000 * 0.85
    date: '2026-05-12',
    linkedBatchNumber: 'BT-005',
  },
  {
    id: 'cost-019',
    expenseCategory: 'Transport',
    amount: 1400,
    date: '2026-05-12',
    linkedBatchNumber: 'BT-005',
  },
  {
    id: 'cost-020',
    expenseCategory: 'Labor',
    amount: 950,
    date: '2026-05-16',
    linkedBatchNumber: 'BT-005',
  },
  {
    id: 'cost-021',
    expenseCategory: 'Electricity',
    amount: 720,
    date: '2026-05-16',
    linkedBatchNumber: 'BT-005',
  },
  {
    id: 'cost-022',
    expenseCategory: 'Maintenance',
    amount: 350,
    date: '2026-05-18',
    linkedBatchNumber: 'BT-005',
  },
];

export const initialSales: SalesRecord[] = [
  {
    id: 'sales-001',
    date: '2026-01-20',
    customerName: 'Supreme Foods Trading',
    riceVariety: 'Basmati',
    batchNumber: 'BT-001',
    quantitySold: 6500, // entire yield
    sellingPrice: 2.8, // $2.80 per kg
    totalRevenue: 18200, // 6500 * 2.8
  },
  {
    id: 'sales-002',
    date: '2026-02-25',
    customerName: 'A-One Distributors',
    riceVariety: 'Jasmine',
    batchNumber: 'BT-002',
    quantitySold: 5000,
    sellingPrice: 2.1,
    totalRevenue: 10500,
  },
  {
    id: 'sales-003',
    date: '2026-03-02',
    customerName: 'A-One Distributors',
    riceVariety: 'Jasmine',
    batchNumber: 'BT-002',
    quantitySold: 4900,
    sellingPrice: 2.15,
    totalRevenue: 10535,
  },
  {
    id: 'sales-004',
    date: '2026-03-15',
    customerName: 'Delta Grain Wholesalers',
    riceVariety: 'Sona Masuri',
    batchNumber: 'BT-003',
    quantitySold: 8160, // entire yield
    sellingPrice: 1.85,
    totalRevenue: 15096,
  },
  {
    id: 'sales-005',
    date: '2026-05-02',
    customerName: 'Global Rice Importers',
    riceVariety: 'Basmati',
    batchNumber: 'BT-004',
    quantitySold: 5000,
    sellingPrice: 2.9,
    totalRevenue: 14500,
  },
  {
    id: 'sales-006',
    date: '2026-05-25',
    customerName: 'Delta Grain Wholesalers',
    riceVariety: 'Jasmine',
    batchNumber: 'BT-005',
    quantitySold: 11000,
    sellingPrice: 2.2,
    totalRevenue: 24200,
  },
];
