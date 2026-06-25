import React from 'react';
import { Database, Link, BarChart2, CheckCircle } from 'lucide-react';

export default function SchemaGuide() {
  return (
    <div className="space-y-8" id="schema-guide">
      {/* Overview Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-3">
          <Database className="w-5 h-5 text-indigo-600" />
          Enterprise Database Schema Design
        </h2>
        <p className="text-slate-600 text-sm leading-relaxed">
          This system is designed using a Relational Database schema (suitable for systems like PostgreSQL, MySQL, 
          or Google Sheets with App Sheet / power queries). Below is the fully normalized schema configuration, 
          table relationships, and the analytical logic to construct an integrated business intelligence dashboard.
        </p>
      </div>

      {/* Relational Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Table 1: Paddy Procurement */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 p-4">
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Table 1</span>
            <h3 className="font-bold text-slate-800 text-base">paddy_procurement</h3>
            <p className="text-xs text-slate-500 mt-1">Tracks the purchasing of raw paddy from farm suppliers.</p>
          </div>
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wide">
                  <th className="py-2 font-semibold">Column Name</th>
                  <th className="py-2 font-semibold">Data Type</th>
                  <th className="py-2 font-semibold">Key Type</th>
                  <th className="py-2 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">id</td>
                  <td className="py-2">VARCHAR(50)</td>
                  <td className="py-2 font-medium text-slate-700">PRIMARY KEY</td>
                  <td className="py-2">Unique identifier for procurement row</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">date</td>
                  <td className="py-2">DATE</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Date of purchasing / agreement</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">supplier_id</td>
                  <td className="py-2">VARCHAR(50)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Unique ID of the farmer/supplier</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">paddy_variety</td>
                  <td className="py-2">VARCHAR(100)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Type of paddy variety (e.g., Basmati)</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">batch_number</td>
                  <td className="py-2">VARCHAR(50)</td>
                  <td className="py-2 font-medium text-amber-600">UNIQUE INDEX</td>
                  <td className="py-2">The key logical operational tracking unit</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">quantity</td>
                  <td className="py-2">DECIMAL(12,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Raw paddy weight purchased in kilograms</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">purchase_price</td>
                  <td className="py-2">DECIMAL(10,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Purchase price per kg</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">transportation_cost</td>
                  <td className="py-2">DECIMAL(10,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Logistical delivery expense for shipment</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 2: Milling Process */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 p-4">
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Table 2</span>
            <h3 className="font-bold text-slate-800 text-base">milling_process</h3>
            <p className="text-xs text-slate-500 mt-1">Tracks the output recovery & byproduct yield of milled batches.</p>
          </div>
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wide">
                  <th className="py-2 font-semibold">Column Name</th>
                  <th className="py-2 font-semibold">Data Type</th>
                  <th className="py-2 font-semibold">Key Type</th>
                  <th className="py-2 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">id</td>
                  <td className="py-2">VARCHAR(50)</td>
                  <td className="py-2 font-medium text-slate-700">PRIMARY KEY</td>
                  <td className="py-2">Unique identifier for milling log</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">batch_number</td>
                  <td className="py-2">VARCHAR(50)</td>
                  <td className="py-2 font-medium text-indigo-600">FOREIGN KEY</td>
                  <td className="py-2">Links back to <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px]">paddy_procurement.batch_number</code></td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">milling_date</td>
                  <td className="py-2">DATE</td>
                  <td className="py-2">-</td>
                  <td className="py-2">The date the milling completed</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">input_quantity</td>
                  <td className="py-2">DECIMAL(12,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Paddy feed weight loaded (kg)</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">output_quantity</td>
                  <td className="py-2">DECIMAL(12,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Fine white/brown rice produced (kg)</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">bran_output</td>
                  <td className="py-2">DECIMAL(12,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Byproduct Bran output weight (kg)</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">husk_output</td>
                  <td className="py-2">DECIMAL(12,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Byproduct Husk output weight (kg)</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">wastage</td>
                  <td className="py-2">DECIMAL(12,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Unusable flour dust/stone wastage (kg)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 3: Cost Management */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 p-4">
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Table 3</span>
            <h3 className="font-bold text-slate-800 text-base">cost_management</h3>
            <p className="text-xs text-slate-500 mt-1">Logs general/operational and procurement overhead expenses.</p>
          </div>
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wide">
                  <th className="py-2 font-semibold">Column Name</th>
                  <th className="py-2 font-semibold">Data Type</th>
                  <th className="py-2 font-semibold">Key Type</th>
                  <th className="py-2 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">id</td>
                  <td className="py-2">VARCHAR(50)</td>
                  <td className="py-2 font-medium text-slate-700">PRIMARY KEY</td>
                  <td className="py-2">Unique identifier for expense ledger row</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">expense_category</td>
                  <td className="py-2">VARCHAR(50)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Procurement, Transport, Labor, Electricity, Maintenance</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">amount</td>
                  <td className="py-2">DECIMAL(12,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Monetary amount of expense</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">date</td>
                  <td className="py-2">DATE</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Date the expense was incurred</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">linked_batch_number</td>
                  <td className="py-2">VARCHAR(50)</td>
                  <td className="py-2 font-medium text-indigo-600">FOREIGN KEY</td>
                  <td className="py-2">Links back to <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px]">paddy_procurement.batch_number</code></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 4: Sales Tracking */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 p-4">
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Table 4</span>
            <h3 className="font-bold text-slate-800 text-base">sales_tracking</h3>
            <p className="text-xs text-slate-500 mt-1">Logs finalized wholesale contracts and outgoing sales of rice.</p>
          </div>
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wide">
                  <th className="py-2 font-semibold">Column Name</th>
                  <th className="py-2 font-semibold">Data Type</th>
                  <th className="py-2 font-semibold">Key Type</th>
                  <th className="py-2 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">id</td>
                  <td className="py-2">VARCHAR(50)</td>
                  <td className="py-2 font-medium text-slate-700">PRIMARY KEY</td>
                  <td className="py-2">Unique identifier for sales invoice</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">date</td>
                  <td className="py-2">DATE</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Invoice / dispatch date</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">customer_name</td>
                  <td className="py-2">VARCHAR(150)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Buyer or wholesale distributor name</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">rice_variety</td>
                  <td className="py-2">VARCHAR(100)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Type of finished rice sold (e.g. Basmati Rice)</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">batch_number</td>
                  <td className="py-2">VARCHAR(50)</td>
                  <td className="py-2 font-medium text-indigo-600">FOREIGN KEY</td>
                  <td className="py-2">Links back to <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px]">paddy_procurement.batch_number</code></td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">quantity_sold</td>
                  <td className="py-2">DECIMAL(12,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Weight of rice sold in kilograms</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">selling_price</td>
                  <td className="py-2">DECIMAL(10,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Unit sale price per kg</td>
                </tr>
                <tr>
                  <td className="py-2 font-mono font-bold text-indigo-600">total_revenue</td>
                  <td className="py-2">DECIMAL(12,2)</td>
                  <td className="py-2">-</td>
                  <td className="py-2">Auto-calculated: quantity_sold * selling_price</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Database Schema Relationships */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-4">
          <Link className="w-5 h-5 text-indigo-600" />
          Entity-Relationship & Join Topology (Star Schema)
        </h3>
        
        <div className="bg-slate-50 rounded-lg p-5 border border-slate-100 flex flex-col md:flex-row gap-6 md:gap-4 items-center justify-between text-xs font-mono text-slate-700">
          <div className="p-3 bg-indigo-50 border border-indigo-100 rounded text-center w-full md:w-1/4">
            <span className="font-bold text-indigo-800 block text-xs">Milling Process</span>
            <span className="text-[10px] text-indigo-600 mt-1 block">milling_process</span>
            <span className="text-[10px] text-slate-500 mt-2 block border-t border-indigo-200 pt-1 font-bold">1 : 1</span>
          </div>

          <div className="text-slate-400 hidden md:block">◀─── [batch_number] ───</div>

          <div className="p-3 bg-emerald-50 border border-emerald-100 rounded text-center w-full md:w-1/4 relative">
            <span className="font-bold text-emerald-800 block text-xs">Paddy Procurement</span>
            <span className="text-[10px] text-emerald-600 mt-1 block">paddy_procurement</span>
            <span className="text-[10px] text-amber-700 font-bold block mt-2">CENTRAL FACT TABLE</span>
          </div>

          <div className="text-slate-400 hidden md:block">─── [batch_number] ───▶</div>

          <div className="p-3 bg-blue-50 border border-blue-100 rounded text-center w-full md:w-1/4">
            <span className="font-bold text-blue-800 block text-xs">Sales / Costs Ledger</span>
            <span className="text-[10px] text-blue-600 mt-1 block">sales_tracking / costs</span>
            <span className="text-[10px] text-slate-500 mt-2 block border-t border-blue-200 pt-1 font-bold">1 : N (Multiple)</span>
          </div>
        </div>

        <div className="mt-5 space-y-2 text-sm text-slate-600">
          <p className="leading-relaxed">
            <strong className="text-slate-800 font-semibold">Why this structure?</strong> The central join column is <code className="bg-slate-100 px-1 py-0.5 rounded text-xs font-mono text-indigo-600">batch_number</code>. By defining the batch number during procurement, you establish a primary lineage key that correlates raw input weights, operational expenses, processed yields, and customer receipts.
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1 text-xs">
            <li><strong>paddy_procurement.batch_number</strong> acts as the unique parent identifier for each milled lot.</li>
            <li><strong>milling_process</strong> links back to the procurement batch on a <code className="font-semibold text-slate-700">1-to-1</code> basis, analyzing output conversion yields.</li>
            <li><strong>cost_management</strong> links back with a <code className="font-semibold text-slate-700">1-to-Many</code> relationship, accommodating multiple incremental invoices (labor, diesel, spare parts) per batch.</li>
            <li><strong>sales_tracking</strong> links back with a <code className="font-semibold text-slate-700">1-to-Many</code> relationship since a single milled batch can be divided and sold to different distributors at varying prices.</li>
          </ul>
        </div>
      </div>

      {/* Step-by-Step Dashboard Construction Guide */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-4">
          <BarChart2 className="w-5 h-5 text-indigo-600" />
          Step-by-Step Dashboard Implementation & Formulas
        </h3>

        <div className="space-y-6">
          {/* Step 1 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center font-bold text-indigo-600 text-sm">
              1
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Data Loading & Denormalization (The Unified Analytical Layer)</h4>
              <p className="text-slate-600 text-xs mt-1 leading-relaxed">
                To build interactive cards, create a virtual/joined view. In SQL, write a CTE or view that joins procurement as the base, links milling to fetch processed output, aggregates corresponding costs from the ledger, and sums sales revenues.
              </p>
              <div className="mt-2 bg-slate-900 text-slate-300 p-3 rounded-lg font-mono text-[10px] overflow-x-auto">
{`CREATE VIEW batch_profitability AS
SELECT 
  p.batch_number,
  p.paddy_variety,
  p.date AS procurement_date,
  p.quantity AS raw_weight,
  -- Total Costs
  COALESCE(SUM(c.amount), 0) + p.transportation_cost AS total_cost,
  -- Sales Revenues
  COALESCE(SUM(s.total_revenue), 0) AS total_revenue,
  -- Profit & Yield Rates
  (COALESCE(SUM(s.total_revenue), 0)) - (COALESCE(SUM(c.amount), 0) + p.transportation_cost) AS net_profit
FROM paddy_procurement p
LEFT JOIN cost_management c ON p.batch_number = c.linked_batch_number
LEFT JOIN sales_tracking s ON p.batch_number = s.batch_number
GROUP BY p.batch_number, p.paddy_variety, p.date, p.quantity, p.transportation_cost;`}
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center font-bold text-indigo-600 text-sm">
              2
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Google Sheets Alternative Formulas</h4>
              <p className="text-slate-600 text-xs mt-1 leading-relaxed">
                If building this in Google Sheets, lay each table in a separate tab, then create a 5th tab named <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px] text-amber-700">Dashboard_Data</code> with columns for each batch:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1.5 text-xs text-slate-600">
                <li>
                  <strong>Total Expense per Batch:</strong> Use SUMIFS to aggregate costs dynamically:
                  <br />
                  <code className="bg-slate-50 px-1 py-0.5 border border-slate-200 rounded font-mono text-[10px] text-indigo-700 block mt-1">
                    =SUMIFS(cost_management!C:C, cost_management!E:E, A2) + VLOOKUP(A2, paddy_procurement!E:H, 4, FALSE)
                  </code>
                </li>
                <li>
                  <strong>Total Revenue per Batch:</strong> Aggregate customer invoice tallies:
                  <br />
                  <code className="bg-slate-50 px-1 py-0.5 border border-slate-200 rounded font-mono text-[10px] text-indigo-700 block mt-1">
                    =SUMIFS(sales_tracking!H:H, sales_tracking!E:E, A2)
                  </code>
                </li>
                <li>
                  <strong>Net Profit:</strong> Simple formula subtracts total costs from total sales revenue:
                  <br />
                  <code className="bg-slate-50 px-1 py-0.5 border border-slate-200 rounded font-mono text-[10px] text-indigo-700 block mt-1">
                    =Revenue_Cell - Expense_Cell
                  </code>
                </li>
              </ul>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center font-bold text-indigo-600 text-sm">
              3
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Formulating Profit & Loss (P&L) Analytical Logic</h4>
              <p className="text-slate-600 text-xs mt-1 leading-relaxed">
                The platform calculates dynamic P&L using these key financial indicators:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-xs">
                  <div className="font-semibold text-indigo-900">1. Total Cost of Goods Sold (COGS)</div>
                  <div className="text-slate-500 font-mono mt-1">COGS = Procurement Cost + Shipping Cost + Milling Overhead (Labor, Utility, Maintenance)</div>
                </div>
                <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-xs">
                  <div className="font-semibold text-indigo-900">2. Recovery Yield Percentage</div>
                  <div className="text-slate-500 font-mono mt-1">Yield % = (Rice Weight Produced / Raw Paddy Weight Loaded) * 100</div>
                </div>
                <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-xs">
                  <div className="font-semibold text-indigo-900">3. Gross Sales Revenue</div>
                  <div className="text-slate-500 font-mono mt-1">Revenue = Sum of (Wholesale Price * Quantity Shipped)</div>
                </div>
                <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-xs">
                  <div className="font-semibold text-indigo-900">4. Net Profit Margin (%)</div>
                  <div className="text-slate-500 font-mono mt-1">Margin % = ((Revenue - COGS) / Revenue) * 100</div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center font-bold text-indigo-600 text-sm">
              4
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Configuring Dashboard Filter Visualizers</h4>
              <p className="text-slate-600 text-xs mt-1 leading-relaxed">
                Use chart tools (like Recharts in React or Pivot Charts in Google Sheets/Looker Studio) to configure the three requested filtering modes:
              </p>
              <div className="mt-3 space-y-2 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="text-slate-800">By Batches:</strong> Build a bar chart comparing <code className="bg-slate-50 px-1 rounded font-mono text-[10px]">batch_number</code> on the X-axis against Net Profit & Output Recovery Rate on the Y-axis to identify underperforming mill runs.
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="text-slate-800">By Varieties:</strong> Build a Pie or Donut chart showing revenue aggregation categorized under <code className="bg-slate-50 px-1 rounded font-mono text-[10px]">paddy_variety</code>. This immediately answers which variety yields the highest margin per metric ton.
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="text-slate-800">By Time Periods:</strong> Extract date properties from <code className="bg-slate-50 px-1 rounded font-mono text-[10px]">paddy_procurement.date</code> (e.g., using <code className="bg-slate-50 px-1 rounded font-mono text-[10px]">MONTH(date)</code> or <code className="bg-slate-50 px-1 rounded font-mono text-[10px]">YEAR(date)</code> in SQL/Sheets) to render chronological line charts of monthly margin trajectories.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
