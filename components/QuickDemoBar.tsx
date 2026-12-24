'use client';

import React from 'react';
import { useApp } from '@/lib/store';
import { Users, Shield, RefreshCw, Store, CheckCircle } from 'lucide-react';

export default function QuickDemoBar() {
  const { userRole, setUserRole, currentShop, setCurrentShop, allShops, reloadShops, showToast } = useApp();

  const handleResetData = async () => {
    if (!confirm('Reset database to initial Haldiram seed data? This will restore original sample orders and products.')) return;
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        await reloadShops();
        showToast('Database reset to fresh Haldiram seed data!');
        window.location.reload();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-gradient-to-r from-amber-700 via-red-800 to-red-900 text-white text-xs px-3 py-2 shadow-inner border-b border-red-950">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="bg-amber-400 text-red-950 font-bold px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-sm">
            <Store className="w-3 h-3" /> Raipur Wholesale Demo
          </span>
          <span className="hidden sm:inline text-amber-100">
            Switch test personas to preview both <b>Retailer Ordering</b> and <b>Sanjay Trading Admin Operations</b>:
          </span>
        </div>

        <div className="flex items-center flex-wrap gap-1.5">
          {allShops.slice(0, 2).map((shp) => (
            <button
              key={shp.id}
              onClick={() => {
                setUserRole('shop');
                setCurrentShop(shp);
                showToast(`Logged in as ${shp.shopName}`);
              }}
              className={`px-2.5 py-1 rounded-md font-medium transition flex items-center gap-1.5 ${
                userRole === 'shop' && currentShop.id === shp.id
                  ? 'bg-amber-400 text-red-950 font-bold shadow'
                  : 'bg-red-950/60 text-amber-100 hover:bg-red-900'
              }`}
            >
              <Store className="w-3 h-3" />
              <span className="truncate max-w-[130px]">{shp.shopName.split(' ')[0]} Store</span>
              <span className="text-[10px] opacity-75 font-mono">({shp.id.slice(-4)})</span>
              {userRole === 'shop' && currentShop.id === shp.id && (
                <CheckCircle className="w-3 h-3 text-red-950 ml-0.5" />
              )}
            </button>
          ))}

          <button
            onClick={() => {
              setUserRole('admin');
              showToast('Switched to Sanjay Trading Admin Portal');
            }}
            className={`px-2.5 py-1 rounded-md font-medium transition flex items-center gap-1.5 ${
              userRole === 'admin'
                ? 'bg-amber-400 text-red-950 font-bold shadow'
                : 'bg-red-950/60 text-amber-100 hover:bg-red-900'
            }`}
          >
            <Shield className="w-3 h-3" />
            <span>Admin Portal</span>
            {userRole === 'admin' && <CheckCircle className="w-3 h-3 text-red-950 ml-0.5" />}
          </button>

          <button
            onClick={handleResetData}
            title="Reset DB to fresh initial state"
            className="px-2 py-1 rounded-md bg-black/30 hover:bg-black/50 text-amber-200 transition flex items-center gap-1 ml-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span className="hidden md:inline">Reset Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}
