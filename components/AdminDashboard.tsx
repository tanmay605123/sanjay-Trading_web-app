'use client';

import React, { useState, useEffect } from 'react';
import { Order, OrderStatus, OrderItem } from '@/lib/types';
import { useApp } from '@/lib/store';
import { 
  Package, 
  Truck, 
  CheckCircle, 
  Clock, 
  Search, 
  Filter, 
  Calendar, 
  Edit3, 
  X, 
  Check, 
  AlertCircle, 
  FileText, 
  Share2, 
  Store, 
  DollarSign, 
  Boxes,
  RefreshCw,
  UserCheck
} from 'lucide-react';

export default function AdminDashboard() {
  const { setSelectedInvoiceOrder, setSelectedWhatsAppOrder, showToast } = useApp();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals for admin actions
  const [schedulingOrder, setSchedulingOrder] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  // Scheduling Form
  const [schedDate, setSchedDate] = useState('');
  const [schedSlot, setSchedSlot] = useState('Morning (08:30 AM - 01:00 PM)');
  const [schedVehicle, setSchedVehicle] = useState('Raipur Van #1 (CG-04-E-4421)');
  const [schedDriver, setSchedDriver] = useState('Prakash Sahu');
  const [schedDriverPhone, setSchedDriverPhone] = useState('9826109988');

  // Quantity editing state
  const [editedItems, setEditedItems] = useState<OrderItem[]>([]);
  const [adminNote, setAdminNote] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.success) {
        setOrders(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const timer = setInterval(fetchOrders, 10000);
    return () => clearInterval(timer);
  }, []);

  // Quick Status Transition
  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus, extraData: Record<string, any> = {}) => {
    try {
      const payload = {
        status: newStatus,
        ...extraData
      };
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Order #${orderId} status updated to ${newStatus}`);
        fetchOrders();
      }
    } catch (e) {
      console.error(e);
      showToast('Error updating status');
    }
  };

  // Open Scheduling Modal
  const openScheduleModal = (order: Order) => {
    setSchedulingOrder(order);
    setSchedDate(order.assignedDeliveryDate || order.preferredDeliveryDate);
    setSchedSlot(order.assignedDeliverySlot || order.preferredDeliverySlot);
    setSchedVehicle(order.deliveryVehicle || 'Raipur Van #1 (CG-04-E-4421)');
    setSchedDriver(order.deliveryDriverName || 'Prakash Sahu');
    setSchedDriverPhone(order.deliveryDriverPhone || '9826109988');
  };

  const handleSaveSchedule = async () => {
    if (!schedulingOrder) return;
    await handleUpdateStatus(schedulingOrder.id, 'Confirmed', {
      assignedDeliveryDate: schedDate,
      assignedDeliverySlot: schedSlot,
      deliveryVehicle: schedVehicle,
      deliveryDriverName: schedDriver,
      deliveryDriverPhone: schedDriverPhone
    });
    setSchedulingOrder(null);
  };

  // Open Edit Quantities Modal
  const openEditModal = (order: Order) => {
    setEditingOrder(order);
    setEditedItems(JSON.parse(JSON.stringify(order.items)));
    setAdminNote(order.adminNotes || 'Quantity adjusted due to warehouse stock availability.');
  };

  const handleSaveEditedOrder = async () => {
    if (!editingOrder) return;

    // Recalculate totals
    let subtotal = 0;
    let gstTotal = 0;
    let mrpTotal = 0;

    const updatedItems = editedItems.map(item => {
      const totalUnits = (item.cartons * item.casePack) + item.looseUnits;
      const taxable = totalUnits * item.unitWholesalePrice;
      const gst = (taxable * item.gstRate) / 100;
      const itemTot = taxable + gst;
      const mrpTot = totalUnits * item.mrp;

      subtotal += taxable;
      gstTotal += gst;
      mrpTotal += mrpTot;

      return {
        ...item,
        totalUnits,
        taxableAmount: taxable,
        gstAmount: gst,
        itemTotal: itemTot,
        mrpTotal: mrpTot
      };
    });

    const grandTotal = subtotal + gstTotal;
    const savings = mrpTotal - grandTotal;

    try {
      const res = await fetch(`/api/orders/${editingOrder.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: updatedItems,
          subtotal,
          gstTotal,
          cgst: gstTotal / 2,
          sgst: gstTotal / 2,
          grandTotal,
          mrpTotal,
          retailerSavings: savings,
          adminNotes: adminNote
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Order #${editingOrder.id} quantities updated & invoice recalculated!`);
        fetchOrders();
        setEditingOrder(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Metrics
  const totalRevenue = orders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + o.grandTotal, 0);
  const pendingOrders = orders.filter(o => o.status === 'Placed');
  const outForDelivery = orders.filter(o => o.status === 'Out for Delivery');
  const pendingCod = orders.filter(o => o.paymentMethod === 'COD' && o.paymentStatus === 'Pending' && o.status !== 'Cancelled');
  const totalCodAmount = pendingCod.reduce((s, o) => s + o.grandTotal, 0);

  const filteredOrders = orders.filter((order) => {
    if (statusFilter !== 'all' && order.status.toLowerCase() !== statusFilter.toLowerCase()) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchId = order.id.toLowerCase().includes(q);
      const matchShop = order.shopName.toLowerCase().includes(q);
      const matchShopId = order.shopId.toLowerCase().includes(q);
      const matchArea = order.area.toLowerCase().includes(q);
      return matchId || matchShop || matchShopId || matchArea;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Operations Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-red-800 text-amber-300 font-extrabold px-2.5 py-1 rounded-lg text-xs tracking-wider">
              CENTRAL OPS
            </span>
            <h1 className="text-2xl font-black text-stone-900 tracking-tight">
              Sanjay Trading Orders Dispatch Desk
            </h1>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Gudhiyari Godown Dispatch Control • Approve wholesale orders, assign Raipur delivery vans, and adjust quantities.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold flex items-center gap-1.5 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Live Sync
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Pending Approval</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 font-mono">
            {pendingOrders.length}
          </div>
          <div className="text-[11px] text-stone-400">Requires slot assignment</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>On Delivery Vans</span>
            <Truck className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-black text-sky-600 font-mono">
            {outForDelivery.length}
          </div>
          <div className="text-[11px] text-stone-400">En route to Raipur shops</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Pending COD Ledger</span>
            <DollarSign className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-black text-red-700 font-mono">
            ₹{Math.round(totalCodAmount).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-stone-400">{pendingCod.length} orders to collect</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Total Wholesale Business</span>
            <Boxes className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-700 font-mono">
            ₹{Math.round(totalRevenue).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-stone-400">{orders.length} lifetime orders</div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Order ID, Shop Name, Shop ID (e.g. ST-SHP-1001), or Area (Pandri, Gudhiyari)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-stone-200 text-xs sm:text-sm shadow-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {['all', 'placed', 'confirmed', 'packed', 'out for delivery', 'delivered'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize transition whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-red-800 text-white shadow-xs'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              {st === 'all' ? 'All Orders' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Management Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-stone-400">Loading incoming orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-stone-400">
            <Package className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="font-bold text-stone-700">No orders match filter</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-stone-100 border-b border-stone-200 text-stone-700 font-bold uppercase text-[10px]">
                  <th className="py-3 px-4">Order ID & Date</th>
                  <th className="py-3 px-4">Shop & Contact</th>
                  <th className="py-3 px-4">Haldiram Items</th>
                  <th className="py-3 px-4 text-right">Amount (₹)</th>
                  <th className="py-3 px-4">Delivery Schedule & Van</th>
                  <th className="py-3 px-4">Status & Payment</th>
                  <th className="py-3 px-4 text-center">Operations Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {filteredOrders.map((order) => {
                  const totalCartons = order.items.reduce((s, i) => s + i.cartons, 0);

                  return (
                    <tr key={order.id} className="hover:bg-stone-50/70 transition">
                      {/* ID & Date */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-black text-stone-900 block">
                          #{order.id}
                        </span>
                        <span className="text-[10px] text-stone-400">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} • {order.invoiceNumber}
                        </span>
                      </td>

                      {/* Shop Name & Area */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-stone-900">{order.shopName}</div>
                        <div className="text-[11px] text-stone-500 font-mono">
                          {order.shopId} • {order.area} ({order.phone})
                        </div>
                      </td>

                      {/* Items */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-stone-800">
                          {order.items.length} Products ({totalCartons} Cartons)
                        </div>
                        <div className="text-[10px] text-stone-400 truncate max-w-[180px]">
                          {order.items.map(i => i.productName).join(', ')}
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4 text-right font-mono">
                        <span className="font-black text-red-700 block">
                          ₹{order.grandTotal.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-stone-400">
                          MRP ₹{order.mrpTotal.toLocaleString('en-IN')}
                        </span>
                      </td>

                      {/* Delivery Schedule & Van */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-stone-800 text-[11px]">
                          {order.assignedDeliveryDate || order.preferredDeliveryDate}
                        </div>
                        <div className="text-[10px] text-stone-500">
                          {order.assignedDeliverySlot || order.preferredDeliverySlot}
                        </div>
                        {order.deliveryVehicle && (
                          <div className="text-[10px] font-semibold text-sky-700 flex items-center gap-1 mt-0.5">
                            <Truck className="w-3 h-3" />
                            <span>{order.deliveryVehicle.split('(')[0]}</span>
                          </div>
                        )}
                      </td>

                      {/* Status & Payment */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          order.status === 'Placed' ? 'bg-amber-100 text-amber-800' :
                          order.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'Packed' ? 'bg-indigo-100 text-indigo-800' :
                          order.status === 'Out for Delivery' ? 'bg-sky-100 text-sky-800 animate-pulse' :
                          order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {order.status}
                        </span>

                        <div className="text-[10px] mt-1">
                          <span className={order.paymentStatus === 'Paid' ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                            {order.paymentMethod}: {order.paymentStatus}
                          </span>
                        </div>
                      </td>

                      {/* Operations Action Buttons */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5 flex-wrap">
                          {/* Step 1: Placed -> Confirm & Schedule */}
                          {order.status === 'Placed' && (
                            <button
                              onClick={() => openScheduleModal(order)}
                              className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shadow-xs"
                            >
                              Approve & Assign Van
                            </button>
                          )}

                          {/* Step 2: Confirmed -> Pack */}
                          {order.status === 'Confirmed' && (
                            <button
                              onClick={() => handleUpdateStatus(order.id, 'Packed')}
                              className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-xs"
                            >
                              Mark Packed
                            </button>
                          )}

                          {/* Step 3: Packed -> Out for Delivery */}
                          {order.status === 'Packed' && (
                            <button
                              onClick={() => handleUpdateStatus(order.id, 'Out for Delivery')}
                              className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] shadow-xs"
                            >
                              Dispatch Van
                            </button>
                          )}

                          {/* Step 4: Out for Delivery -> Delivered */}
                          {order.status === 'Out for Delivery' && (
                            <button
                              onClick={() => handleUpdateStatus(order.id, 'Delivered', { paymentStatus: 'Paid' })}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-xs"
                            >
                              Mark Delivered & Paid
                            </button>
                          )}

                          {/* Override Quantities */}
                          <button
                            onClick={() => openEditModal(order)}
                            className="p-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-stone-600 transition"
                            title="Edit Quantities / Manual Override"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* View Invoice */}
                          <button
                            onClick={() => setSelectedInvoiceOrder(order)}
                            className="p-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-stone-600 transition"
                            title="GST Invoice"
                          >
                            <FileText className="w-3.5 h-3.5 text-red-700" />
                          </button>

                          {/* Send WhatsApp */}
                          <button
                            onClick={() => setSelectedWhatsAppOrder(order)}
                            className="p-1.5 rounded-lg bg-[#25D366]/20 hover:bg-[#25D366]/30 text-[#128c7e] transition"
                            title="Preview WhatsApp message"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL 1: Schedule Delivery & Assign Van */}
      {schedulingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div 
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-stone-200 flex flex-col animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-stone-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">Assign Delivery Slot & Van</h3>
                <p className="text-xs text-stone-400">Order #{schedulingOrder.id} • {schedulingOrder.shopName}</p>
              </div>
              <button onClick={() => setSchedulingOrder(null)} className="text-stone-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Scheduled Delivery Date:</label>
                <input
                  type="date"
                  value={schedDate}
                  onChange={(e) => setSchedDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 text-xs font-semibold focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Assigned Time Slot:</label>
                <select
                  value={schedSlot}
                  onChange={(e) => setSchedSlot(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 text-xs font-semibold bg-white focus:ring-2 focus:ring-red-500 focus:outline-none"
                >
                  <option value="Morning (08:30 AM - 01:00 PM)">Morning (08:30 AM - 01:00 PM)</option>
                  <option value="Afternoon (01:30 PM - 05:00 PM)">Afternoon (01:30 PM - 05:00 PM)</option>
                  <option value="Evening (05:00 PM - 08:30 PM)">Evening (05:00 PM - 08:30 PM)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Assign Delivery Van & Route:</label>
                <select
                  value={schedVehicle}
                  onChange={(e) => setSchedVehicle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 text-xs font-semibold bg-white focus:ring-2 focus:ring-red-500 focus:outline-none"
                >
                  <option value="Raipur Van #1 (CG-04-E-4421) - Pandri & Mowa">Van 1 (CG-04-E-4421) — Pandri & Mowa Route</option>
                  <option value="Raipur Van #2 (CG-04-JB-3319) - Gudhiyari & Tatibandh">Van 2 (CG-04-JB-3319) — Gudhiyari & Tatibandh Route</option>
                  <option value="Raipur Van #3 (CG-04-A-1082) - Telibandha & VIP Road">Van 3 (CG-04-A-1082) — Telibandha & VIP Road Route</option>
                  <option value="Raipur Van #4 (CG-04-MN-9011) - Shankar Nagar & Civil Lines">Van 4 (CG-04-MN-9011) — Shankar Nagar Route</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Driver Name:</label>
                  <input
                    type="text"
                    value={schedDriver}
                    onChange={(e) => setSchedDriver(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Driver Mobile:</label>
                  <input
                    type="text"
                    value={schedDriverPhone}
                    onChange={(e) => setSchedDriverPhone(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 text-xs font-mono font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-stone-50 border-t border-stone-200 flex justify-end gap-2">
              <button
                onClick={() => setSchedulingOrder(null)}
                className="py-2 px-4 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-700 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSchedule}
                className="py-2 px-5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs shadow"
              >
                Confirm & Schedule Dispatch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Edit Quantities / Manual Override */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div 
            className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden border border-stone-200 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-stone-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">Admin Manual Override & Quantity Adjustment</h3>
                <p className="text-xs text-stone-400">Order #{editingOrder.id} • {editingOrder.shopName}</p>
              </div>
              <button onClick={() => setEditingOrder(null)} className="text-stone-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <p className="text-stone-600">
                Adjust carton quantities if godown stock is short. Subtotal, taxes, and customer invoice will recalculate automatically.
              </p>

              <div className="space-y-3 divide-y divide-stone-100">
                {editedItems.map((item, idx) => (
                  <div key={item.productId} className="pt-2 flex items-center justify-between gap-3">
                    <div className="flex-1">
                      <div className="font-bold text-stone-900">{item.productName}</div>
                      <div className="text-[11px] text-stone-500">
                        {item.packSize} • Rate: ₹{item.unitWholesalePrice} / pc • {item.casePack} pcs/ctn
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-700">Cartons:</span>
                      <input
                        type="number"
                        min="0"
                        value={item.cartons}
                        onChange={(e) => {
                          const val = Math.max(0, parseInt(e.target.value) || 0);
                          setEditedItems(prev => prev.map((it, i) => i === idx ? { ...it, cartons: val } : it));
                        }}
                        className="w-16 p-1.5 text-center font-mono font-bold rounded-lg border border-stone-300"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Reason / Internal Admin Note:</label>
                <input
                  type="text"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-none"
                  placeholder="e.g. 1 carton deducted due to temporary stock shortage, client informed."
                />
              </div>
            </div>

            <div className="p-4 bg-stone-50 border-t border-stone-200 flex justify-end gap-2">
              <button
                onClick={() => setEditingOrder(null)}
                className="py-2 px-4 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-700 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEditedOrder}
                className="py-2 px-5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs shadow"
              >
                Save & Recalculate Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
