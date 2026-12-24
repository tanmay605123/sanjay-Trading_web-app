'use client';

import React from 'react';
import { BarChart3, ClipboardList, Package, ShoppingCart, Users, UserRound, House } from 'lucide-react';
import { useApp } from '@/lib/store';

interface MobileBottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function MobileBottomNav({ activeTab, setActiveTab }: MobileBottomNavProps) {
  const { userRole, cartSummary, setIsCartOpen } = useApp();
  type NavItem = { id: string; label: string; icon: typeof House; action?: () => void };
  const shopItems: NavItem[] = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'catalog', label: 'Catalog', icon: Package },
    { id: 'cart', label: 'Cart', icon: ShoppingCart, action: () => setIsCartOpen(true) },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
    { id: 'profile', label: 'Profile', icon: UserRound },
  ];
  const adminItems: NavItem[] = [
    { id: 'admin-orders', label: 'Orders', icon: ClipboardList },
    { id: 'admin-catalog', label: 'Stock', icon: Package },
    { id: 'admin-shops', label: 'Shops', icon: Users },
    { id: 'admin-analytics', label: 'Reports', icon: BarChart3 },
  ];
  const items = userRole === 'shop' ? shopItems : adminItems;

  return (
    <nav aria-label={userRole === 'shop' ? 'Shop navigation' : 'Admin navigation'} className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-40 border-t border-stone-200/90 bg-white/95 px-2 pt-2 shadow-[0_-8px_30px_rgba(28,25,23,.08)] backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-xl items-stretch justify-around">
        {items.map(({ id, label, icon: Icon, action }) => {
          const selected = activeTab === id;
          return <button
            key={id}
            onClick={() => action ? action() : setActiveTab(id)}
            aria-current={selected ? 'page' : undefined}
            className={`relative flex min-h-14 min-w-14 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-bold transition active:scale-95 ${selected ? 'text-red-700' : 'text-stone-500 hover:text-stone-800'}`}
          >
            <span className={`relative grid h-7 min-w-10 place-items-center rounded-full transition ${selected ? 'bg-red-50' : ''}`}>
              <Icon className="h-5 w-5" strokeWidth={selected ? 2.5 : 2} />
              {id === 'cart' && cartSummary.totalItemsCount > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-red-700 px-1 text-[9px] font-extrabold text-white">{cartSummary.totalItemsCount > 99 ? '99+' : cartSummary.totalItemsCount}</span>}
            </span>
            <span>{label}</span>
          </button>;
        })}
      </div>
    </nav>
  );
}
