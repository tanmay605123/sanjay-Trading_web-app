'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  Bell,
  Boxes,
  CakeSlice,
  ChevronRight,
  Clock3,
  Cookie,
  FileText,
  Gift,
  MapPin,
  Package,
  Plus,
  Sparkles,
  Store,
  Truck,
  Utensils,
} from 'lucide-react';
import { Order, Product, ProductCategory } from '@/lib/types';
import { useApp } from '@/lib/store';

interface ShopHomeProps {
  onNavigate: (tab: string) => void;
}

const categoryIcons: Record<string, React.ElementType> = {
  Namkeen: Utensils,
  Sweets: CakeSlice,
  'Snacks & Chips': Cookie,
  'Biscuits & Cookies': Cookie,
  'Ready-to-Eat': Package,
  Beverages: Gift,
};

const currency = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

function formatDelivery(order: Order) {
  const date = order.assignedDeliveryDate || order.preferredDeliveryDate;
  const slot = order.assignedDeliverySlot || order.preferredDeliverySlot;
  if (!date) return `Requested · ${slot || 'Time to be confirmed'}`;
  const parsed = new Date(`${date}T00:00:00`);
  const readable = Number.isNaN(parsed.getTime())
    ? date
    : new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }).format(parsed);
  return `${readable} · ${slot || 'Time to be confirmed'}`;
}

