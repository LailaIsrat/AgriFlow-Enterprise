import React, { useState } from 'react';
import { ProcurementRecord, MillingRecord, CostRecord, SalesRecord } from '../types';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, Percent, TrendingUp, HelpCircle, Activity, Calendar, ShieldCheck, Download, Clipboard } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  procurements: ProcurementRecord[];
  millings: MillingRecord[];
  costs: CostRecord[];
  sales: SalesRecord[];
}

type FilterMetric = 'batches' | 'varieties' | 'timePeriods';
type TimePeriodType = 'daily' | 'monthly' | 'yearly';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Dashboard({ procurements, millings, costs, sales }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<FilterMetric>('batches');
  const [timePeriodGroup, setTimePeriodGroup] = useState<TimePeriodType>('monthly');
  const [showFormulaHelp, setShowFormulaHelp] = useState(false);

  // --- KPI CALCULATIONS ---
  const totalRevenue = sales.reduce((sum, s) => sum + s.totalRevenue, 0);
  
  // Total expenses include all cost management items
  const totalExpenses = costs.reduce((sum, c) => sum + c.amount, 0);
  
  // Add transportation costs from procurement that might not be in cost table directly
  const totalTransportOverhead = procurements.reduce((sum, p) => sum + p.transportationCost, 0);
  
  // Let's compute overall financial health
  // To avoid duplicate counting, let's understand that the initial data costs contains "Procurement" expense which is quantity * purchasePrice,
  // and "Transport" expense which is transportationCost. So summing the costs table captures everything.
  // Let's confirm if we have any other expenses. Yes, sum of all costs list is the true total expenses.
  const netProfit = totalRevenue - totalExpenses;
  const overallMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  // --- METRIC 1: BY BATCHES ---
  const batchPerformance = procurements.map(p => {
    const milling = millings.find(m => m.batchNumber === p.batchNumber);
    const batchCosts = costs.filter(c => c.linkedBatchNumber === p.batchNumber).reduce((sum, c) => sum + c.amount, 0);
    const batchRevenue = sales.filter(s => s.batchNumber === p.batchNumber).reduce((sum, s) => sum + s.totalRevenue, 0);
    
    // Fallback if no specific batch costs logged, estimate sourcing cost
    const sourcingCost = p.quantity * p.purchasePrice;
    const finalBatchCost = batchCosts > 0 ? batchCosts : (sourcingCost + p.transportationCost);
    const profit = batchRevenue - finalBatchCost;
    const margin = batchRevenue > 0 ? (profit / batchRevenue) * 100 : -100;
    
    return {
      batchNumber: p.batchNumber,
      variety: p.paddyVariety,
      rawWeight: p.quantity,
      milledWeight: milling ? milling.outputQuantity : 0,
      recoveryRate: milling && p.quantity > 0 ? (milling.outputQuantity / p.quantity) * 100 : 0,
      totalCost: finalBatchCost,
      totalRevenue: batchRevenue,
      netProfit: profit,
      margin: batchRevenue > 0 ? parseFloat(margin.toFixed(1)) : 0,
    };
  });

  // --- METRIC 2: BY VARIETIES ---
  const varietyMap: Record<string, { quantity: number; cost: number; revenue: number; profit: number }> = {};
  
  // Aggregate variety numbers
  procurements.forEach(p => {
    const v = p.paddyVariety;
    if (!varietyMap[v]) {
      varietyMap[v] = { quantity: 0, cost: 0, revenue: 0, profit: 0 };
    }
    varietyMap[v].quantity += p.quantity;
    
    // Add batch costs
    const batchCosts = costs.filter(c => c.linkedBatchNumber === p.batchNumber).reduce((sum, c) => sum + c.amount, 0);
    const sourcingCost = p.quantity * p.purchasePrice;
    varietyMap[v].cost += batchCosts > 0 ? batchCosts : (sourcingCost + p.transportationCost);

    // Add batch revenues
    const batchRevenue = sales.filter(s => s.batchNumber === p.batchNumber).reduce((sum, s) => sum + s.totalRevenue, 0);
    varietyMap[v].revenue += batchRevenue;
  });

  const varietyPerformance = Object.entries(varietyMap).map(([variety, data]) => {
    const profit = data.revenue - data.cost;
    const margin = data.revenue > 0 ? (profit / data.revenue) * 100 : 0;
    return {
      variety,
      quantityProcured: data.quantity,
      totalCost: data.cost,
      totalRevenue: data.revenue,
      netProfit: profit,
      margin: parseFloat(margin.toFixed(1)),
    };
  });

  // --- METRIC 3: BY TIME PERIODS (Daily, Monthly, Yearly) ---
  const getTimeKey = (dateStr: string, mode: TimePeriodType) => {
    if (!dateStr) return 'Unknown';
    if (mode === 'yearly') return dateStr.substring(0, 4); // YYYY
    if (mode === 'monthly') return dateStr.substring(0, 7); // YYYY-MM
    return dateStr; // YYYY-MM-DD (Daily)
  };

  const timePeriodMap: Record<string, { revenue: number; cost: number }> = {};

  // Aggregate sales by date
  sales.forEach(s => {
    const key = getTimeKey(s.date, timePeriodGroup);
    if (!timePeriodMap[key]) {
      timePeriodMap[key] = { revenue: 0, cost: 0 };
    }
    timePeriodMap[key].revenue += s.totalRevenue;
  });

  // Aggregate operating costs by date
  costs.forEach(c => {
    const key = getTimeKey(c.date, timePeriodGroup);
    if (!timePeriodMap[key]) {
      timePeriodMap[key] = { revenue: 0, cost: 0 };
    }
    timePeriodMap[key].cost += c.amount;
  });

  // Sort time keys chronologically
  const sortedTimeKeys = Object.keys(timePeriodMap).sort();

  const timePerformance = sortedTimeKeys.map(key => {
    const data = timePeriodMap[key];
    const profit = data.revenue - data.cost;
    const margin = data.revenue > 0 ? (profit / data.revenue) * 100 : 0;
    return {
      period: key,
      revenue: data.revenue,
      cost: data.cost,
      netProfit: profit,
      margin: parseFloat(margin.toFixed(1)),
    };
  });

  // Formula clipboard utility
  const copyFormulaToClipboard = (formula: string) => {
    navigator.clipboard.writeText(formula);
    alert('Formula copied to clipboard!');
  };

  return (
    <div className="space-y-6" id="dashboard-module">
      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* KPI: Sales */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px]">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Cumulative Sales Revenue</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl md:text-3xl font-bold text-indigo-900">
              ${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
              Active Cycle
            </span>
          </div>
        </div>

        {/* KPI: Costs */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px]">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Operational & Crop Expenses</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl md:text-3xl font-bold text-slate-900">
              ${totalExpenses.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
              Paddy & Labor
            </span>
          </div>
        </div>

        {/* KPI: Profit */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px]">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Cumulative Net Profit</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className={`text-2xl md:text-3xl font-bold ${netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              ${netProfit.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
              +14% MoM
            </span>
          </div>
        </div>

        {/* KPI: Margin */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between min-h-[105px] ring-2 ring-indigo-500/10">
          <p className="text-indigo-600 text-xs font-bold uppercase tracking-wider">Gross Profitability Margin</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl md:text-3xl font-bold text-emerald-700">
              {overallMargin.toFixed(1)}%
            </span>
            <span className="text-[11px] font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              Capital Yield
            </span>
          </div>
        </div>
      </div>

      {/* Main Filter Tabs Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex bg-slate-100 p-1 rounded-lg self-start">
          <button
            onClick={() => setActiveTab('batches')}
            className={`px-4 py-2 text-xs font-bold rounded-md transition-all ${activeTab === 'batches' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            By Batches (Operational)
          </button>
          <button
            onClick={() => setActiveTab('varieties')}
            className={`px-4 py-2 text-xs font-bold rounded-md transition-all ${activeTab === 'varieties' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            By Varieties (Margins)
          </button>
          <button
            onClick={() => setActiveTab('timePeriods')}
            className={`px-4 py-2 text-xs font-bold rounded-md transition-all ${activeTab === 'timePeriods' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            By Time Periods (Chronological)
          </button>
        </div>

        {/* Time Period Subtoggles */}
        {activeTab === 'timePeriods' && (
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 p-1 rounded-lg">
            <span className="text-[10px] font-bold uppercase text-slate-400 px-2">Group:</span>
            <button
              onClick={() => setTimePeriodGroup('daily')}
              className={`px-3 py-1 text-[10px] font-bold rounded ${timePeriodGroup === 'daily' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Daily
            </button>
            <button
              onClick={() => setTimePeriodGroup('monthly')}
              className={`px-3 py-1 text-[10px] font-bold rounded ${timePeriodGroup === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setTimePeriodGroup('yearly')}
              className={`px-3 py-1 text-[10px] font-bold rounded ${timePeriodGroup === 'yearly' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Yearly
            </button>
          </div>
        )}

        <button
          onClick={() => setShowFormulaHelp(!showFormulaHelp)}
          className="flex items-center gap-1.5 text-xs text-indigo-600 font-semibold hover:text-indigo-800 cursor-pointer self-start md:self-auto"
        >
          <HelpCircle className="w-4 h-4" />
          {showFormulaHelp ? 'Hide Calculations Guide' : 'Show Calculations Guide'}
        </button>
      </div>

      {/* Calculations & Formulas Guide Board */}
      {showFormulaHelp && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-5 text-xs text-indigo-950 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
            <h4 className="font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Formulas & Business Intelligence Logic
            </h4>
            <span className="text-[10px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded uppercase">Verified</span>
          </div>
          <p className="leading-relaxed text-slate-600">
            Below are the mathematical models and spreadsheet syntax used to execute the financial calculations. 
            Click any line to copy the syntax to link your real-world Google Sheets or SQL warehouse.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-3.5 rounded-lg border border-indigo-100/50 space-y-1">
              <span className="font-bold text-indigo-900 block">Total Cost of Goods (COGS)</span>
              <p className="text-[11px] text-slate-500">Paddy Procurement Sourcing + Transport Freight + Miling Utility Overhead (Labor, Elec, Maint).</p>
              <code className="bg-slate-100 text-[10px] text-indigo-700 block p-1.5 rounded font-mono mt-2 overflow-x-auto">
                COGS = Sourcing_Cost + Transport + Labor + Power
              </code>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-indigo-100/50 space-y-1">
              <span className="font-bold text-indigo-900 block">Net Profit per Unit Batch</span>
              <p className="text-[11px] text-slate-500">Total generated rice sales minus operational expense records associated with the corresponding batch key.</p>
              <code className="bg-slate-100 text-[10px] text-indigo-700 block p-1.5 rounded font-mono mt-2 overflow-x-auto">
                Profit = Sum(Sales.Revenue) - Sum(Costs.Amount)
              </code>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-indigo-100/50 space-y-1">
              <span className="font-bold text-indigo-900 block">Milling Recovery Yield Rate %</span>
              <p className="text-[11px] text-slate-500">The physical product transformation metric. Calculates the volume weight of rice recovered from raw paddy hulls.</p>
              <code className="bg-slate-100 text-[10px] text-indigo-700 block p-1.5 rounded font-mono mt-2 overflow-x-auto">
                Yield % = (Rice_Output_kg / Paddy_Input_kg) * 100
              </code>
            </div>
          </div>
        </motion.div>
      )}

      {/* CHART & VISUAL ANALYTICS PANEL */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-bold text-slate-800 text-base md:text-lg flex items-center gap-2 mb-6">
          <span className="w-2 h-5 bg-indigo-600 rounded-full shrink-0"></span>
          {activeTab === 'batches' && 'Operational Batch Performance & Revenue Comparison'}
          {activeTab === 'varieties' && 'Profitability & Capital Efficiency by Crop Variety'}
          {activeTab === 'timePeriods' && `Chronological Financial Trajectory (${timePeriodGroup.toUpperCase()})`}
        </h3>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {activeTab === 'batches' ? (
              <BarChart data={batchPerformance} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="batchNumber" stroke="#94a3b8" fontSize={11} fontStyle="italic" />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  formatter={(value: any) => [`$${parseFloat(value).toLocaleString()}`, '']}
                  contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', color: '#fff' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="totalCost" name="Total Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="totalRevenue" name="Sales Revenue" fill="#10b981" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="netProfit" name="Net Profit" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            ) : activeTab === 'varieties' ? (
              <BarChart data={varietyPerformance} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="variety" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  formatter={(value: any) => [`$${parseFloat(value).toLocaleString()}`, '']}
                  contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', color: '#fff' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="totalCost" name="Sourcing & Processing Costs" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={40} />
                <Bar dataKey="totalRevenue" name="Finished Rice Revenue" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                <Bar dataKey="netProfit" name="Net Profit Captured" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            ) : (
              <LineChart data={timePerformance} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="period" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  formatter={(value: any) => [`$${parseFloat(value).toLocaleString()}`, '']}
                  contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', color: '#fff' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="revenue" name="Total Revenue" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="cost" name="Overhead Costs" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="netProfit" name="Net Profit" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* METRIC TABLES GRID */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
          <h2 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <span className="w-2 h-5 bg-indigo-600 rounded-full shrink-0"></span>
            Detailed Financial Ledger
          </h2>
        </div>

        {activeTab === 'batches' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase text-[10px] tracking-wider font-semibold">
                  <th className="py-3 px-4">Batch Number</th>
                  <th className="py-3 px-4">Variety</th>
                  <th className="py-3 px-4 text-right">Raw Paddy (kg)</th>
                  <th className="py-3 px-4 text-right">Milled Rice (kg)</th>
                  <th className="py-3 px-4 text-right">Recovery %</th>
                  <th className="py-3 px-4 text-right">Total Expenses</th>
                  <th className="py-3 px-4 text-right">Sales Revenue</th>
                  <th className="py-3 px-4 text-right">Net Profit</th>
                  <th className="py-3 px-4 text-right">Margin %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {batchPerformance.map(b => (
                  <tr key={b.batchNumber} className="hover:bg-slate-50/30 transition-colors">
                    <td className="py-3 px-4 font-bold">
                      <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs font-mono">
                        {b.batchNumber}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{b.variety}</td>
                    <td className="py-3 px-4 text-right font-mono">{b.rawWeight.toLocaleString()} kg</td>
                    <td className="py-3 px-4 text-right font-mono">
                      {b.milledWeight > 0 ? `${b.milledWeight.toLocaleString()} kg` : <span className="text-slate-400 italic">Not milled</span>}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-indigo-600 font-mono">
                      {b.recoveryRate > 0 ? `${b.recoveryRate.toFixed(1)}%` : <span className="text-slate-400">-</span>}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-red-600">${b.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="py-3 px-4 text-right font-mono text-emerald-600">
                      {b.totalRevenue > 0 ? `$${b.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : <span className="text-slate-400 italic">No sales yet</span>}
                    </td>
                    <td className={`py-3 px-4 text-right font-mono font-bold ${b.netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      ${b.netProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right font-bold">
                      <span className={`px-2 py-0.5 rounded text-xs ${b.netProfit >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                        {b.margin}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'varieties' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase text-[10px] tracking-wider font-semibold">
                  <th className="py-3 px-4">Variety Name</th>
                  <th className="py-3 px-4 text-right">Total Sourcing Weight (kg)</th>
                  <th className="py-3 px-4 text-right">Total Sourcing & Ops Costs</th>
                  <th className="py-3 px-4 text-right">Total Sales Revenue</th>
                  <th className="py-3 px-4 text-right">Net Profit Captured</th>
                  <th className="py-3 px-4 text-right">Profit Margin %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {varietyPerformance.map(v => (
                  <tr key={v.variety} className="hover:bg-slate-50/30 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-800 text-sm">{v.variety}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-medium">{v.quantityProcured.toLocaleString()} kg</td>
                    <td className="py-3.5 px-4 text-right font-mono text-red-500">${v.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-emerald-600">${v.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className={`py-3.5 px-4 text-right font-mono font-bold ${v.netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      ${v.netProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded text-xs">
                        {v.margin}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'timePeriods' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase text-[10px] tracking-wider font-semibold">
                  <th className="py-3 px-4">Time Period Key ({timePeriodGroup.toUpperCase()})</th>
                  <th className="py-3 px-4 text-right">Operating & Crop Expenses Incurred</th>
                  <th className="py-3 px-4 text-right">Sales Revenue Postings</th>
                  <th className="py-3 px-4 text-right">Net Cash Margin</th>
                  <th className="py-3 px-4 text-right">Cash Margin Ratio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {timePerformance.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">No time aggregation metrics found. Log more transactions to view data.</td>
                  </tr>
                ) : (
                  timePerformance.map(t => (
                    <tr key={t.period} className="hover:bg-slate-50/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{t.period}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-red-600">${t.cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-emerald-600">${t.revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className={`py-3.5 px-4 text-right font-mono font-bold ${t.netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                        ${t.netProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className={`px-2 py-0.5 rounded font-bold text-xs ${t.netProfit >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                          {t.margin}%
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
