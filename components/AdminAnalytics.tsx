'use client';

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  AlertTriangle, 
  DollarSign, 
  Download, 
  Calendar, 
  Store, 
  Package, 
  Boxes,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useApp } from '@/lib/store';

export default function AdminAnalytics() {
  const { showToast } = useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<'all' | 'monthly' | 'weekly'>('all');

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/analytics');
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleExportCsv = () => {
    if (!data) return;

    let csv = 'Shop ID,Shop Name,Owner,Phone,Area,Total Orders,Total Business (INR),Pending COD (INR)\n';
    data.shopPerformance.forEach((s: any) => {
      csv += `"${s.shopId}","${s.shopName}","${s.ownerName}","${s.phone}","${s.area}",${s.orderCount},${s.totalBusiness},${s.pendingCod}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Sanjay_Trading_Sales_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Sales & Retailer Ledger exported as CSV!');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-stone-400">
        Computing wholesale business metrics...
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-red-800 text-amber-300 font-extrabold px-2.5 py-1 rounded-lg text-xs tracking-wider">
              FINANCIAL INTELLIGENCE
            </span>
            <h1 className="text-2xl font-black text-stone-900 tracking-tight">
              Wholesale Sales Reports & Inventory Analytics
            </h1>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Real-time turnover metrics, top-moving Haldiram SKUs, outstanding COD collections, and godown reorder alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-black text-white font-bold text-xs flex items-center gap-1.5 shadow transition"
          >
            <Download className="w-4 h-4 text-amber-300" />
            Export Ledger (CSV)
          </button>
        </div>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Total Wholesale Turnover</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono">
            ₹{Math.round(data.totalRevenue).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-stone-400">Across {data.totalOrders} bulk orders</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Outstanding COD Due</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 font-mono">
            ₹{Math.round(data.totalCodOutstanding).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-stone-400">Pending van cash collection</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Delivered & Settled</span>
            <CheckCircle className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-blue-700 font-mono">
            {data.deliveredCount}
          </div>
          <div className="text-[11px] text-stone-400">Orders completed</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Low Stock Alerts</span>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-red-700 font-mono">
            {data.lowStockAlerts.length}
          </div>
          <div className="text-[11px] text-stone-400">&lt; 55 cartons remaining</div>
        </div>
      </div>

      {/* Grid: Top Ordered Products & Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top-ordered Haldiram Products */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-stone-900 text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-red-700" />
              Top-Moving Haldiram Items (By Cartons)
            </h3>
            <span className="text-[11px] font-bold text-stone-400">High Velocity</span>
          </div>

          <div className="space-y-3">
            {data.topProducts.map((prod: any, idx: number) => {
              const maxCartons = data.topProducts[0]?.cartons || 1;
              const barWidth = Math.round((prod.cartons / maxCartons) * 100);

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-stone-800">
                      {idx + 1}. {prod.name}
                    </span>
                    <span className="font-mono font-bold text-red-700">
                      {prod.cartons} Cartons ({prod.units} pcs)
                    </span>
                  </div>
                  <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-red-600 to-amber-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${barWidth}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-stone-400">
                    <span>Category: {prod.category}</span>
                    <span>Revenue: ₹{Math.round(prod.revenue).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Warehouse Alerts */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-stone-900 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Godown Low Stock Restock Warning
            </h3>
            <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
              Action Needed
            </span>
          </div>

          <div className="divide-y divide-stone-100 text-xs">
            {data.lowStockAlerts.length === 0 ? (
              <div className="py-8 text-center text-stone-400">All SKUs healthy above safe threshold</div>
            ) : (
              data.lowStockAlerts.map((item: any) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-stone-900">{item.name}</div>
                    <div className="text-[11px] text-stone-500">
                      {item.category} • MRP ₹{item.mrp} • Case: {item.casePack}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-extrabold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded text-xs">
                      {item.stockCartons} Cartons
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Outstanding COD Payments Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div>
            <h3 className="font-extrabold text-stone-900 text-sm flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-red-700" />
              Outstanding Cash on Delivery (COD) Collections
            </h3>
            <p className="text-[11px] text-stone-500">
              List of orders where van driver needs to collect cash at retailer shop counter.
            </p>
          </div>
          <span className="text-xs font-mono font-black text-red-700">
            Total Pending: ₹{Math.round(data.totalCodOutstanding).toLocaleString('en-IN')}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-stone-100 border-b border-stone-200 text-stone-600 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Shop Name</th>
                <th className="py-3 px-4">Owner & Phone</th>
                <th className="py-3 px-4">Delivery Area</th>
                <th className="py-3 px-4">Order Status</th>
                <th className="py-3 px-4 text-right">Cash Due (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {data.pendingCodOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-stone-400">
                    No outstanding COD payments! All collections are clear.
                  </td>
                </tr>
              ) : (
                data.pendingCodOrders.map((o: any) => (
                  <tr key={o.id} className="hover:bg-stone-50">
                    <td className="py-3 px-4 font-mono font-bold text-stone-900">#{o.id}</td>
                    <td className="py-3 px-4 font-bold text-stone-800">{o.shopName}</td>
                    <td className="py-3 px-4 text-stone-600">
                      {o.ownerName} ({o.phone})
                    </td>
                    <td className="py-3 px-4 text-stone-600">{o.area}</td>
                    <td className="py-3 px-4">
                      <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-black text-red-700">
                      ₹{o.grandTotal.toLocaleString('en-IN')}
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
