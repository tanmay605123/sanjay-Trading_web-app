'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { X, Check, Copy, Share2, MessageSquare, ExternalLink, CheckCheck } from 'lucide-react';

export default function WhatsAppModal() {
  const { selectedWhatsAppOrder, setSelectedWhatsAppOrder, showToast } = useApp();
  const [copied, setCopied] = useState(false);

  if (!selectedWhatsAppOrder) return null;

  const order = selectedWhatsAppOrder;
  const deliverySlot = order.assignedDeliverySlot || order.preferredDeliverySlot;
  const deliveryDate = order.assignedDeliveryDate || order.preferredDeliveryDate;
  const driverName = order.deliveryDriverName || 'Prakash Sahu';
  const driverPhone = order.deliveryDriverPhone || '9826109988';
  const vehicle = order.deliveryVehicle || 'Raipur Delivery Van #1 (CG-04-E-4421)';

  const itemsSummary = order.items
    .map((item, idx) => `• ${item.productName} (${item.cartons} Cartons / ${item.totalUnits} pcs) - ₹${item.itemTotal}`)
    .join('\n');

  const waMessage = 
`*SANJAY TRADING PVT. LTD. (RAIPUR)*
_Haldiram's Packaged Food Super Stockist_
------------------------------------------
📦 *Order Update: #${order.id}*
🏪 *Shop:* ${order.shopName} (${order.shopId})
📍 *Area:* ${order.area}, Raipur
⚡ *Status:* *${order.status.toUpperCase()}*

📅 *Scheduled Delivery:* ${deliveryDate}
⏰ *Time Slot:* ${deliverySlot}
🚚 *Van:* ${vehicle}
👨‍✈️ *Driver:* ${driverName} (${driverPhone})

📋 *Items Ordered:*
${itemsSummary}

💰 *Grand Total:* ₹${order.grandTotal.toLocaleString('en-IN')}
💵 *Payment Mode:* ${order.paymentMethod} (${order.paymentStatus === 'Paid' ? 'PAID ✅' : 'PENDING CASH ON DELIVERY'})
🧾 *GST Tax Invoice No:* ${order.invoiceNumber}

_Thank you for ordering with Sanjay Trading Raipur! For any dispatch assistance call godown at 0771-4028899 / 9826100000._`;

  const handleCopy = () => {
    navigator.clipboard.writeText(waMessage);
    setCopied(true);
    showToast('WhatsApp message text copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = () => {
    const cleanPhone = order.phone.replace(/\D/g, '');
    const phoneWithCode = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const url = `https://api.whatsapp.com/send?phone=${phoneWithCode}&text=${encodeURIComponent(waMessage)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div 
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-emerald-200 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* WhatsApp Header */}
        <div className="bg-[#075e54] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#128c7e] flex items-center justify-center font-bold text-white shadow">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm flex items-center gap-1.5">
                Sanjay Trading (Dispatch Desk)
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              </div>
              <div className="text-[11px] text-emerald-100">
                Automated SMS & WhatsApp Dispatch Alert
              </div>
            </div>
          </div>
          <button
            onClick={() => setSelectedWhatsAppOrder(null)}
            className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* WhatsApp Chat Background Frame */}
        <div className="p-4 bg-[#efeae2] flex-1 overflow-y-auto font-sans">
          <div className="text-center my-1">
            <span className="bg-[#e1f3fb] text-stone-600 text-[10px] font-semibold px-2.5 py-1 rounded-full shadow-xs">
              TODAY • ORDER NOTIFICATION
            </span>
          </div>

          {/* Chat Bubble */}
          <div className="bg-white rounded-2xl rounded-tl-xs p-4 shadow-sm border border-stone-200/60 text-xs text-stone-800 space-y-2 mt-2 leading-relaxed">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <span className="font-extrabold text-red-700 tracking-wide">
                SANJAY TRADING PVT. LTD.
              </span>
              <span className="bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded text-[10px]">
                {order.status}
              </span>
            </div>

            <div className="font-semibold text-stone-900">
              📦 Order #{order.id}
            </div>

            <div className="text-stone-600 space-y-0.5 text-[11px]">
              <div>🏪 <b>Shop:</b> {order.shopName}</div>
              <div>📍 <b>Address:</b> {order.deliveryAddress}</div>
              <div>🚚 <b>Delivery Van:</b> {vehicle}</div>
              <div>⏰ <b>Expected Slot:</b> {deliverySlot} ({deliveryDate})</div>
              <div>👨‍✈️ <b>Driver:</b> {driverName} ({driverPhone})</div>
            </div>

            <div className="bg-stone-50 rounded-lg p-2 border border-stone-200 text-[11px] space-y-1">
              <div className="font-bold text-stone-700">Order Items:</div>
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-stone-600">
                  <span>• {item.productName} ({item.cartons} ctn)</span>
                  <span className="font-medium">₹{item.itemTotal.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-stone-100 flex items-center justify-between font-bold text-stone-900">
              <span>Total Payable:</span>
              <span className="text-sm text-red-700 font-black">₹{order.grandTotal.toLocaleString('en-IN')}</span>
            </div>

            <div className="text-[10px] text-stone-500 italic">
              Payment Mode: {order.paymentMethod} • Status: {order.paymentStatus}
            </div>

            <div className="flex justify-end items-center gap-1 text-[10px] text-stone-400 pt-1">
              <span>12:45 PM</span>
              <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-3 bg-white border-t border-stone-200 flex gap-2">
          <button
            onClick={handleCopy}
            className="flex-1 py-2.5 px-3 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Alert Text'}
          </button>
          <button
            onClick={handleOpenWhatsApp}
            className="flex-1 py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition"
          >
            <Share2 className="w-4 h-4" />
            Open in WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
