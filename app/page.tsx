'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import QuickDemoBar from '@/components/QuickDemoBar';
import Navbar from '@/components/Navbar';
import Catalog from '@/components/Catalog';
import OrdersList from '@/components/OrdersList';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';
import InvoiceModal from '@/components/InvoiceModal';
import WhatsAppModal from '@/components/WhatsAppModal';
import NotificationDrawer from '@/components/NotificationDrawer';
import ShopAuthModal from '@/components/ShopAuthModal';
import AdminDashboard from '@/components/AdminDashboard';
import AdminCatalog from '@/components/AdminCatalog';
import AdminShops from '@/components/AdminShops';
import AdminAnalytics from '@/components/AdminAnalytics';
import ShopHome from '@/components/ShopHome';
import ShopProfile from '@/components/ShopProfile';
import MobileBottomNav from '@/components/MobileBottomNav';
import { 
  FileText, 
  PhoneCall, 
  MapPin, 
} from 'lucide-react';

export default function HomePage() {
  const { userRole, currentShop, toastMessage } = useApp();
  const [activeTab, setActiveTab] = useState<string>('home');
  const [authOpen, setAuthOpen] = useState(false);
  const visibleTab = userRole === 'admin'
    ? (activeTab.startsWith('admin-') ? activeTab : 'admin-orders')
    : (activeTab.startsWith('admin-') ? 'home' : activeTab);

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col font-sans selection:bg-red-200">
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-stone-900 text-white text-xs font-semibold py-2.5 px-4 rounded-2xl shadow-xl flex items-center gap-2 border border-stone-700 animate-in fade-in slide-in-from-top-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Demo Switcher Bar */}
      <QuickDemoBar />

      {/* Navigation Header */}
      <Navbar 
        activeTab={visibleTab} 
        setActiveTab={setActiveTab} 
        onOpenAuth={() => setAuthOpen(true)} 
      />

      {/* Main Body */}
      <main className="flex-1 pb-24 lg:pb-12">
        {userRole === 'shop' ? (
          <>
            {visibleTab === 'home' && <ShopHome onNavigate={setActiveTab} />}
            {visibleTab === 'catalog' && <Catalog />}
            {visibleTab === 'orders' && <OrdersList />}
            {visibleTab === 'profile' && <ShopProfile onOpenAuth={() => setAuthOpen(true)} onNavigate={setActiveTab} />}
            {visibleTab === 'invoices' && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
                  <h1 className="text-2xl font-black text-stone-900 tracking-tight flex items-center gap-2">
                    <FileText className="w-6 h-6 text-red-700" />
                    B2B Tax Invoices & Statements
                  </h1>
                  <p className="text-xs text-stone-500 mt-1">
                    GST-compliant tax invoices for {currentShop.shopName} ({currentShop.id}) issued by Sanjay Trading Pvt. Ltd., Raipur.
                  </p>
                </div>
                {/* Embedded Orders List with invoice focus */}
                <OrdersList />
              </div>
            )}
          </>
        ) : (
          <>
            {visibleTab === 'admin-orders' && <AdminDashboard />}
            {visibleTab === 'admin-catalog' && <AdminCatalog />}
            {visibleTab === 'admin-shops' && <AdminShops />}
            {visibleTab === 'admin-analytics' && <AdminAnalytics />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="hidden bg-stone-900 text-white border-t border-stone-800 text-xs py-10 md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3 md:col-span-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-700 text-amber-300 font-black text-base flex items-center justify-center">
                  ST
                </div>
                <span className="font-black text-lg tracking-tight">
                  SANJAY TRADING PVT. LTD.
                </span>
              </div>
              <p className="text-stone-400 text-xs max-w-md leading-relaxed">
                Raipur&apos;s premier authorized super-stockist and B2B wholesale distributor of Haldiram&apos;s packaged foods — Namkeen, Sweets & Tins, Snacks, Biscuits, and Ready-to-Eat meal packs. Serving hundreds of retail kirana and supermarket counters daily.
              </p>
              <div className="text-[11px] text-stone-400 space-y-1">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  <span>Central Godown: Bay 4B, Transport Nagar, Gudhiyari Wholesale Market, Raipur (C.G.) - 492009</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-red-500" />
                  <span>Wholesale Desk: +91 98261 00000 | Landline: 0771-4028899</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-sm text-amber-300 uppercase tracking-wider text-[11px]">
                Raipur Market Delivery Routes
              </h4>
              <ul className="text-stone-400 space-y-1 text-[11px]">
                <li>• Route 1: Pandri Wholesale & Mowa</li>
                <li>• Route 2: Gudhiyari & Tatibandh AIIMS</li>
                <li>• Route 3: Telibandha & VIP Road</li>
                <li>• Route 4: Shankar Nagar & Civil Lines</li>
                <li>• Route 5: Purani Basti & Pachpedi Naka</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-sm text-amber-300 uppercase tracking-wider text-[11px]">
                Compliance & GST
              </h4>
              <div className="text-stone-400 space-y-1 text-[11px]">
                <div><b>GSTIN:</b> 22AABCS8899Q1ZX</div>
                <div><b>State:</b> Chhattisgarh (22)</div>
                <div><b>FSSAI Lic:</b> 10521016000142</div>
                <div><b>CIN:</b> U51909CT2018PTC009412</div>
                <div className="pt-1 text-emerald-400 font-semibold">✓ 100% Vegetarian Haldiram Stock</div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-stone-800 text-stone-500 text-[11px] flex flex-col sm:flex-row justify-between items-center gap-2">
            <div>
              © 2026 Sanjay Trading Pvt. Ltd. All rights reserved. B2B Wholesale Ordering Platform.
            </div>
            <div className="text-stone-400 font-medium">
              Haldiram&apos;s Packaged Foods Wholesale Distribution System
            </div>
          </div>
        </div>
      </footer>

      <MobileBottomNav activeTab={visibleTab} setActiveTab={setActiveTab} />

      {/* Global Modals & Drawers */}
      <CartDrawer />
      <CheckoutModal onOrderPlaced={() => setActiveTab('orders')} />
      <InvoiceModal />
      <WhatsAppModal />
      <NotificationDrawer 
        onSelectOrder={() => {
          if (userRole === 'admin') setActiveTab('admin-orders');
          else setActiveTab('orders');
        }} 
      />
      <ShopAuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
