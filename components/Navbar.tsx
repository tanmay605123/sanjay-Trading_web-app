'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { 
  ShoppingBag, 
  Bell, 
  Store, 
  ShieldCheck, 
  FileText, 
  Package, 
  BarChart3, 
  Truck, 
  Users, 
  PhoneCall, 
  ChevronDown,
  Menu,
  X,
  UserPlus,
  House,
  UserRound
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuth: () => void;
}

export default function Navbar({ activeTab, setActiveTab, onOpenAuth }: NavbarProps) {
  const { 
    userRole, 
    setUserRole, 
    currentShop, 
    allShops, 
    setCurrentShop, 
    cartSummary, 
    setIsCartOpen, 
    unreadNotifsCount, 
    setIsNotifOpen,
    showToast 
  } = useApp();

  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-stone-200 shadow-sm">
      {/* Top Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab(userRole === 'admin' ? 'admin-orders' : 'home')}>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-700 to-red-900 flex items-center justify-center text-amber-300 font-black text-2xl shadow-md border-2 border-amber-400/50">
              ST
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-stone-900">
                  SANJAY TRADING <span className="text-red-700 text-sm sm:text-base font-bold">PVT. LTD.</span>
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-stone-500 font-medium">
                <span className="bg-red-50 text-red-700 font-bold px-1.5 py-0.5 rounded border border-red-200 text-[10px]">
                  Haldiram&apos;s Super Stockist
                </span>
                <span className="hidden md:inline text-stone-400">•</span>
                <span className="hidden md:inline">Gudhiyari & Pandri, Raipur (C.G.)</span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {userRole === 'shop' ? (
              <>
                <button
                  onClick={() => setActiveTab('home')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'home'
                      ? 'bg-red-700 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <House className="w-4 h-4" />
                  Home
                </button>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'catalog'
                      ? 'bg-red-700 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  Product Catalog
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'orders'
                      ? 'bg-red-700 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  My Orders & Status
                </button>
                <button
                  onClick={() => setActiveTab('invoices')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'invoices'
                      ? 'bg-red-700 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  GST Invoices
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setActiveTab('admin-orders')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'admin-orders'
                      ? 'bg-red-800 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  Orders Management
                </button>
                <button
                  onClick={() => setActiveTab('admin-catalog')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'admin-catalog'
                      ? 'bg-red-800 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  Catalog & Stock
                </button>
                <button
                  onClick={() => setActiveTab('admin-shops')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'admin-shops'
                      ? 'bg-red-800 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Shops & Ledger
                </button>
                <button
                  onClick={() => setActiveTab('admin-analytics')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                    activeTab === 'admin-analytics'
                      ? 'bg-red-800 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  Sales Reports
                </button>
              </>
            )}
          </nav>

          {/* Right Action Icons & Active Profile */}
          <div className="flex items-center gap-2.5">
            {/* Notification Bell */}
            <button
              onClick={() => setIsNotifOpen(true)}
              className="relative p-2.5 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadNotifsCount}
                </span>
              )}
            </button>

            {/* Cart Button (Always accessible) */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold px-3.5 py-2 rounded-xl transition shadow-sm"
              title="Open B2B Wholesale Cart"
            >
              <ShoppingBag className="w-5 h-5 text-stone-950" />
              <span className="hidden sm:inline text-sm">Cart</span>
              {cartSummary.totalCartons > 0 || cartSummary.totalLooseUnits > 0 ? (
                <span className="bg-red-700 text-white text-xs px-2 py-0.5 rounded-full font-extrabold shadow">
                  {cartSummary.totalCartons}ctn ₹{Math.round(cartSummary.grandTotal).toLocaleString('en-IN')}
                </span>
              ) : (
                <span className="text-xs bg-amber-600/30 px-2 py-0.5 rounded-full">0</span>
              )}
            </button>

            {/* Profile / Role Selector */}
            <div className="relative">
              {userRole === 'shop' ? (
                <button
                  onClick={() => setShopDropdownOpen(!shopDropdownOpen)}
                  className="flex items-center gap-2 bg-stone-100 hover:bg-stone-200 border border-stone-300 px-3 py-1.5 rounded-xl transition text-left"
                >
                  <div className="w-7 h-7 rounded-lg bg-red-100 text-red-800 flex items-center justify-center font-bold text-xs">
                    <Store className="w-4 h-4" />
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-xs font-bold text-stone-900 truncate max-w-[120px]">
                      {currentShop.shopName}
                    </div>
                    <div className="text-[10px] text-stone-500 font-mono">
                      ID: {currentShop.id}
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-stone-500" />
                </button>
              ) : (
                <button
                  onClick={() => setShopDropdownOpen(!shopDropdownOpen)}
                  className="flex items-center gap-2 bg-red-50 border border-red-200 hover:bg-red-100 px-3 py-1.5 rounded-xl transition text-left"
                >
                  <div className="w-7 h-7 rounded-lg bg-red-700 text-white flex items-center justify-center font-bold text-xs">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-xs font-bold text-red-900">
                      Sanjay Trading Admin
                    </div>
                    <div className="text-[10px] text-red-600 font-semibold">
                      Raipur Godown Ops
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-stone-500" />
                </button>
              )}

              {/* Profile Dropdown Menu */}
              {shopDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-4 py-2 border-b border-stone-100">
                    <div className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                      Current Account
                    </div>
                    <div className="font-bold text-stone-800 text-sm mt-0.5">
                      {userRole === 'shop' ? currentShop.shopName : 'Sanjay Trading Pvt. Ltd.'}
                    </div>
                    <div className="text-xs text-stone-500">
                      {userRole === 'shop' ? `Shop ID: ${currentShop.id}` : 'Role: Central Administrator'}
                    </div>
                  </div>

                  {userRole === 'shop' && (
                    <div className="border-b border-stone-100 py-1">
                      <button
                        onClick={() => { setActiveTab('profile'); setShopDropdownOpen(false); }}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-stone-700 hover:bg-stone-50 flex items-center gap-2"
                      >
                        <UserRound className="h-4 w-4 text-stone-400" /> Shop profile & preferences
                      </button>
                    </div>
                  )}

                  <div className="py-1">
                    <div className="px-4 py-1 text-[11px] font-bold text-stone-400 uppercase">
                      Switch Registered Shop
                    </div>
                    {allShops.map((shp) => (
                      <button
                        key={shp.id}
                        onClick={() => {
                          setUserRole('shop');
                          setCurrentShop(shp);
                          setShopDropdownOpen(false);
                          showToast(`Switched to ${shp.shopName}`);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-stone-50 ${
                          userRole === 'shop' && currentShop.id === shp.id ? 'bg-amber-50 text-amber-900 font-bold' : 'text-stone-700'
                        }`}
                      >
                        <div>
                          <div className="font-semibold truncate max-w-[170px]">{shp.shopName}</div>
                          <div className="text-[10px] text-stone-400 font-mono">{shp.id} • {shp.area}</div>
                        </div>
                        {userRole === 'shop' && currentShop.id === shp.id && (
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-stone-100 pt-1">
                    <button
                      onClick={() => {
                        setUserRole(userRole === 'shop' ? 'admin' : 'shop');
                        setShopDropdownOpen(false);
                        showToast(`Switched to ${userRole === 'shop' ? 'Admin Portal' : 'Retailer View'}`);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 flex items-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Switch to {userRole === 'shop' ? 'Sanjay Trading Admin' : 'Shop Retailer View'}
                    </button>

                    <button
                      onClick={() => {
                        setShopDropdownOpen(false);
                        onOpenAuth();
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50 flex items-center gap-2"
                    >
                      <UserPlus className="w-4 h-4 text-stone-400" />
                      Register New Retail Shop
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 lg:hidden"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 pt-2 pb-4 space-y-1">
          {userRole === 'shop' ? (
            <>
              <button
                onClick={() => { setActiveTab('catalog'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 ${
                  activeTab === 'catalog' ? 'bg-red-700 text-white' : 'text-stone-700'
                }`}
              >
                <Package className="w-4 h-4" />
                Product Catalog
              </button>
              <button
                onClick={() => { setActiveTab('orders'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 ${
                  activeTab === 'orders' ? 'bg-red-700 text-white' : 'text-stone-700'
                }`}
              >
                <Truck className="w-4 h-4" />
                My Orders & Delivery Status
              </button>
              <button
                onClick={() => { setActiveTab('invoices'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 ${
                  activeTab === 'invoices' ? 'bg-red-700 text-white' : 'text-stone-700'
                }`}
              >
                <FileText className="w-4 h-4" />
                GST Invoices
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => { setActiveTab('admin-orders'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 ${
                  activeTab === 'admin-orders' ? 'bg-red-800 text-white' : 'text-stone-700'
                }`}
              >
                <Package className="w-4 h-4" />
                Orders Management
              </button>
              <button
                onClick={() => { setActiveTab('admin-catalog'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 ${
                  activeTab === 'admin-catalog' ? 'bg-red-800 text-white' : 'text-stone-700'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                Catalog & Stock
              </button>
              <button
                onClick={() => { setActiveTab('admin-shops'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 ${
                  activeTab === 'admin-shops' ? 'bg-red-800 text-white' : 'text-stone-700'
                }`}
              >
                <Users className="w-4 h-4" />
                Shops Directory & Ledger
              </button>
              <button
                onClick={() => { setActiveTab('admin-analytics'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 ${
                  activeTab === 'admin-analytics' ? 'bg-red-800 text-white' : 'text-stone-700'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Sales & COD Reports
              </button>
            </>
          )}

          <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
            <span className="flex items-center gap-1 font-medium">
              <PhoneCall className="w-3.5 h-3.5 text-red-600" />
              Raipur Godown: 0771-4028899
            </span>
            <button
              onClick={() => {
                onOpenAuth();
                setMobileMenuOpen(false);
              }}
              className="text-red-700 font-bold hover:underline"
            >
              + Register Shop
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