export default function ShopHome({ onNavigate }: ShopHomeProps) {
  const { currentShop, addToCart, setIsCartOpen, setIsNotifOpen, unreadNotifsCount, reorderItems, showToast } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`/api/orders?shopId=${encodeURIComponent(currentShop.id)}`).then((response) => response.json()),
      fetch('/api/products').then((response) => response.json()),
    ])
      .then(([orderResult, productResult]) => {
        if (!active) return;
        if (orderResult.success) setOrders(orderResult.data as Order[]);
        if (productResult.success) setProducts(productResult.data as Product[]);
      })
      .catch((error) => {
        console.error('Could not refresh the shop dashboard:', error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [currentShop.id]);

  const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const activeOrder = sortedOrders.find((order) => !['Delivered', 'Cancelled'].includes(order.status));
  const lastOrder = sortedOrders[0];
  const featuredProducts = products.filter((product) => product.isAvailable && product.stockCartons > 0).slice(0, 4);
  const categories: ProductCategory[] = ['Namkeen', 'Sweets', 'Snacks & Chips', 'Biscuits & Cookies', 'Ready-to-Eat', 'Beverages'];

  return (
    <div className="shop-home mx-auto w-full max-w-7xl space-y-7 px-4 pb-8 pt-5 sm:px-6 lg:px-8 lg:pt-8">
      <section className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-stone-500">Namaste, {currentShop.ownerName.split(' ')[0]} 👋</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-stone-950 sm:text-3xl">{currentShop.shopName}</h1>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-800">
            <Store className="h-3.5 w-3.5" /> {currentShop.id}
          </div>
        </div>
        <button
          onClick={() => setIsNotifOpen(true)}
          aria-label="Open notifications"
          className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-stone-200 bg-white text-stone-700 shadow-sm transition active:scale-95"
        >
          <Bell className="h-5 w-5" />
          {unreadNotifsCount > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-600" />}
        </button>
      </section>

      <section className="home-hero relative overflow-hidden rounded-[28px] bg-[#7E1024] p-5 text-white shadow-xl shadow-red-950/10 sm:p-8">
        <div className="hero-glow pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-amber-400/25 blur-3xl" />
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[.13em] text-amber-200 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" /> Haldiram&apos;s trusted wholesale partner
          </span>
          <h2 className="mt-4 max-w-lg font-display text-[27px] font-extrabold leading-[1.12] tracking-tight sm:text-4xl">Stock up on the favourites your customers love.</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-red-100 sm:text-base">Genuine sealed products, dependable Raipur delivery, and wholesale value in every carton.</p>
          <button onClick={() => onNavigate('catalog')} className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#F4A300] px-5 text-sm font-extrabold text-[#35110D] shadow-lg shadow-black/10 transition hover:bg-amber-300 active:scale-[.98]">
            Explore wholesale catalog <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="absolute bottom-0 right-0 hidden h-full w-[42%] sm:block" aria-hidden="true">
          <div className="absolute bottom-[-36px] right-[-8px] h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute bottom-[-64px] right-9 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute bottom-7 right-8 flex h-40 w-40 rotate-6 items-center justify-center rounded-[34px] border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md">
            <div className="text-center"><div className="text-6xl">🥨</div><span className="mt-1 block text-[10px] font-black uppercase tracking-[.2em] text-amber-200">Fresh stock</span></div>
          </div>
          <div className="absolute bottom-4 right-44 flex h-24 w-24 -rotate-12 items-center justify-center rounded-[24px] border border-white/20 bg-amber-300 shadow-xl"><span className="text-4xl">🍬</span></div>
        </div>
        <div className="absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-red-500/20 blur-2xl" />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.35fr_.65fr]">
        <div className="rounded-[24px] border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-[.14em] text-stone-400">Order at a glance</p><h2 className="mt-1 text-lg font-extrabold text-stone-900">{activeOrder ? 'Your delivery is in motion' : 'Ready for your next restock?'}</h2></div>
            {activeOrder && <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">{activeOrder.status}</span>}
          </div>
          {activeOrder ? (
            <div className="mt-5 rounded-2xl bg-[#FFF8EE] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-red-700 shadow-sm"><Truck className="h-5 w-5" /></span>
                <div><p className="font-bold text-stone-900">Delivery date & time</p><p className="mt-1 text-sm font-semibold text-stone-700">{formatDelivery(activeOrder)}</p><p className="mt-1 text-xs text-stone-500">Order {activeOrder.id}</p></div>
              </div>
              <button onClick={() => onNavigate('orders')} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 text-sm font-bold text-stone-800 transition hover:border-red-200 sm:mt-0">Track order <ChevronRight className="h-4 w-4" /></button>
            </div>
          ) : loading ? (
            <div className="mt-5 h-24 animate-pulse rounded-2xl bg-stone-100" />
          ) : (
            <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl bg-[#FFF8EE] p-4 sm:flex-row sm:items-center"><p className="text-sm leading-6 text-stone-600">Browse the catalog and place your order in just a few easy steps.</p><button onClick={() => onNavigate('catalog')} className="min-h-11 rounded-xl bg-red-700 px-4 text-sm font-bold text-white transition hover:bg-red-800">Start an order</button></div>
          )}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <QuickAction icon={Package} label="Browse catalog" onClick={() => onNavigate('catalog')} />
            <QuickAction icon={Truck} label="Track order" onClick={() => onNavigate('orders')} />
            <QuickAction icon={FileText} label="My invoices" onClick={() => onNavigate('invoices')} />
            <QuickAction icon={Boxes} label="Open cart" onClick={() => setIsCartOpen(true)} />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] border border-amber-200/70 bg-gradient-to-br from-[#FFF1D2] to-[#FFF9EE] p-5 sm:p-6">
          <div>
            <div className="flex items-center gap-2 text-amber-800"><Sparkles className="h-4 w-4" /><span className="text-xs font-extrabold uppercase tracking-[.14em]">Your wholesale advantage</span></div>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-stone-900">More value in every order.</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">See your savings against MRP as you build your cart. Sealed cartons, clear pricing, no surprises.</p>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-amber-900/10 pt-4"><span className="text-sm font-semibold text-stone-600">Shop outstanding</span><span className="text-lg font-extrabold text-stone-900">{currency(currentShop.outstandingBalance)}</span></div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-[.14em] text-stone-400">Shop by category</p><h2 className="mt-1 text-xl font-extrabold tracking-tight text-stone-900">What are you stocking today?</h2></div>
          <button onClick={() => onNavigate('catalog')} className="hidden items-center gap-1 text-sm font-bold text-red-700 sm:flex">View all <ArrowRight className="h-4 w-4" /></button>
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
          {categories.map((category) => {
            const Icon = categoryIcons[category] || Package;
            return <button key={category} onClick={() => onNavigate('catalog')} className="group flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white px-2 py-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md active:scale-[.98]">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FFF4E2] text-red-700 transition group-hover:bg-red-700 group-hover:text-white"><Icon className="h-5 w-5" /></span><span className="text-xs font-bold leading-4 text-stone-700">{category}</span>
            </button>;
          })}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-[.14em] text-stone-400">Handpicked for your shop</p><h2 className="mt-1 text-xl font-extrabold tracking-tight text-stone-900">Popular wholesale picks</h2></div>
          <button onClick={() => onNavigate('catalog')} className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-red-700">Full catalog <ArrowRight className="h-4 w-4" /></button>
        </div>
        {loading ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-64 animate-pulse rounded-2xl bg-white" />)}</div> : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {featuredProducts.map((product) => {
              const margin = Math.max(0, Math.round(((product.mrp - product.wholesalePrice) / product.mrp) * 100));
              return <article key={product.id} className="overflow-hidden rounded-[20px] border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <button onClick={() => onNavigate('catalog')} className="relative block aspect-[1.18] w-full overflow-hidden bg-[#FFF8EE] text-left">
                  <img src={product.image} alt={product.name} className="h-full w-full object-cover transition duration-300 hover:scale-105" loading="lazy" />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700 shadow-sm backdrop-blur">Save {margin}%</span>
                </button>
                <div className="p-3 sm:p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">{product.category} · {product.packSize}</p>
                  <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-extrabold leading-5 text-stone-900">{product.name}</h3>
                  <div className="mt-2 flex items-end justify-between gap-2"><div><span className="block text-[10px] text-stone-400 line-through">MRP {currency(product.mrp)}</span><span className="text-base font-extrabold text-stone-900">{currency(product.wholesalePrice)}<span className="text-[10px] font-semibold text-stone-500"> / unit</span></span></div>
                    <button onClick={() => addToCart(product, 1, 0)} aria-label={`Add ${product.name} to cart`} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-700 text-white shadow-sm transition hover:bg-red-800 active:scale-90"><Plus className="h-5 w-5" /></button></div>
                  <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-emerald-700"><Boxes className="h-3.5 w-3.5" /> {product.casePack} units / carton · {product.stockCartons} cartons</p>
                </div>
              </article>;
            })}
            {!featuredProducts.length && <div className="col-span-2 rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500 sm:col-span-4">Products will appear here once the catalog is available.</div>}
          </div>
        )}
      </section>

      {lastOrder && <section className="flex flex-col gap-4 rounded-[22px] border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-stone-100 text-stone-600"><Clock3 className="h-5 w-5" /></span><div><p className="text-xs font-bold uppercase tracking-wider text-stone-400">Last order · {lastOrder.id}</p><p className="mt-1 text-sm font-bold text-stone-800">{lastOrder.items.length} products · {currency(lastOrder.grandTotal)}</p></div></div>
        <button onClick={() => { reorderItems(lastOrder); showToast('Your last order is ready in the cart.'); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 text-sm font-bold text-red-800 transition hover:bg-red-100"><ArrowDownRight className="h-4 w-4" /> Reorder last order</button>
      </section>}

      <div className="flex items-center justify-center gap-2 py-1 text-xs font-semibold text-stone-400"><MapPin className="h-3.5 w-3.5 text-red-600" /> Serving independent retailers across Raipur, Chhattisgarh</div>
    </div>
  );
}

function QuickAction({ icon: Icon, label, onClick }: { icon: React.ElementType; label: string; onClick: () => void }) {
  return <button onClick={onClick} className="flex min-h-12 items-center gap-2 rounded-xl border border-stone-100 bg-stone-50 px-3 text-left text-xs font-bold text-stone-700 transition hover:border-red-100 hover:bg-red-50 active:scale-[.98]"><Icon className="h-4 w-4 shrink-0 text-red-700" /><span>{label}</span><ChevronRight className="ml-auto h-3.5 w-3.5 text-stone-400" /></button>;
}

