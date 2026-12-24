'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { Order, OrderItem } from '@/lib/types';
import { 
  X, 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  Truck, 
  Clock, 
  MapPin, 
  CreditCard, 
  QrCode, 
  Banknote, 
  Sparkles, 
  CheckCircle2, 
  FileText, 
  Share2, 
  AlertCircle 
} from 'lucide-react';

interface CheckoutModalProps {
  onOrderPlaced?: (order: Order) => void;
}

export default function CheckoutModal({ onOrderPlaced }: CheckoutModalProps) {
  const { 
    isCheckoutOpen, 
    setIsCheckoutOpen, 
    cart, 
    cartSummary, 
    clearCart, 
    currentShop, 
    setSelectedInvoiceOrder, 
    setSelectedWhatsAppOrder,
    showToast 
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  // Step 2 form states
  const [deliveryAddress, setDeliveryAddress] = useState(currentShop.address);
  const [area, setArea] = useState(currentShop.area || 'Pandri');
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split('T')[0];
  });
  const [deliverySlot, setDeliverySlot] = useState('Morning (08:30 AM - 01:00 PM)');
  const [deliveryNotes, setDeliveryNotes] = useState('Deliver directly at counter. Check cartons before driver leaves.');

  // Step 3 payment states
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'UPI' | 'ONLINE_GATEWAY'>('UPI');
  const [selectedUpiApp, setSelectedUpiApp] = useState<'PhonePe' | 'Paytm' | 'GooglePay' | 'BHIM'>('PhonePe');
  const [isSimulatingPayment, setIsSimulatingPayment] = useState(false);
  const [upiPaymentCompleted, setUpiPaymentCompleted] = useState(false);

  if (!isCheckoutOpen) return null;

  // Simulate instant UPI success
  const handleSimulateUpi = () => {
    setIsSimulatingPayment(true);
    setTimeout(() => {
      setIsSimulatingPayment(false);
      setUpiPaymentCompleted(true);
      showToast('UPI Payment verified successfully via PhonePe/Paytm!');
    }, 1200);
  };

  const handlePlaceOrder = async () => {
    setIsSubmitting(true);
    try {
      const orderItems: OrderItem[] = cart.map(item => {
        const totalUnits = (item.cartonQuantity * item.product.casePack) + item.unitQuantity;
        const totalItemWholesale = totalUnits * item.product.wholesalePrice;
        const gstRate = item.product.gstRate || 12;
        const gstAmount = (totalItemWholesale * gstRate) / 100;

        return {
          productId: item.product.id,
          productName: item.product.name,
          category: item.product.category,
          packSize: item.product.packSize,
          unitWholesalePrice: item.product.wholesalePrice,
          mrp: item.product.mrp,
          casePack: item.product.casePack,
          cartons: item.cartonQuantity,
          looseUnits: item.unitQuantity,
          totalUnits,
          taxableAmount: totalItemWholesale,
          gstRate,
          gstAmount,
          itemTotal: totalItemWholesale + gstAmount,
          mrpTotal: totalUnits * item.product.mrp
        };
      });

      const orderPayload: Partial<Order> = {
        shopId: currentShop.id,
        shopName: currentShop.shopName,
        ownerName: currentShop.ownerName,
        phone: currentShop.phone,
        deliveryAddress,
        area,
        gstNumber: currentShop.gstNumber,
        items: orderItems,
        subtotal: cartSummary.subtotal,
        gstTotal: cartSummary.gstTotal,
        cgst: cartSummary.gstTotal / 2,
        sgst: cartSummary.gstTotal / 2,
        grandTotal: cartSummary.grandTotal,
        mrpTotal: cartSummary.mrpTotal,
        retailerSavings: cartSummary.retailerSavings,
        preferredDeliveryDate: deliveryDate,
        preferredDeliverySlot: deliverySlot,
        deliveryNotes,
        paymentMethod,
        paymentStatus: paymentMethod === 'COD' ? 'Pending' : (upiPaymentCompleted ? 'Paid' : 'Pending'),
        paymentReference: paymentMethod === 'COD' ? undefined : `UPI-RAIPUR-${Date.now().toString().slice(-8)}`,
        upiApp: paymentMethod === 'UPI' ? selectedUpiApp : undefined
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      const data = await res.json();
      if (data.success && data.data) {
        setCreatedOrder(data.data);
        clearCart();
        showToast(`Order #${data.data.id} placed successfully!`);
        if (onOrderPlaced) onOrderPlaced(data.data);
      } else {
        alert(data.error || 'Failed to place order');
      }
    } catch (err) {
      console.error(err);
      alert('Error placing order');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div 
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-stone-200 flex flex-col my-auto max-h-[95vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800">
          <div>
            <h2 className="font-black text-base text-white flex items-center gap-2">
              <span className="bg-red-600 text-white px-2 py-0.5 rounded text-xs">B2B Checkout</span>
              Sanjay Trading Wholesale Order
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Shop: {currentShop.shopName} ({currentShop.id})
            </p>
          </div>

          <button
            onClick={() => {
              if (createdOrder) {
                setIsCheckoutOpen(false);
                setCreatedOrder(null);
                setStep(1);
              } else {
                setIsCheckoutOpen(false);
              }
            }}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Screen if Order is Placed */}
        {createdOrder ? (
          <div className="p-6 sm:p-8 text-center overflow-y-auto space-y-6">
            <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner animate-bounce">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Order Confirmed & Sent to Godown
              </span>
              <h3 className="text-2xl font-black text-stone-900 mt-2">
                Order #{createdOrder.id}
              </h3>
              <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
                Your bulk Haldiram order has been recorded at Sanjay Trading Gudhiyari Godown. Scheduled for delivery on <b>{createdOrder.preferredDeliveryDate}</b> ({createdOrder.preferredDeliverySlot}).
              </p>
            </div>

            {/* Order Quick Summary Card */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-left max-w-md mx-auto space-y-2 text-xs text-stone-700">
              <div className="flex justify-between font-bold text-stone-900 border-b border-stone-200 pb-2">
                <span>Total Amount:</span>
                <span className="text-red-700 font-extrabold text-sm font-mono">
                  ₹{createdOrder.grandTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment Mode:</span>
                <span className="font-semibold text-stone-800">
                  {createdOrder.paymentMethod} ({createdOrder.paymentStatus})
                </span>
              </div>
              <div className="flex justify-between">
                <span>Invoice Number:</span>
                <span className="font-mono font-bold text-stone-800">{createdOrder.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Address:</span>
                <span className="text-right truncate max-w-[200px]">{createdOrder.deliveryAddress}</span>
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto">
              <button
                onClick={() => {
                  setSelectedInvoiceOrder(createdOrder);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition"
              >
                <FileText className="w-4 h-4" />
                View & Print GST Invoice
              </button>

              <button
                onClick={() => {
                  setSelectedWhatsAppOrder(createdOrder);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition"
              >
                <Share2 className="w-4 h-4" />
                Send WhatsApp Alert
              </button>
            </div>

            <button
              onClick={() => {
                setIsCheckoutOpen(false);
                setCreatedOrder(null);
                setStep(1);
              }}
              className="text-xs text-stone-500 hover:text-stone-900 font-semibold underline"
            >
              Back to Catalog
            </button>
          </div>
        ) : (
          <>
            {/* Step Wizard Bar */}
            <div className="px-6 py-3 bg-stone-100 border-b border-stone-200 flex items-center justify-between text-xs">
              <div className={`flex items-center gap-1.5 font-bold ${step >= 1 ? 'text-red-700' : 'text-stone-400'}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                  step >= 1 ? 'bg-red-700 text-white' : 'bg-stone-300 text-stone-600'
                }`}>1</span>
                <span>Review Cart</span>
              </div>
              <div className="w-8 h-0.5 bg-stone-300"></div>
              <div className={`flex items-center gap-1.5 font-bold ${step >= 2 ? 'text-red-700' : 'text-stone-400'}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                  step >= 2 ? 'bg-red-700 text-white' : 'bg-stone-300 text-stone-600'
                }`}>2</span>
                <span>Delivery Slot</span>
              </div>
              <div className="w-8 h-0.5 bg-stone-300"></div>
              <div className={`flex items-center gap-1.5 font-bold ${step === 3 ? 'text-red-700' : 'text-stone-400'}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                  step === 3 ? 'bg-red-700 text-white' : 'bg-stone-300 text-stone-600'
                }`}>3</span>
                <span>Payment</span>
              </div>
            </div>

            {/* Step 1: Review Order */}
            {step === 1 && (
              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-stone-900">
                    Review Ordered Cartons & Packs
                  </h3>
                  <span className="text-xs text-stone-500 font-medium">
                    {cartSummary.totalCartons} Cartons ({cartSummary.totalItemsCount} Total Units)
                  </span>
                </div>

                <div className="border border-stone-200 rounded-xl overflow-hidden divide-y divide-stone-100 max-h-56 overflow-y-auto">
                  {cart.map((item) => {
                    const totalUnits = (item.cartonQuantity * item.product.casePack) + item.unitQuantity;
                    const totalCost = totalUnits * item.product.wholesalePrice;

                    return (
                      <div key={item.product.id} className="p-3 flex items-center justify-between text-xs hover:bg-stone-50">
                        <div>
                          <div className="font-bold text-stone-800">{item.product.name}</div>
                          <div className="text-[11px] text-stone-500">
                            {item.cartonQuantity} Cartons ({totalUnits} pcs) @ ₹{item.product.wholesalePrice}/pc
                          </div>
                        </div>
                        <div className="text-right font-mono font-bold text-stone-900">
                          ₹{totalCost.toLocaleString('en-IN')}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Profit Margin Alert Box */}
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <div>
                      <div className="font-bold text-emerald-900">Your Retail Margin on this Order:</div>
                      <div className="text-[11px] text-emerald-700">MRP Total ₹{Math.round(cartSummary.mrpTotal).toLocaleString('en-IN')} vs Wholesale Cost</div>
                    </div>
                  </div>
                  <span className="font-black text-sm text-emerald-800 font-mono">
                    +₹{Math.round(cartSummary.retailerSavings).toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Summary Table */}
                <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5 text-xs text-stone-600">
                  <div className="flex justify-between">
                    <span>Wholesale Subtotal (Excl. Tax):</span>
                    <span className="font-mono">₹{Math.round(cartSummary.subtotal).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (CGST 6% + SGST 6%):</span>
                    <span className="font-mono">₹{Math.round(cartSummary.gstTotal).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery (Raipur Municipal Routes):</span>
                    <span className="text-emerald-700 font-bold uppercase">FREE</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-stone-900 pt-2 border-t border-stone-200 text-sm">
                    <span>Net Amount Payable:</span>
                    <span className="text-red-700 font-black font-mono text-base">
                      ₹{Math.round(cartSummary.grandTotal).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Delivery Details & Preferred Slot */}
            {step === 2 && (
              <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
                <div>
                  <h3 className="font-bold text-sm text-stone-900">
                    Delivery Address & Preferred Slot
                  </h3>
                  <p className="text-stone-500 text-[11px]">
                    Sanjay Trading delivery vans operate daily across Raipur wholesale routes.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">
                      Shop Delivery Address (Raipur):
                    </label>
                    <textarea
                      rows={2}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">
                        Raipur Locality / Area:
                      </label>
                      <select
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-stone-300 text-xs bg-white focus:ring-2 focus:ring-red-500 focus:outline-none font-medium"
                      >
                        <option value="Pandri">Pandri Wholesale Market</option>
                        <option value="Gudhiyari">Gudhiyari Grain Market</option>
                        <option value="Telibandha">Telibandha / Ring Road 1</option>
                        <option value="Shankar Nagar">Shankar Nagar</option>
                        <option value="Devendra Nagar">Devendra Nagar</option>
                        <option value="Tatibandh">Tatibandh / AIIMS</option>
                        <option value="Pachpedi Naka">Pachpedi Naka</option>
                        <option value="Purani Basti">Purani Basti</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">
                        Preferred Delivery Date:
                      </label>
                      <input
                        type="date"
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-none font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">
                      Preferred Van Time Slot:
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { slot: 'Morning (08:30 AM - 01:00 PM)', label: 'Morning', desc: '8:30am - 1:00pm' },
                        { slot: 'Afternoon (01:30 PM - 05:00 PM)', label: 'Afternoon', desc: '1:30pm - 5:00pm' },
                        { slot: 'Evening (05:00 PM - 08:30 PM)', label: 'Evening', desc: '5:00pm - 8:30pm' }
                      ].map((item) => (
                        <button
                          key={item.slot}
                          type="button"
                          onClick={() => setDeliverySlot(item.slot)}
                          className={`p-2.5 rounded-xl border text-left transition ${
                            deliverySlot === item.slot
                              ? 'bg-red-50 border-red-600 text-red-950 font-bold'
                              : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                          }`}
                        >
                          <div className="font-bold text-xs">{item.label}</div>
                          <div className="text-[10px] text-stone-500">{item.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">
                      Instructions for Van Driver:
                    </label>
                    <input
                      type="text"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder="e.g. Near Pandri Hanuman Temple, call when near shop"
                      className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Payment Method */}
            {step === 3 && (
              <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
                <div>
                  <h3 className="font-bold text-sm text-stone-900">
                    Select Wholesale Payment Method
                  </h3>
                  <p className="text-stone-500 text-[11px]">
                    Choose Cash on Delivery or Instant Online UPI to Sanjay Trading Raipur account.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Option A: Cash on Delivery */}
                  <div
                    onClick={() => setPaymentMethod('COD')}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between ${
                      paymentMethod === 'COD'
                        ? 'border-red-600 bg-red-50/40 text-red-950 shadow-xs'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                        <Banknote className="w-5 h-5" />
                      </div>
                      {paymentMethod === 'COD' && (
                        <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                      )}
                    </div>
                    <div>
                      <div className="font-black text-sm text-stone-900">Cash on Delivery (COD)</div>
                      <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                        Pay cash directly to Sanjay Trading delivery van driver when goods are unloaded at your counter.
                      </p>
                    </div>
                    <div className="mt-3 text-[10px] text-amber-900 font-bold bg-amber-100/60 p-1.5 rounded-md">
                      Pending Cash Ledger
                    </div>
                  </div>

                  {/* Option B: UPI (PhonePe / Paytm / GPay) */}
                  <div
                    onClick={() => setPaymentMethod('UPI')}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between ${
                      paymentMethod === 'UPI'
                        ? 'border-red-600 bg-red-50/40 text-red-950 shadow-xs'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 rounded-xl bg-purple-100 text-purple-800">
                        <QrCode className="w-5 h-5" />
                      </div>
                      {paymentMethod === 'UPI' && (
                        <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                      )}
                    </div>
                    <div>
                      <div className="font-black text-sm text-stone-900">Instant UPI QR & Apps</div>
                      <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                        PhonePe, Paytm, Google Pay, BHIM QR code with auto payment receipt.
                      </p>
                    </div>
                    <div className="mt-3 text-[10px] text-purple-900 font-bold bg-purple-100/60 p-1.5 rounded-md">
                      Instant Receipt & Fast Dispatch
                    </div>
                  </div>
                </div>

                {/* Interactive UPI Section */}
                {paymentMethod === 'UPI' && (
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-800">Select Preferred UPI App:</span>
                      <span className="text-[10px] text-stone-400 font-mono">VPA: sanjaytrading@sbi</span>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {(['PhonePe', 'Paytm', 'GooglePay', 'BHIM'] as const).map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setSelectedUpiApp(app)}
                          className={`p-2 rounded-xl border text-center transition ${
                            selectedUpiApp === app
                              ? 'bg-purple-50 border-purple-600 text-purple-950 font-bold'
                              : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                          }`}
                        >
                          <div className="text-xs font-bold">{app}</div>
                        </button>
                      ))}
                    </div>

                    {/* QR Code Graphic Frame */}
                    <div className="bg-white p-3 rounded-xl border border-stone-200 flex items-center gap-4">
                      <div className="w-24 h-24 bg-stone-900 rounded-lg p-1.5 flex flex-col items-center justify-center text-white shrink-0 shadow-xs">
                        <QrCode className="w-16 h-16 text-white" />
                        <span className="text-[8px] font-mono tracking-widest text-amber-300 mt-0.5">SCAN & PAY</span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-stone-900">
                          Sanjay Trading Pvt. Ltd. (Raipur)
                        </div>
                        <div className="text-[11px] text-stone-500">
                          Total Amount: <b className="text-red-700">₹{Math.round(cartSummary.grandTotal).toLocaleString('en-IN')}</b>
                        </div>

                        {upiPaymentCompleted ? (
                          <div className="mt-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded flex items-center gap-1">
                            <Check className="w-4 h-4 text-emerald-600" />
                            Payment Confirmed (UTR: UPI-998841)
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSimulateUpi}
                            disabled={isSimulatingPayment}
                            className="mt-2 text-[11px] font-bold px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition flex items-center gap-1 shadow-xs"
                          >
                            {isSimulatingPayment ? 'Verifying with Bank...' : 'Simulate 1-Click UPI Payment'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Bottom Controls */}
            <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between">
              {step > 1 ? (
                <button
                  onClick={() => setStep((prev) => Math.max(1, prev - 1) as any)}
                  className="py-2.5 px-4 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-700 font-bold text-xs flex items-center gap-1.5 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              ) : (
                <div></div>
              )}

              {step < 3 ? (
                <button
                  onClick={() => setStep((prev) => Math.min(3, prev + 1) as any)}
                  className="py-2.5 px-5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs flex items-center gap-1.5 shadow transition"
                >
                  Next Step
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handlePlaceOrder}
                  disabled={isSubmitting}
                  className="py-2.5 px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md transition disabled:opacity-50"
                >
                  {isSubmitting ? 'Recording Order...' : `Confirm & Place Order (₹${Math.round(cartSummary.grandTotal).toLocaleString('en-IN')})`}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
