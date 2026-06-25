import React, { useState, useEffect } from 'react';
import { ProcurementRecord, MillingRecord, CostRecord, SalesRecord } from './types';
import { initialProcurements, initialMillings, initialCosts, initialSales } from './data/initialData';

// Component imports
import Dashboard from './components/Dashboard';
import Procurement from './components/Procurement';
import Milling from './components/Milling';
import CostManagement from './components/CostManagement';
import Sales from './components/Sales';
import SchemaGuide from './components/SchemaGuide';

// Icons
import {
  TrendingUp,
  Scale,
  Settings,
  DollarSign,
  ShoppingCart,
  Database,
  RefreshCw,
  Info
} from 'lucide-react';

export default function App() {
  const [activeModule, setActiveModule] = useState<string>('dashboard');

  // --- STATE MANAGERS & LOCALSTORAGE SYNC ---
  const [procurements, setProcurements] = useState<ProcurementRecord[]>(() => {
    const saved = localStorage.getItem('paddy_procurements');
    return saved ? JSON.parse(saved) : initialProcurements;
  });

  const [millings, setMillings] = useState<MillingRecord[]>(() => {
    const saved = localStorage.getItem('paddy_millings');
    return saved ? JSON.parse(saved) : initialMillings;
  });

  const [costs, setCosts] = useState<CostRecord[]>(() => {
    const saved = localStorage.getItem('paddy_costs');
    return saved ? JSON.parse(saved) : initialCosts;
  });

  const [sales, setSales] = useState<SalesRecord[]>(() => {
    const saved = localStorage.getItem('paddy_sales');
    return saved ? JSON.parse(saved) : initialSales;
  });

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('paddy_procurements', JSON.stringify(procurements));
  }, [procurements]);

  useEffect(() => {
    localStorage.setItem('paddy_millings', JSON.stringify(millings));
  }, [millings]);

  useEffect(() => {
    localStorage.setItem('paddy_costs', JSON.stringify(costs));
  }, [costs]);

  useEffect(() => {
    localStorage.setItem('paddy_sales', JSON.stringify(sales));
  }, [sales]);

  // Reset helper
  const handleResetData = () => {
    if (window.confirm('Are you sure you want to reset all records to the default mock dataset? Your additions will be lost.')) {
      setProcurements(initialProcurements);
      setMillings(initialMillings);
      setCosts(initialCosts);
      setSales(initialSales);
      localStorage.removeItem('paddy_procurements');
      localStorage.removeItem('paddy_millings');
      localStorage.removeItem('paddy_costs');
      localStorage.removeItem('paddy_sales');
    }
  };

  // --- CRUD ACTIONS ---
  // Procurement
  const handleAddProcurement = (rec: ProcurementRecord) => {
    setProcurements(prev => [rec, ...prev]);
  };
  const handleUpdateProcurement = (updated: ProcurementRecord) => {
    setProcurements(prev => prev.map(p => p.id === updated.id ? updated : p));
  };
  const handleDeleteProcurement = (id: string) => {
    setProcurements(prev => prev.filter(p => p.id !== id));
  };

  // Milling
  const handleAddMilling = (rec: MillingRecord) => {
    setMillings(prev => [rec, ...prev]);
  };
  const handleUpdateMilling = (updated: MillingRecord) => {
    setMillings(prev => prev.map(m => m.id === updated.id ? updated : m));
  };
  const handleDeleteMilling = (id: string) => {
    setMillings(prev => prev.filter(m => m.id !== id));
  };

  // Costs
  const handleAddCost = (rec: CostRecord) => {
    setCosts(prev => [rec, ...prev]);
  };
  const handleUpdateCost = (updated: CostRecord) => {
    setCosts(prev => prev.map(c => c.id === updated.id ? updated : c));
  };
  const handleDeleteCost = (id: string) => {
    setCosts(prev => prev.filter(c => c.id !== id));
  };

  // Sales
  const handleAddSales = (rec: SalesRecord) => {
    setSales(prev => [rec, ...prev]);
  };
  const handleUpdateSales = (updated: SalesRecord) => {
    setSales(prev => prev.map(s => s.id === updated.id ? updated : s));
  };
  const handleDeleteSales = (id: string) => {
    setSales(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="flex flex-col min-h-screen w-full bg-slate-100 font-sans text-slate-800" id="root-container">
      {/* Upper Navigation Header */}
      <header className="h-16 bg-indigo-900 text-white flex items-center justify-between px-6 shrink-0 shadow-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-400 rounded flex items-center justify-center font-bold text-indigo-900">P</div>
          <h1 className="text-sm md:text-lg font-semibold tracking-tight">AgriFlow Enterprise | Integrated Paddy & Rice Platform</h1>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <button
            onClick={handleResetData}
            className="flex items-center gap-1.5 text-xs font-semibold text-indigo-200 hover:text-white bg-indigo-800/40 hover:bg-indigo-800/80 px-3 py-1.5 rounded-lg border border-indigo-700/50 transition-all cursor-pointer"
            title="Reset Database to Default Samples"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Demo Data</span>
          </button>

          <div className="hidden md:flex flex-col items-end">
            <span className="text-indigo-200 text-xs uppercase tracking-widest font-bold">System Status</span>
            <span className="flex items-center gap-1.5 text-xs"><span className="w-2 h-2 rounded-full bg-emerald-400"></span> Operational</span>
          </div>
          <div className="hidden md:block w-px h-8 bg-indigo-800"></div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="font-medium text-xs leading-none">Architect Admin</p>
              <p className="text-[10px] text-indigo-300 mt-1 italic">Enterprise Lead</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-indigo-700 border border-indigo-500 flex items-center justify-center font-bold text-xs text-indigo-200">
              AA
            </div>
          </div>
        </div>
      </header>

      {/* Sub-navigation Menu */}
      <nav className="h-12 bg-white border-b border-slate-200 flex items-center px-6 gap-4 md:gap-8 shrink-0 overflow-x-auto sticky top-16 z-40">
        <button
          onClick={() => setActiveModule('dashboard')}
          className={`h-full px-2 border-b-2 text-xs md:text-sm font-semibold transition-all whitespace-nowrap ${
            activeModule === 'dashboard'
              ? 'border-indigo-600 text-indigo-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-indigo-600'
          }`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveModule('procurement')}
          className={`h-full px-2 border-b-2 text-xs md:text-sm font-semibold transition-all whitespace-nowrap ${
            activeModule === 'procurement'
              ? 'border-indigo-600 text-indigo-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-indigo-600'
          }`}
        >
          Paddy Procurement
        </button>
        <button
          onClick={() => setActiveModule('milling')}
          className={`h-full px-2 border-b-2 text-xs md:text-sm font-semibold transition-all whitespace-nowrap ${
            activeModule === 'milling'
              ? 'border-indigo-600 text-indigo-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-indigo-600'
          }`}
        >
          Milling Ops
        </button>
        <button
          onClick={() => setActiveModule('costs')}
          className={`h-full px-2 border-b-2 text-xs md:text-sm font-semibold transition-all whitespace-nowrap ${
            activeModule === 'costs'
              ? 'border-indigo-600 text-indigo-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-indigo-600'
          }`}
        >
          Cost Center
        </button>
        <button
          onClick={() => setActiveModule('sales')}
          className={`h-full px-2 border-b-2 text-xs md:text-sm font-semibold transition-all whitespace-nowrap ${
            activeModule === 'sales'
              ? 'border-indigo-600 text-indigo-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-indigo-600'
          }`}
        >
          Sales & Revenue
        </button>
        <button
          onClick={() => setActiveModule('schema')}
          className={`h-full px-2 border-b-2 text-xs md:text-sm font-semibold transition-all whitespace-nowrap md:ml-auto ${
            activeModule === 'schema'
              ? 'border-indigo-600 text-indigo-600 font-bold'
              : 'border-transparent text-indigo-600 hover:text-indigo-800'
          }`}
        >
          System Schema
        </button>
      </nav>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        {/* Dynamic Display of active module component */}
        <div className="transition-all duration-150">
          {activeModule === 'dashboard' && (
            <Dashboard
              procurements={procurements}
              millings={millings}
              costs={costs}
              sales={sales}
            />
          )}

          {activeModule === 'procurement' && (
            <Procurement
              records={procurements}
              onAddRecord={handleAddProcurement}
              onUpdateRecord={handleUpdateProcurement}
              onDeleteRecord={handleDeleteProcurement}
            />
          )}

          {activeModule === 'milling' && (
            <Milling
              records={millings}
              procurements={procurements}
              onAddRecord={handleAddMilling}
              onUpdateRecord={handleUpdateMilling}
              onDeleteRecord={handleDeleteMilling}
            />
          )}

          {activeModule === 'costs' && (
            <CostManagement
              records={costs}
              procurements={procurements}
              onAddRecord={handleAddCost}
              onUpdateRecord={handleUpdateCost}
              onDeleteRecord={handleDeleteCost}
            />
          )}

          {activeModule === 'sales' && (
            <Sales
              records={sales}
              millings={millings}
              procurements={procurements}
              onAddRecord={handleAddSales}
              onUpdateRecord={handleUpdateSales}
              onDeleteRecord={handleDeleteSales}
            />
          )}

          {activeModule === 'schema' && (
            <SchemaGuide />
          )}
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="h-10 bg-slate-50 border-t border-slate-200 flex items-center justify-between px-6 shrink-0 text-[10px] text-slate-400 mt-auto">
        <div>Platform: AgriFlow Enterprise v2.4.0-Stable</div>
        <div className="flex gap-4">
          <span>Session ID: ENT-PRD-8821</span>
          <span>Auto-sync: Active (2m ago)</span>
        </div>
      </footer>
    </div>
  );
}

