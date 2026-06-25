export interface ProcurementRecord {
  id: string;
  date: string;
  supplierId: string;
  paddyVariety: string;
  batchNumber: string;
  quantity: number; // in kg
  purchasePrice: number; // per kg
  transportationCost: number; // flat cost
}

export interface MillingRecord {
  id: string;
  batchNumber: string;
  millingDate: string;
  inputQuantity: number; // paddy in kg
  outputQuantity: number; // rice in kg
  branOutput: number; // by-product bran in kg
  huskOutput: number; // by-product husk in kg
  wastage: number; // in kg
}

export type ExpenseCategory = 'Procurement' | 'Transport' | 'Labor' | 'Electricity' | 'Maintenance';

export interface CostRecord {
  id: string;
  expenseCategory: ExpenseCategory;
  amount: number;
  date: string;
  linkedBatchNumber: string;
}

export interface SalesRecord {
  id: string;
  date: string;
  customerName: string;
  riceVariety: string;
  batchNumber: string;
  quantitySold: number; // in kg
  sellingPrice: number; // per kg
  totalRevenue: number; // quantitySold * sellingPrice
}
