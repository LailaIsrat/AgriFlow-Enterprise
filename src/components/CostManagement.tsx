import React, { useState } from 'react';
import { CostRecord, ExpenseCategory, ProcurementRecord } from '../types';
import { Plus, Search, Calendar, FileText, DollarSign, Trash2, Edit3, X, AlertCircle, PieChart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CostProps {
  records: CostRecord[];
  procurements: ProcurementRecord[];
  onAddRecord: (record: CostRecord) => void;
  onUpdateRecord: (record: CostRecord) => void;
  onDeleteRecord: (id: string) => void;
}

const INITIAL_FORM = {
  expenseCategory: 'Labor' as ExpenseCategory,
  amount: '',
  date: new Date().toISOString().split('T')[0],
  linkedBatchNumber: '',
};

const CATEGORIES: ExpenseCategory[] = ['Procurement', 'Transport', 'Labor', 'Electricity', 'Maintenance'];

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Procurement: 'bg-emerald-500 text-white',
  Transport: 'bg-blue-500 text-white',
  Labor: 'bg-amber-500 text-white',
  Electricity: 'bg-indigo-500 text-white',
  Maintenance: 'bg-red-500 text-white',
};

export default function CostManagement({ records, procurements, onAddRecord, onUpdateRecord, onDeleteRecord }: CostProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  // Stats
  const totalCost = records.reduce((sum, r) => sum + r.amount, 0);

  // Category breakdown
  const breakdown = records.reduce((acc, r) => {
    acc[r.expenseCategory] = (acc[r.expenseCategory] || 0) + r.amount;
    return acc;
  }, {} as Record<ExpenseCategory, number>);

  const filteredRecords = records.filter(
    (r) =>
      r.linkedBatchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.expenseCategory.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.amount || !formData.linkedBatchNumber) {
      setError('Please fill in all fields.');
      return;
    }

    const amt = parseFloat(formData.amount);
    if (isNaN(amt) || amt <= 0) {
      setError('Amount must be a positive number.');
      return;
    }

    if (editingId) {
      onUpdateRecord({
        id: editingId,
        expenseCategory: formData.expenseCategory,
        amount: amt,
        date: formData.date,
        linkedBatchNumber: formData.linkedBatchNumber,
      });
    } else {
      onAddRecord({
        id: 'cost-' + Math.random().toString(36).substr(2, 9),
        expenseCategory: formData.expenseCategory,
        amount: amt,
        date: formData.date,
        linkedBatchNumber: formData.linkedBatchNumber,
      });
    }

    setFormData(INITIAL_FORM);
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEdit = (r: CostRecord) => {
    setFormData({
      expenseCategory: r.expenseCategory,
      amount: r.amount.toString(),
      date: r.date,
      linkedBatchNumber: r.linkedBatchNumber,
    });
    setEditingId(r.id);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6" id="cost-module">
      {/* KPI stats & Breakdown row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Total Cost KPI */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[160px]">
          <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Sourcing & Operational Capital</p>
            <h2 className="text-2xl md:text-3xl font-bold text-indigo-900 mt-2">
              ${totalCost.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </h2>
            <p className="text-xs text-slate-500 mt-2">
              Aggregated sourcing acquisitions and mill operating expenses (labor, power, logistics).
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-[10px] text-indigo-600 font-bold uppercase tracking-wider">
            ● Real-time Cost Center Ledger
          </div>
        </div>

        {/* Expenses Category Breakdown */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm lg:col-span-2">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4">Expense Category Distribution</h3>
          <div className="space-y-3">
            {CATEGORIES.map(category => {
              const amount = breakdown[category] || 0;
              const pct = totalCost > 0 ? (amount / totalCost) * 100 : 0;
              return (
                <div key={category} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${CATEGORY_COLORS[category].split(' ')[0]}`}></span>
                      {category}
                    </span>
                    <span>${amount.toLocaleString(undefined, { maximumFractionDigits: 0 })} ({pct.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${CATEGORY_COLORS[category].split(' ')[0]}`}
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Database Operations & Form Card */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
          <h2 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <span className="w-2 h-5 bg-indigo-600 rounded-full shrink-0"></span>
            Operational Expenses Ledger
          </h2>
        </div>
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
          <div className="relative w-full sm:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input
              type="text"
              placeholder="Search by Batch or Category..."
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
            {isFormOpen ? 'Close Form' : 'Log Expense'}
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
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  {editingId ? 'Edit Ledger Expense Entry' : 'Log New Operating Expense'}
                </h3>
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Category select */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Expense Category</label>
                    <select
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.expenseCategory}
                      onChange={(e) => setFormData({ ...formData, expenseCategory: e.target.value as ExpenseCategory })}
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Amount */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-indigo-500" /> Amount ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="e.g. 350.00"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    />
                  </div>

                  {/* Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" /> Date Incurred
                    </label>
                    <input
                      type="date"
                      required
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>

                  {/* Linked Batch */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-indigo-500" /> Linked Batch Number
                    </label>
                    <select
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.linkedBatchNumber}
                      onChange={(e) => setFormData({ ...formData, linkedBatchNumber: e.target.value })}
                      required
                    >
                      <option value="">-- Choose Batch --</option>
                      {procurements.map(b => (
                        <option key={b.id} value={b.batchNumber}>{b.batchNumber} ({b.paddyVariety})</option>
                      ))}
                    </select>
                  </div>

                  {/* Submit */}
                  <div className="flex items-end md:col-start-4">
                    <button
                      type="submit"
                      className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 active:bg-indigo-800 transition-colors"
                    >
                      {editingId ? 'Save Edits' : 'Post Expense'}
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
                <th className="py-3 px-4">Date Incurred</th>
                <th className="py-3 px-4">Linked Batch</th>
                <th className="py-3 px-4">Expense Category</th>
                <th className="py-3 px-4 text-right">Amount ($)</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No matching ledger items found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono">{r.date}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs font-mono">
                        {r.linkedBatchNumber}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded text-[11px] font-semibold ${CATEGORY_COLORS[r.expenseCategory] || 'bg-slate-100 text-slate-800'}`}>
                        {r.expenseCategory}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-950">
                      ${r.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
                            if (confirm(`Are you sure you want to delete this expense of $${r.amount}?`)) {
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
