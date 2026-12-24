'use client';

import React, { useState, useEffect } from 'react';
import { Shop, Order } from '@/lib/types';
import { useApp } from '@/lib/store';
import { 
  Store, 
  Users, 
  Search, 
  Plus, 
  Phone, 
  MapPin, 
  FileText, 
  DollarSign, 
  Package, 
  X,
  CreditCard,
  ShieldCheck,
  TrendingUp,
  RefreshCw
} from 'lucide-react';

export default function AdminShops() {
  const { allShops, reloadShops, showToast } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState('All');
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  // New shop registration form
  const [newShop, setNewShop] = useState({
    shopName: '',
    ownerName: '',
    phone: '',
    address: '',
    area: 'Pandri',
    gstNumber: '',
    creditLimit: 50000
  });

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.success) {
        setOrders(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleRegisterShop = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/shops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newShop)
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Retail shop "${data.data.shopName}" registered with Shop ID: ${data.data.id}`);
        setIsRegisterModalOpen(false);
        await reloadShops();
        setNewShop({
          shopName: '',
          ownerName: '',
          phone: '',
          address: '',
          area: 'Pandri',
          gstNumber: '',
          creditLimit: 50000
        });
      }
    } catch (e) {
      console.error(e);
      showToast('Error registering shop');
    }
  };

  const areas = ['All', 'Pandri', 'Gudhiyari', 'Telibandha', 'Shankar Nagar', 'Tatibandh'];

  const filteredShops = allShops.filter(s => {
    if (selectedArea !== 'All' && s.area !== selectedArea) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        s.shopName.toLowerCase().includes(q) ||
        s.ownerName.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.phone.includes(q) ||
        s.area.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-red-800 text-amber-300 font-extrabold px-2.5 py-1 rounded-lg text-xs tracking-wider">
              RETAILER NETWORK
            </span>
            <h1 className="text-2xl font-black text-stone-900 tracking-tight">
              Raipur Retail Shops Directory & B2B Ledger
            </h1>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Registered Haldiram retail customers across Raipur wholesale trade zones. Track order frequency, lifetime sales & COD balance.
          </p>
        </div>

        <button
          onClick={() => setIsRegisterModalOpen(true)}
          className="py-2.5 px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs flex items-center gap-1.5 shadow transition"
        >
          <Plus className="w-4 h-4" />
          Onboard New Retailer
        </button>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Shop Name, Owner, Shop ID (e.g. ST-SHP-1001), or Phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-stone-200 text-xs sm:text-sm shadow-xs focus:ring-2 focus:ring-red-600 focus:outline-none font-medium"
          />
        </div>

        <select
          value={selectedArea}
          onChange={(e) => setSelectedArea(e.target.value)}
          className="py-3 px-4 bg-white rounded-2xl border border-stone-200 text-xs font-semibold text-stone-700 shadow-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
        >
          {areas.map(a => (
            <option key={a} value={a}>{a === 'All' ? 'All Raipur Areas' : `${a} Wholesale Zone`}</option>
          ))}
        </select>
      </div>

      {/* Shops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredShops.map((shp) => {
          const shopOrders = orders.filter(o => o.shopId === shp.id && o.status !== 'Cancelled');
          const totalBusiness = shopOrders.reduce((sum, o) => sum + o.grandTotal, 0);
          const pendingCod = shopOrders
            .filter(o => o.paymentMethod === 'COD' && o.paymentStatus === 'Pending')
            .reduce((sum, o) => sum + o.grandTotal, 0);

          return (
            <div
              key={shp.id}
              className="bg-white rounded-3xl border border-stone-200 shadow-xs p-5 space-y-4 hover:shadow-md transition flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-800 flex items-center justify-center font-bold text-lg">
                      <Store className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-stone-900 text-sm leading-snug">
                        {shp.shopName}
                      </h3>
                      <div className="text-[11px] text-stone-500 font-mono">
                        {shp.id} • {shp.area}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-stone-600">
                  <div><b>Proprietor:</b> {shp.ownerName}</div>
                  <div className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-stone-400" />
                    <span className="font-mono">{shp.phone}</span>
                  </div>
                  <div className="flex items-start gap-1 text-[11px] text-stone-500">
                    <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
                    <span>{shp.address}</span>
                  </div>
                  {shp.gstNumber && (
                    <div className="text-[10px] text-red-800 font-mono font-bold pt-0.5">
                      GSTIN: {shp.gstNumber}
                    </div>
                  )}
                </div>

                {/* Performance & Ledger Stats */}
                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Lifetime Orders:</span>
                    <span className="font-mono font-bold text-stone-900">{shopOrders.length} orders</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Total Business Done:</span>
                    <span className="font-mono font-black text-emerald-700">
                      ₹{Math.round(totalBusiness).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-stone-200">
                    <span className="text-stone-500">Outstanding COD:</span>
                    <span className={`font-mono font-extrabold ${pendingCod > 0 ? 'text-red-700' : 'text-stone-500'}`}>
                      ₹{Math.round(pendingCod).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400">
                <span>Registered: {shp.registeredAt}</span>
                <span className="font-semibold text-red-700">Active Retailer</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Onboard Retailer Modal */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div 
            className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-stone-200 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-stone-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">Onboard New Retail Shop</h3>
                <p className="text-xs text-stone-400">Generates unique Shop ID & gives instant portal access.</p>
              </div>
              <button onClick={() => setIsRegisterModalOpen(false)} className="text-stone-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterShop} className="p-6 overflow-y-auto space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Shop / Store Name:</label>
                <input
                  type="text"
                  required
                  value={newShop.shopName}
                  onChange={(e) => setNewShop({ ...newShop, shopName: e.target.value })}
                  placeholder="e.g. Jain Kirana & Dry Fruits"
                  className="w-full p-2.5 rounded-xl border border-stone-300 font-semibold focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Owner / Proprietor Name:</label>
                  <input
                    type="text"
                    required
                    value={newShop.ownerName}
                    onChange={(e) => setNewShop({ ...newShop, ownerName: e.target.value })}
                    placeholder="e.g. Rajesh Jain"
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">WhatsApp / Mobile Number:</label>
                  <input
                    type="tel"
                    required
                    value={newShop.phone}
                    onChange={(e) => setNewShop({ ...newShop, phone: e.target.value })}
                    placeholder="e.g. 9826199881"
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-mono font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Raipur Shop Address:</label>
                <textarea
                  rows={2}
                  required
                  value={newShop.address}
                  onChange={(e) => setNewShop({ ...newShop, address: e.target.value })}
                  placeholder="Shop No., Market / Road, Raipur"
                  className="w-full p-2.5 rounded-xl border border-stone-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Wholesale Trade Area:</label>
                  <select
                    value={newShop.area}
                    onChange={(e) => setNewShop({ ...newShop, area: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-semibold bg-white"
                  >
                    <option value="Pandri">Pandri Wholesale Market</option>
                    <option value="Gudhiyari">Gudhiyari Grain Market</option>
                    <option value="Telibandha">Telibandha / Ring Road</option>
                    <option value="Shankar Nagar">Shankar Nagar</option>
                    <option value="Tatibandh">Tatibandh / AIIMS</option>
                    <option value="Pachpedi Naka">Pachpedi Naka</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">GST Number (Optional):</label>
                  <input
                    type="text"
                    value={newShop.gstNumber}
                    onChange={(e) => setNewShop({ ...newShop, gstNumber: e.target.value })}
                    placeholder="e.g. 22AABCJ9981K1ZX"
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-mono uppercase"
                  />
                </div>
              </div>

              <div className="p-4 bg-stone-50 border-t border-stone-200 flex justify-end gap-2 -mx-6 -mb-6 mt-4">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="py-2 px-4 rounded-xl border border-stone-300 hover:bg-stone-100 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs shadow"
                >
                  Register & Assign Shop ID
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
