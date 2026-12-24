'use client';

import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '@/lib/types';
import { useApp } from '@/lib/store';
import { 
  Truck, 
  Clock, 
  Calendar, 
  FileText, 
  RefreshCw, 
  Share2, 
  CheckCircle2, 
  Package, 
  ArrowRight, 
  PhoneCall, 
  AlertCircle,
  ChevronDown,
  ChevronUp,
  CreditCard,
  MapPin
} from 'lucide-react';

export default function OrdersList() {
  const { 
    currentShop, 
    reorderItems, 
    setSelectedInvoiceOrder, 
    setSelectedWhatsAppOrder,
    showToast 
  } = useApp();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/orders?shopId=${currentShop.id}`);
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
    const interval = setInterval(fetchOrders, 10000); // Polling for real-time status updates from Admin
    return () => clearInterval(interval);
  }, [currentShop.id]);

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'all') return true;
    return o.status.toLowerCase() === statusFilter.toLowerCase();
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'Placed':
        return <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-full text-xs">Placed • Awaiting Admin</span>;
      case 'Confirmed':
        return <span className="bg-blue-100 text-blue-800 font-bold px-2.5 py-1 rounded-full text-xs">Confirmed by Godown</span>;
      case 'Packed':
        return <span className="bg-indigo-100 text-indigo-800 font-bold px-2.5 py-1 rounded-full text-xs">Packed & Sealed</span>;
      case 'Out for Delivery':
        return <span className="bg-sky-100 text-sky-800 font-bold px-2.5 py-1 rounded-full text-xs animate-pulse">Out for Delivery (Van En Route)</span>;
      case 'Delivered':
        return <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full text-xs">Delivered & Settled</span>;
      case 'Cancelled':
        return <span className="bg-red-100 text-red-800 font-bold px-2.5 py-1 rounded-full text-xs">Cancelled</span>;
      default:
        return null;
    }
  };

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'Placed': return 0;
      case 'Confirmed': return 1;
      case 'Packed': return 2;
      case 'Out for Delivery': return 3;
      case 'Delivered': return 4;
      default: return 0;
    }
  };

  const stepsList = ['Placed', 'Confirmed', 'Packed', 'Out for Delivery', 'Delivered'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-stone-900 tracking-tight">
              My Orders & Live Dispatch
            </h1>
            <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-0.5 rounded-md">
              {currentShop.shopName}
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Track order status in real time, view scheduled van delivery slots, and download official GST invoices.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold flex items-center gap-1.5 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Status
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {['all', 'placed', 'confirmed', 'packed', 'out for delivery', 'delivered'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition whitespace-nowrap ${
              statusFilter === st
                ? 'bg-stone-900 text-white shadow-xs'
                : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
            }`}
          >
            {st === 'all' ? 'All Orders' : st}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-44 bg-white rounded-3xl border border-stone-200 animate-pulse"></div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 p-8">
          <Truck className="w-16 h-16 mx-auto mb-3 text-stone-300" />
          <h3 className="font-bold text-stone-800 text-base">No Orders Found</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
            You haven&apos;t placed any orders under this filter yet. Browse the catalog to create your first order.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const currentStep = getStepIndex(order.status);
            const isExpanded = expandedOrderId === order.id;
            const deliverySlot = order.assignedDeliverySlot || order.preferredDeliverySlot;
            const deliveryDate = order.assignedDeliveryDate || order.preferredDeliveryDate;

            return (
              <div 
                key={order.id}
                className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden transition"
              >
                {/* Order Top Bar */}
                <div className="p-4 sm:p-6 bg-stone-50/70 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-red-100 text-red-700 rounded-2xl">
                      <Package className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-sm text-stone-900">
                          #{order.id}
                        </span>
                        {getStatusBadge(order.status)}
                      </div>
                      <div className="text-xs text-stone-500 mt-0.5 flex items-center gap-2">
                        <span>Placed: {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        <span>•</span>
                        <span className="font-mono">Invoice: {order.invoiceNumber}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => reorderItems(order)}
                      className="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
                      title="Add all items from this order into your cart"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reorder
                    </button>

                    <button
                      onClick={() => setSelectedInvoiceOrder(order)}
                      className="py-2 px-3 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-700 text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <FileText className="w-3.5 h-3.5 text-red-700" />
                      GST Invoice
                    </button>

                    <button
                      onClick={() => setSelectedWhatsAppOrder(order)}
                      className="py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
                      title="View WhatsApp dispatch notification"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      WhatsApp
                    </button>
                  </div>
                </div>

                {/* Stepper Flow */}
                {order.status !== 'Cancelled' && (
                  <div className="p-4 sm:p-6 border-b border-stone-100">
                    <div className="relative flex items-center justify-between">
                      {stepsList.map((st, idx) => {
                        const isDone = idx <= currentStep;
                        const isCurrent = idx === currentStep;

                        return (
                          <div key={st} className="flex-1 flex flex-col items-center relative z-10">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition ${
                              isDone
                                ? 'bg-red-700 text-white shadow-md'
                                : 'bg-stone-200 text-stone-500'
                            } ${isCurrent ? 'ring-4 ring-red-100 scale-110' : ''}`}>
                              {idx + 1}
                            </div>
                            <span className={`text-[11px] mt-1.5 font-bold text-center ${
                              isDone ? 'text-stone-900' : 'text-stone-400'
                            }`}>
                              {st}
                            </span>
                          </div>
                        );
                      })}
                      {/* Connecting line */}
                      <div className="absolute left-6 right-6 top-4 -translate-y-1/2 h-1 bg-stone-200 -z-0">
                        <div 
                          className="h-full bg-red-700 transition-all duration-500"
                          style={{ width: `${(currentStep / (stepsList.length - 1)) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Delivery Information Box */}
                <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4 bg-stone-50/50 text-xs border-b border-stone-100">
                  <div className="flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-stone-500 font-semibold block">Scheduled Delivery:</span>
                      <span className="font-bold text-stone-900 text-sm">{deliveryDate}</span>
                      <div className="text-stone-600 font-medium">{deliverySlot}</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Truck className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-stone-500 font-semibold block">Van & Route:</span>
                      <span className="font-bold text-stone-900">{order.deliveryVehicle || 'Raipur Central Route'}</span>
                      <div className="text-stone-600">
                        Driver: {order.deliveryDriverName || 'Prakash Sahu'} ({order.deliveryDriverPhone || '9826109988'})
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <CreditCard className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-stone-500 font-semibold block">Payment & Invoice:</span>
                      <span className="font-bold text-stone-900">
                        {order.paymentMethod} •{' '}
                        <span className={order.paymentStatus === 'Paid' ? 'text-emerald-700 font-extrabold' : 'text-amber-700 font-extrabold'}>
                          {order.paymentStatus === 'Paid' ? 'PAID ONLINE ✅' : 'PENDING CASH ON DELIVERY'}
                        </span>
                      </span>
                      <div className="font-mono text-red-700 font-bold text-sm">
                        Net: ₹{order.grandTotal.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion Toggle for Items */}
                <div className="p-3 bg-white flex items-center justify-between text-xs text-stone-600">
                  <button
                    onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                    className="flex items-center gap-1.5 font-bold text-red-700 hover:text-red-800 transition"
                  >
                    <span>{order.items.length} Products Ordered ({order.items.reduce((sum, i) => sum + i.cartons, 0)} Cartons)</span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  <div className="text-emerald-700 font-bold">
                    Retailer Margin Earned: +₹{order.retailerSavings.toLocaleString('en-IN')}
                  </div>
                </div>

                {/* Expanded Item Breakdown */}
                {isExpanded && (
                  <div className="p-4 bg-stone-50 border-t border-stone-200 divide-y divide-stone-200 text-xs">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="py-2.5 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-stone-900">{it.productName}</div>
                          <div className="text-[11px] text-stone-500">
                            {it.cartons} Cartons ({it.totalUnits} Units) • Rate: ₹{it.unitWholesalePrice}/pc • MRP: ₹{it.mrp}
                          </div>
                        </div>
                        <div className="text-right font-mono font-bold text-stone-900">
                          ₹{it.itemTotal.toLocaleString('en-IN')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
