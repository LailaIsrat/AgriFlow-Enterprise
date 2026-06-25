import React, { useState } from 'react';
import { MillingRecord, ProcurementRecord } from '../types';
import { Plus, Search, Calendar, FileText, Scale, Trash2, Edit3, X, AlertCircle, Percent, Sprout } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MillingProps {
  records: MillingRecord[];
  procurements: ProcurementRecord[];
  onAddRecord: (record: MillingRecord) => void;
  onUpdateRecord: (record: MillingRecord) => void;
  onDeleteRecord: (id: string) => void;
}

const INITIAL_FORM = {
  batchNumber: '',
  millingDate: new Date().toISOString().split('T')[0],
  inputQuantity: '',
  outputQuantity: '',
  branOutput: '',
  huskOutput: '',
  wastage: '',
};

export default function Milling({ records, procurements, onAddRecord, onUpdateRecord, onDeleteRecord }: MillingProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  // Stats
  const totalInputPaddy = records.reduce((sum, r) => sum + r.inputQuantity, 0);
  const totalOutputRice = records.reduce((sum, r) => sum + r.outputQuantity, 0);
  const totalBran = records.reduce((sum, r) => sum + r.branOutput, 0);
  const totalHusk = records.reduce((sum, r) => sum + r.huskOutput, 0);
  const totalWastage = records.reduce((sum, r) => sum + r.wastage, 0);
  const averageYieldRate = totalInputPaddy > 0 ? (totalOutputRice / totalInputPaddy) * 100 : 0;

  const filteredRecords = records.filter(
    (r) =>
      r.batchNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Available batch numbers from procurement that are NOT milled yet (or if editing, include currently editing batch)
  const availableBatches = procurements.filter(
    p => !records.some(r => r.batchNumber === p.batchNumber) || p.batchNumber === formData.batchNumber
  );

  const handleBatchChange = (batchNum: string) => {
    const selectedProcurement = procurements.find(p => p.batchNumber === batchNum);
    if (selectedProcurement) {
      // Auto-suggest realistic defaults (65% Rice, 18% Bran, 12% Husk, 5% Wastage)
      const inputQty = selectedProcurement.quantity;
      setFormData({
        ...formData,
        batchNumber: batchNum,
        inputQuantity: inputQty.toString(),
        outputQuantity: Math.round(inputQty * 0.65).toString(),
        branOutput: Math.round(inputQty * 0.18).toString(),
        huskOutput: Math.round(inputQty * 0.12).toString(),
        wastage: Math.round(inputQty * 0.05).toString(),
      });
    } else {
      setFormData({ ...formData, batchNumber: batchNum });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.batchNumber || !formData.inputQuantity || !formData.outputQuantity || !formData.branOutput || !formData.huskOutput || !formData.wastage) {
      setError('Please fill in all fields.');
      return;
    }

    const input = parseFloat(formData.inputQuantity);
    const output = parseFloat(formData.outputQuantity);
    const bran = parseFloat(formData.branOutput);
    const husk = parseFloat(formData.huskOutput);
    const waste = parseFloat(formData.wastage);

    if (isNaN(input) || input <= 0) {
      setError('Input quantity must be positive.');
      return;
    }
    if (isNaN(output) || output < 0 || isNaN(bran) || bran < 0 || isNaN(husk) || husk < 0 || isNaN(waste) || waste < 0) {
      setError('All output and byproduct metrics must be non-negative numbers.');
      return;
    }

    // Material Balance Check
    const sumOutputs = output + bran + husk + waste;
    const errorMargin = Math.abs(input - sumOutputs);
    // Allow small margin of error (e.g. 5kg) for rounding, but warn or prevent crazy numbers
    if (errorMargin > 20) {
      setError(`Material balance mismatch. Paddy input (${input} kg) must equal sum of outputs: Rice + Bran + Husk + Wastage = ${sumOutputs} kg. (Current discrepancy: ${errorMargin} kg)`);
      return;
    }

    if (editingId) {
      onUpdateRecord({
        id: editingId,
        batchNumber: formData.batchNumber,
        millingDate: formData.millingDate,
        inputQuantity: input,
        outputQuantity: output,
        branOutput: bran,
        huskOutput: husk,
        wastage: waste,
      });
    } else {
      onAddRecord({
        id: 'mill-' + Math.random().toString(36).substr(2, 9),
        batchNumber: formData.batchNumber,
        millingDate: formData.millingDate,
        inputQuantity: input,
        outputQuantity: output,
        branOutput: bran,
        huskOutput: husk,
        wastage: waste,
      });
    }

    setFormData(INITIAL_FORM);
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEdit = (r: MillingRecord) => {
    setFormData({
      batchNumber: r.batchNumber,
      millingDate: r.millingDate,
      inputQuantity: r.inputQuantity.toString(),
      outputQuantity: r.outputQuantity.toString(),
      branOutput: r.branOutput.toString(),
      huskOutput: r.huskOutput.toString(),
      wastage: r.wastage.toString(),
    });
    setEditingId(r.id);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6" id="milling-module">
      {/* KPI Overviews */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px]">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Input Paddy Feed</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-slate-900">
              {totalInputPaddy.toLocaleString()} kg
            </span>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-100 font-mono">
              Raw Feed
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px]">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Produced Fine Rice</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-indigo-900">
              {totalOutputRice.toLocaleString()} kg
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
              Premium Yield
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px] ring-2 ring-indigo-500/10">
          <p className="text-indigo-600 text-xs font-bold uppercase tracking-wider">Average Recovery Yield</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-emerald-700">
              {averageYieldRate.toFixed(1)}%
            </span>
            <span className="text-[11px] font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-mono">
              Target: 68%
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px]">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">By-products & Bran</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-slate-900">
              {(totalBran + totalHusk).toLocaleString()} kg
            </span>
            <span className="text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 font-mono">
              Husk & Bran
            </span>
          </div>
        </div>
      </div>

      {/* Main Content & Form */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
          <h2 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <span className="w-2 h-5 bg-indigo-600 rounded-full shrink-0"></span>
            Milling Process Tracking & Yield Analysis
          </h2>
        </div>
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
          <div className="relative w-full sm:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input
              type="text"
              placeholder="Search by Batch Number..."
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
            {isFormOpen ? 'Close Form' : 'Add Milling Record'}
          </button>
        </div>

        {/* Add/Edit Form */}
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
                  {editingId ? 'Edit Milling Run Record' : 'Log New Production Milling Run'}
                </h3>
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Select Batch */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Select Batch</label>
                    <select
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.batchNumber}
                      onChange={(e) => handleBatchChange(e.target.value)}
                      required
                    >
                      <option value="">-- Choose Batch --</option>
                      {availableBatches.map(b => (
                        <option key={b.id} value={b.batchNumber}>
                          {b.batchNumber} ({b.paddyVariety} - {b.quantity.toLocaleString()} kg)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" /> Milling Date
                    </label>
                    <input
                      type="date"
                      required
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.millingDate}
                      onChange={(e) => setFormData({ ...formData, millingDate: e.target.value })}
                    />
                  </div>

                  {/* Input Quantity */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-indigo-500" /> Paddy Input (kg)
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="Paddy quantity used"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.inputQuantity}
                      onChange={(e) => setFormData({ ...formData, inputQuantity: e.target.value })}
                    />
                  </div>

                  {/* Output Quantity */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-emerald-500" /> Rice Output (kg)
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="Milled Rice produced"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.outputQuantity}
                      onChange={(e) => setFormData({ ...formData, outputQuantity: e.target.value })}
                    />
                  </div>

                  {/* Bran Output */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-amber-500" /> Bran By-product (kg)
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="Bran extracted"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.branOutput}
                      onChange={(e) => setFormData({ ...formData, branOutput: e.target.value })}
                    />
                  </div>

                  {/* Husk Output */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-amber-500" /> Husk By-product (kg)
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="Husk extracted"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.huskOutput}
                      onChange={(e) => setFormData({ ...formData, huskOutput: e.target.value })}
                    />
                  </div>

                  {/* Wastage */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-red-500" /> Process Wastage (kg)
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="Unusable wastage"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                      value={formData.wastage}
                      onChange={(e) => setFormData({ ...formData, wastage: e.target.value })}
                    />
                  </div>

                  {/* Submit */}
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 active:bg-indigo-800 transition-colors"
                    >
                      {editingId ? 'Save Edits' : 'Log Milling Run'}
                    </button>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 bg-indigo-50 border border-indigo-100/50 rounded-lg p-3">
                  <span className="font-semibold text-indigo-800">Milling Formula Tip:</span> Raw Paddy Input weight (kg) should fully balance into Output Rice + Bran + Husk + Wastage. Our standard milling yields around 65% Rice, 17% Bran, 12% Husk, and 6% Wastage.
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Database table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-3 px-4">Milling Date</th>
                <th className="py-3 px-4">Batch ID</th>
                <th className="py-3 px-4 text-right">Input Paddy (kg)</th>
                <th className="py-3 px-4 text-right">Output Rice (kg)</th>
                <th className="py-3 px-4 text-right">Bran (kg)</th>
                <th className="py-3 px-4 text-right">Husk (kg)</th>
                <th className="py-3 px-4 text-right">Wastage (kg)</th>
                <th className="py-3 px-4 text-right">Yield Rate (%)</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No milling process records found. Select "Add Milling Record" to load a procured batch into production.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => {
                  const yieldRate = r.inputQuantity > 0 ? (r.outputQuantity / r.inputQuantity) * 100 : 0;
                  return (
                    <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4 font-mono">{r.millingDate}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs font-mono">
                          {r.batchNumber}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium">{r.inputQuantity.toLocaleString()} kg</td>
                      <td className="py-3.5 px-4 text-right font-semibold text-emerald-600">{r.outputQuantity.toLocaleString()} kg</td>
                      <td className="py-3.5 px-4 text-right text-slate-500">{r.branOutput.toLocaleString()} kg</td>
                      <td className="py-3.5 px-4 text-right text-slate-500">{r.huskOutput.toLocaleString()} kg</td>
                      <td className="py-3.5 px-4 text-right text-red-500">{r.wastage.toLocaleString()} kg</td>
                      <td className="py-3.5 px-4 text-right font-bold text-indigo-600">{yieldRate.toFixed(1)}%</td>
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
                              if (confirm(`Are you sure you want to delete milling run for Batch ${r.batchNumber}?`)) {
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
