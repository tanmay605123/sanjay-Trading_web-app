'use client';

import React from 'react';
import { useApp } from '@/lib/store';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck, Truck, Sparkles } from 'lucide-react';

export default function CartDrawer() {
  const { 
    isCartOpen, 
    setIsCartOpen, 
    cart, 
    updateCartQuantity, 
    removeFromCart, 
    clearCart, 
    cartSummary, 
    setIsCheckoutOpen 
  } = useApp();

  if (!isCartOpen) return null;

  const minOrderAmount = 2500;
  const isEligibleForDelivery = cartSummary.grandTotal >= minOrderAmount;
  const remainingForFreeDelivery = Math.max(0, minOrderAmount - cartSummary.grandTotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div 
        className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col border-l border-stone-200 animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500 text-stone-950 font-bold">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-base text-white">Wholesale Cart</h2>
              <p className="text-xs text-stone-400">
                {cartSummary.totalCartons} Cartons • {cartSummary.totalItemsCount} Packs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-stone-400 hover:text-red-400 transition underline pr-2"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Free Delivery Bar */}
        <div className={`px-4 py-2.5 text-xs font-semibold flex items-center justify-between border-b ${
          isEligibleForDelivery 
            ? 'bg-emerald-50 text-emerald-900 border-emerald-200' 
            : 'bg-amber-50 text-amber-900 border-amber-200'
        }`}>
          <div className="flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-emerald-600" />
            <span>
              {isEligibleForDelivery 
                ? 'Eligible for Free Delivery by Sanjay Trading Van in Raipur!' 
                : `Add ₹${Math.round(remainingForFreeDelivery).toLocaleString('en-IN')} more for Free Raipur Van Delivery`}
            </span>
          </div>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center py-20 text-stone-400">
              <ShoppingBag className="w-16 h-16 mx-auto mb-3 opacity-25" />
              <p className="font-bold text-stone-700 text-base">Your Cart is Empty</p>
              <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto">
                Explore Haldiram&apos;s Namkeen, Sweets, and Snacks catalog to place your bulk wholesale order.
              </p>
            </div>
          ) : (
            cart.map((item) => {
              const itemTotalUnits = (item.cartonQuantity * item.product.casePack) + item.unitQuantity;
              const itemTotalCost = itemTotalUnits * item.product.wholesalePrice;
              const itemMrpCost = itemTotalUnits * item.product.mrp;
              const itemMargin = itemMrpCost - itemTotalCost;

              return (
                <div 
                  key={item.product.id}
                  className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-stone-900 space-y-2.5 relative"
                >
                  <div className="flex gap-3">
                    <img 
                      src={item.product.image} 
                      alt={item.product.name}
                      className="w-16 h-16 rounded-xl object-cover border border-stone-200 shrink-0 bg-white"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-bold text-xs text-stone-900 leading-tight">
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-stone-400 hover:text-red-600 transition p-1"
                          title="Remove product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-[11px] text-stone-500 mt-0.5">
                        Pack: {item.product.packSize} • {item.product.casePack} pcs / carton
                      </div>

                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-xs font-extrabold text-red-700">
                          ₹{item.product.wholesalePrice} <span className="text-[10px] font-normal text-stone-500">/ pc</span>
                        </span>
                        <span className="text-[11px] text-stone-400 line-through">
                          MRP ₹{item.product.mrp}
                        </span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                          ₹{Math.round(item.product.wholesalePrice * item.product.casePack)} / ctn
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quantity Controls (Cartons + Units) */}
                  <div className="flex items-center justify-between pt-2 border-t border-stone-200/80">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-stone-700">Cartons:</span>
                      <div className="flex items-center bg-white rounded-lg border border-stone-300 shadow-xs">
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.cartonQuantity - 1, item.unitQuantity)}
                          className="p-1.5 text-stone-600 hover:text-stone-900 transition"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold font-mono">
                          {item.cartonQuantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.cartonQuantity + 1, item.unitQuantity)}
                          className="p-1.5 text-stone-600 hover:text-stone-900 transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-extrabold text-stone-900 font-mono">
                        ₹{itemTotalCost.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] text-emerald-700 font-semibold">
                        Margin: +₹{itemMargin.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary & Checkout Action */}
        {cart.length > 0 && (
          <div className="p-4 bg-stone-50 border-t border-stone-200 space-y-3">
            {/* Margins Highlight */}
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-900 text-white flex items-center justify-between text-xs shadow-xs">
              <div className="flex items-center gap-1.5 font-bold">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Your Retailer Wholesale Margin:</span>
              </div>
              <span className="font-extrabold text-amber-300 font-mono text-sm">
                ₹{Math.round(cartSummary.retailerSavings).toLocaleString('en-IN')}
              </span>
            </div>

            {/* Calculations */}
            <div className="space-y-1 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>Wholesale Subtotal ({cartSummary.totalItemsCount} units):</span>
                <span className="font-mono font-medium">₹{Math.round(cartSummary.subtotal).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated GST (CGST + SGST):</span>
                <span className="font-mono font-medium">₹{Math.round(cartSummary.gstTotal).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-stone-900 font-bold pt-1.5 border-t border-stone-200 text-sm">
                <span>Grand Total:</span>
                <span className="text-red-700 font-black font-mono">
                  ₹{Math.round(cartSummary.grandTotal).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              onClick={() => {
                setIsCartOpen(false);
                setIsCheckoutOpen(true);
              }}
              className="w-full py-3 px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition"
            >
              <span>Proceed to 3-Step Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
