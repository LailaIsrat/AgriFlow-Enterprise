import React, { useState } from 'react';
import { SalesRecord, MillingRecord, ProcurementRecord } from '../types';
import { Plus, Search, Calendar, User, FileText, Scale, DollarSign, Trash2, Edit3, X, AlertCircle, ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SalesProps {
  records: SalesRecord[];
  millings: MillingRecord[];
  procurements: ProcurementRecord[];
  onAddRecord: (record: SalesRecord) => void;
  onUpdateRecord: (record: SalesRecord) => void;
  onDeleteRecord: (id: string) => void;
}

const INITIAL_FORM = {
  date: new Date().toISOString().split('T')[0],
  customerName: '',
  riceVariety: 'Basmati',
  batchNumber: '',
  quantitySold: '',
  sellingPrice: '',
};

export default function Sales({ records, millings, procurements, onAddRecord, onUpdateRecord, onDeleteRecord }: SalesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  // Stats
  const totalRevenue = records.reduce((sum, r) => sum + r.totalRevenue, 0);
  const totalWeightSold = records.reduce((sum, r) => sum + r.quantitySold, 0);
  const averageSellingPrice = totalWeightSold > 0 ? (totalRevenue / totalWeightSold) : 0;

  const filteredRecords = records.filter(
    (r) =>
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.riceVariety.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Helper to find available rice stock for a batch
  const getBatchStockInfo = (batchNum: string) => {
    const milling = millings.find(m => m.batchNumber === batchNum);
    if (!milling) return { milled: 0, sold: 0, available: 0, variety: 'Unknown' };

    const procurement = procurements.find(p => p.batchNumber === batchNum);
    const variety = procurement ? procurement.paddyVariety : 'Unknown';

    const milledQty = milling.outputQuantity;
    // Sum of all sales for this batch excluding current editing sale
    const soldQty = records
      .filter(s => s.batchNumber === batchNum && s.id !== editingId)
      .reduce((sum, s) => sum + s.quantitySold, 0);

    return {
      milled: milledQty,
      sold: soldQty,
      available: Math.max(0, milledQty - soldQty),
      variety,
    };
  };

  const handleBatchChange = (batchNum: string) => {
    const stockInfo = getBatchStockInfo(batchNum);
    setFormData({
      ...formData,
      batchNumber: batchNum,
      riceVariety: stockInfo.variety,
      quantitySold: stockInfo.available.toString(),
      sellingPrice: stockInfo.variety === 'Basmati' ? '2.80' : stockInfo.variety === 'Jasmine' ? '2.15' : '1.80',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.customerName || !formData.batchNumber || !formData.quantitySold || !formData.sellingPrice) {
      setError('Please fill in all fields.');
      return;
    }

    const qty = parseFloat(formData.quantitySold);
    const price = parseFloat(formData.sellingPrice);

    if (isNaN(qty) || qty <= 0) {
      setError('Quantity sold must be positive.');
      return;
    }
    if (isNaN(price) || price <= 0) {
      setError('Selling price must be positive.');
      return;
    }

    // Stock verification
    const stock = getBatchStockInfo(formData.batchNumber);
    if (qty > stock.available) {
      setError(`Insufficient stock for Batch ${formData.batchNumber}. Available: ${stock.available.toLocaleString()} kg, Attempted sale: ${qty.toLocaleString()} kg.`);
      return;
    }

    const calculatedRevenue = qty * price;

    if (editingId) {
      onUpdateRecord({
        id: editingId,
        date: formData.date,
        customerName: formData.customerName,
        riceVariety: formData.riceVariety,
        batchNumber: formData.batchNumber,
        quantitySold: qty,
        sellingPrice: price,
        totalRevenue: calculatedRevenue,
      });
    } else {
      onAddRecord({
        id: 'sales-' + Math.random().toString(36).substr(2, 9),
        date: formData.date,
        customerName: formData.customerName,
        riceVariety: formData.riceVariety,
        batchNumber: formData.batchNumber,
        quantitySold: qty,
        sellingPrice: price,
        totalRevenue: calculatedRevenue,
      });
    }

    setFormData(INITIAL_FORM);
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEdit = (r: SalesRecord) => {
    setFormData({
      date: r.date,
      customerName: r.customerName,
      riceVariety: r.riceVariety,
      batchNumber: r.batchNumber,
      quantitySold: r.quantitySold.toString(),
      sellingPrice: r.sellingPrice.toString(),
    });
    setEditingId(r.id);
    setIsFormOpen(true);
  };

  // Only display batches that have actually completed the milling run
  const millCompletedBatches = millings.map(m => m.batchNumber);

  return (
    <div className="space-y-6" id="sales-module">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px]">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Gross Revenue Received</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-indigo-900">
              ${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
              Wholesale Receipts
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px]">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Rice Shipped</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-slate-900">
              {totalWeightSold.toLocaleString()} kg
            </span>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-150">
              Finished Product
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px] ring-2 ring-indigo-500/10">
          <p className="text-indigo-600 text-xs font-bold uppercase tracking-wider">Avg Market Yield Value</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-emerald-700">
              ${averageSellingPrice.toFixed(2)}
            </span>
            <span className="text-[11px] font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-mono">
              per kg sales
            </span>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
          <h2 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <span className="w-2 h-5 bg-indigo-600 rounded-full shrink-0"></span>
            Sales Invoicing & Shipments Ledger
          </h2>
        </div>
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
          <div className="relative w-full sm:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input
              type="text"
              placeholder="Search by Customer, Batch, Rice Variety..."
              className="pl-9 pr-4 py-2 w-full border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button
            onClick={() => {
              setFormData(INITIAL_FORM);
              setEditingId(null);
              setError('');
              setIsFormOpen(!isFormOpen);
            }}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm"
          >
            {isFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {isFormOpen ? 'Close Form' : 'Record Sale'}
          </button>
        </div>

        {/* Expandable Form */}
        <AnimatePresence>
          {isFormOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-b border-slate-100 bg-slate-50/50 overflow-hidden"
            >
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-indigo-500" />
                  {editingId ? 'Edit Invoice Entry' : 'Issue New Distributor Sales Invoice'}
                </h3>
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Select Milled Batch */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Select Milled Batch</label>
                    <select
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.batchNumber}
                      onChange={(e) => handleBatchChange(e.target.value)}
                      required
                    >
                      <option value="">-- Choose Batch --</option>
                      {millCompletedBatches.map(batchNum => {
                        const stock = getBatchStockInfo(batchNum);
                        return (
                          <option key={batchNum} value={batchNum} disabled={stock.available <= 0}>
                            {batchNum} ({stock.variety} Rice) | Stock: {stock.available.toLocaleString()} kg
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* Customer name */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-indigo-500" /> Customer / Distributor
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Global Grain Traders"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    />
                  </div>

                  {/* Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" /> Invoice Date
                    </label>
                    <input
                      type="date"
                      required
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>

                  {/* Quantity Sold */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-indigo-500" /> Quantity Sold (kg)
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 5000"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.quantitySold}
                      onChange={(e) => setFormData({ ...formData, quantitySold: e.target.value })}
                    />
                  </div>

                  {/* Selling Price */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-indigo-500" /> Sale Price per kg ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="e.g. 2.10"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.sellingPrice}
                      onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                    />
                  </div>

                  {/* Rice Variety - auto updated */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Rice Variety (Read Only)</label>
                    <input
                      type="text"
                      readOnly
                      className="w-full p-2 border border-slate-200 bg-slate-100 rounded-lg text-sm text-slate-600"
                      value={formData.riceVariety}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="text-[11px] text-slate-500 flex items-center bg-indigo-50 border border-indigo-100/50 rounded-lg p-3">
                    <div>
                      <span className="font-semibold text-indigo-800">Dynamic Stock Allocation Safety:</span> The platform checks the chosen batch’s remaining milled white rice, ensuring sales do not exceed actual warehouse output.
                    </div>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm"
                    >
                      {editingId ? 'Save Invoice changes' : 'Post Sales Invoice'}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Database table view */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-3 px-4">Sales Date</th>
                <th className="py-3 px-4">Batch Number</th>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Rice Variety</th>
                <th className="py-3 px-4 text-right">Quantity Sold (kg)</th>
                <th className="py-3 px-4 text-right">Price / kg</th>
                <th className="py-3 px-4 text-right">Total Revenue</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No sales invoice records found. Pick "Record Sale" to release milled stock to distributors.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono">{r.date}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs font-mono">
                        {r.batchNumber}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{r.customerName}</td>
                    <td className="py-3.5 px-4">{r.riceVariety}</td>
                    <td className="py-3.5 px-4 text-right font-medium">{r.quantitySold.toLocaleString()} kg</td>
                    <td className="py-3.5 px-4 text-right font-mono">${r.sellingPrice.toFixed(2)}</td>
                    <td className="py-3.5 px-4 text-right font-bold font-mono text-emerald-600">
                      ${r.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(r)}
                          className="p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-800"
                          title="Edit Record"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete invoice for $${r.totalRevenue}?`)) {
                              onDeleteRecord(r.id);
                            }
                          }}
                          className="p-1 hover:bg-red-50 rounded text-red-600 hover:text-red-800"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
