import React, { useState } from 'react';
import { ProcurementRecord } from '../types';
import { Plus, Search, Calendar, User, FileText, Scale, DollarSign, Truck, Trash2, Edit3, X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProcurementProps {
  records: ProcurementRecord[];
  onAddRecord: (record: ProcurementRecord) => void;
  onUpdateRecord: (record: ProcurementRecord) => void;
  onDeleteRecord: (id: string) => void;
}

const INITIAL_FORM = {
  date: new Date().toISOString().split('T')[0],
  supplierId: '',
  paddyVariety: 'Basmati',
  batchNumber: '',
  quantity: '',
  purchasePrice: '',
  transportationCost: '',
};

export default function Procurement({ records, onAddRecord, onUpdateRecord, onDeleteRecord }: ProcurementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  // Stats calculation
  const totalWeightKg = records.reduce((sum, r) => sum + r.quantity, 0);
  const totalWeightTons = totalWeightKg / 1000;
  const totalPurchaseValue = records.reduce((sum, r) => sum + (r.quantity * r.purchasePrice), 0);
  const totalTransportCost = records.reduce((sum, r) => sum + r.transportationCost, 0);
  const totalSpending = totalPurchaseValue + totalTransportCost;
  const averagePricePerKg = records.length > 0 ? (totalPurchaseValue / totalWeightKg) : 0;

  const filteredRecords = records.filter(
    (r) =>
      r.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.supplierId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.paddyVariety.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!formData.supplierId || !formData.batchNumber || !formData.quantity || !formData.purchasePrice || !formData.transportationCost) {
      setError('Please fill in all fields.');
      return;
    }

    const qty = parseFloat(formData.quantity);
    const price = parseFloat(formData.purchasePrice);
    const trans = parseFloat(formData.transportationCost);

    if (isNaN(qty) || qty <= 0) {
      setError('Quantity must be a positive number.');
      return;
    }
    if (isNaN(price) || price <= 0) {
      setError('Purchase price must be a positive number.');
      return;
    }
    if (isNaN(trans) || trans < 0) {
      setError('Transportation cost must be a non-negative number.');
      return;
    }

    // Check if batch number already exists when creating new
    if (!editingId && records.some(r => r.batchNumber.toUpperCase() === formData.batchNumber.toUpperCase())) {
      setError(`Batch number ${formData.batchNumber.toUpperCase()} already exists. Batch numbers must be unique.`);
      return;
    }

    if (editingId) {
      // Check duplicate batch number excluding current editing row
      if (records.some(r => r.id !== editingId && r.batchNumber.toUpperCase() === formData.batchNumber.toUpperCase())) {
        setError(`Batch number ${formData.batchNumber.toUpperCase()} is already assigned to another record.`);
        return;
      }

      onUpdateRecord({
        id: editingId,
        date: formData.date,
        supplierId: formData.supplierId.toUpperCase(),
        paddyVariety: formData.paddyVariety,
        batchNumber: formData.batchNumber.toUpperCase(),
        quantity: qty,
        purchasePrice: price,
        transportationCost: trans,
      });
    } else {
      onAddRecord({
        id: 'proc-' + Math.random().toString(36).substr(2, 9),
        date: formData.date,
        supplierId: formData.supplierId.toUpperCase(),
        paddyVariety: formData.paddyVariety,
        batchNumber: formData.batchNumber.toUpperCase(),
        quantity: qty,
        purchasePrice: price,
        transportationCost: trans,
      });
    }

    // Reset Form
    setFormData(INITIAL_FORM);
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEdit = (r: ProcurementRecord) => {
    setFormData({
      date: r.date,
      supplierId: r.supplierId,
      paddyVariety: r.paddyVariety,
      batchNumber: r.batchNumber,
      quantity: r.quantity.toString(),
      purchasePrice: r.purchasePrice.toString(),
      transportationCost: r.transportationCost.toString(),
    });
    setEditingId(r.id);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6" id="procurement-module">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px]">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Paddy Procured</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-slate-900">
              {totalWeightKg.toLocaleString()} kg
            </span>
            <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 font-mono">
              {totalWeightTons.toFixed(1)} MT
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px]">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Contract Sourcing</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-indigo-900">
              ${totalSpending.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-150">
              Incl. Freight
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px]">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Avg Sourcing Rate</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-slate-900">
              ${averagePricePerKg.toFixed(2)}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
              per kg raw
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px] ring-2 ring-indigo-500/10">
          <p className="text-indigo-600 text-xs font-bold uppercase tracking-wider">Active Batches Registered</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-indigo-900">
              {records.length}
            </span>
            <span className="text-[11px] font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              Procured Status
            </span>
          </div>
        </div>
      </div>

      {/* Main Content & Form */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
          <h2 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <span className="w-2 h-5 bg-indigo-600 rounded-full shrink-0"></span>
            Paddy Procurement Ledger & Contracts
          </h2>
        </div>
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-80">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Search className="h-4 w-4 text-slate-400" />
              </span>
              <input
                type="text"
                placeholder="Search by Batch, Supplier, Variety..."
                className="pl-9 pr-4 py-2 w-full border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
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
            {isFormOpen ? 'Close Form' : 'Add Procurement'}
          </button>
        </div>

        {/* Add / Edit Form Drawer */}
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
                  {editingId ? 'Edit Procurement Contract' : 'Register New Paddy Procurement Shipment'}
                </h3>
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" /> Date
                    </label>
                    <input
                      type="date"
                      required
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>

                  {/* Supplier ID */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-indigo-500" /> Supplier ID
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. SUP-101"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.supplierId}
                      onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                    />
                  </div>

                  {/* Paddy Variety */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-indigo-500" /> Paddy Variety
                    </label>
                    <select
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.paddyVariety}
                      onChange={(e) => setFormData({ ...formData, paddyVariety: e.target.value })}
                    >
                      <option value="Basmati">Basmati</option>
                      <option value="Jasmine">Jasmine</option>
                      <option value="Sona Masuri">Sona Masuri</option>
                      <option value="Ponni">Ponni</option>
                      <option value="IR64">IR64</option>
                    </select>
                  </div>

                  {/* Batch Number */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-indigo-500" /> Batch Number
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. BT-007"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.batchNumber}
                      onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                    />
                  </div>

                  {/* Quantity (Weight in kg) */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-indigo-500" /> Quantity (kg)
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 10000"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    />
                  </div>

                  {/* Purchase Price (per kg) */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-indigo-500" /> Price per kg ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="e.g. 1.20"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.purchasePrice}
                      onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                    />
                  </div>

                  {/* Transportation Cost */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-indigo-500" /> Transport Cost ($)
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 800"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.transportationCost}
                      onChange={(e) => setFormData({ ...formData, transportationCost: e.target.value })}
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 active:bg-indigo-800 transition-colors"
                    >
                      {editingId ? 'Save Edits' : 'Register Contract'}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Database Table view */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Batch Number</th>
                <th className="py-3 px-4">Supplier ID</th>
                <th className="py-3 px-4">Paddy Variety</th>
                <th className="py-3 px-4 text-right">Quantity (kg)</th>
                <th className="py-3 px-4 text-right">Rate / kg</th>
                <th className="py-3 px-4 text-right">Logistics</th>
                <th className="py-3 px-4 text-right">Procurement Cost</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No procurement records found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => {
                  const itemCost = r.quantity * r.purchasePrice;
                  return (
                    <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4 font-mono">{r.date}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs font-mono">
                          {r.batchNumber}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono">{r.supplierId}</td>
                      <td className="py-3.5 px-4">{r.paddyVariety}</td>
                      <td className="py-3.5 px-4 text-right font-medium">{r.quantity.toLocaleString()} kg</td>
                      <td className="py-3.5 px-4 text-right font-mono">${r.purchasePrice.toFixed(2)}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-500">${r.transportationCost.toLocaleString()}</td>
                      <td className="py-3.5 px-4 text-right font-semibold text-slate-900 font-mono">
                        ${(itemCost + r.transportationCost).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
                              if (confirm(`Are you sure you want to delete Batch ${r.batchNumber}?`)) {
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
