'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { Shop } from '@/lib/types';
import { 
  X, 
  Store, 
  ShieldCheck, 
  Phone, 
  MapPin, 
  User, 
  ArrowRight, 
  CheckCircle, 
  Sparkles,
  KeyRound
} from 'lucide-react';

interface ShopAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ShopAuthModal({ isOpen, onClose }: ShopAuthModalProps) {
  const { setUserRole, currentShop, setCurrentShop, allShops, reloadShops, showToast } = useApp();
  const [tab, setTab] = useState<'shop-login' | 'shop-signup' | 'admin-login'>('shop-login');

  // Shop Login state
  const [loginPhoneOrId, setLoginPhoneOrId] = useState('');
  const [otp, setOtp] = useState('4421');
  const [otpSent, setOtpSent] = useState(false);

  // Shop Signup state
  const [signupForm, setSignupForm] = useState({
    shopName: '',
    ownerName: '',
    phone: '',
    address: '',
    area: 'Pandri',
    gstNumber: ''
  });

  // Admin Login state
  const [adminEmail, setAdminEmail] = useState('admin@sanjaytrading.com');
  const [adminPassword, setAdminPassword] = useState('admin123');

  if (!isOpen) return null;

  // Handle Shop Login
  const handleShopLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const query = loginPhoneOrId.trim().toLowerCase();
    const matched = allShops.find(
      s => s.phone.includes(query) || s.id.toLowerCase() === query || s.shopName.toLowerCase().includes(query)
    );

    if (matched) {
      setUserRole('shop');
      setCurrentShop(matched);
      showToast(`Welcome back, ${matched.ownerName} (${matched.shopName})!`);
      onClose();
    } else {
      // Pick first shop as fallback demo login
      const fallback = allShops[0];
      setUserRole('shop');
      setCurrentShop(fallback);
      showToast(`Logged in as ${fallback.shopName} (Shop ID: ${fallback.id})`);
      onClose();
    }
  };

  // Handle Shop Signup (Auto generates Shop ID)
  const handleShopSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/shops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupForm)
      });
      const data = await res.json();
      if (data.success && data.data) {
        await reloadShops();
        setUserRole('shop');
        setCurrentShop(data.data);
        showToast(`Registration Successful! Unique Shop ID: ${data.data.id}`);
        onClose();
      } else {
        alert(data.error || 'Failed to register shop');
      }
    } catch (e) {
      console.error(e);
      alert('Registration error');
    }
  };

  // Handle Admin Login
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setUserRole('admin');
    showToast('Authenticated as Sanjay Trading Operations Admin');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in">
      <div 
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-stone-200 flex flex-col max-h-[95vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-red-900 to-amber-900 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-11 h-11 rounded-xl bg-amber-400 text-red-950 font-black text-xl flex items-center justify-center mb-3 shadow">
            ST
          </div>
          <h2 className="text-xl font-black tracking-tight">Sanjay Trading Pvt. Ltd.</h2>
          <p className="text-xs text-amber-200 mt-0.5">
            Raipur Haldiram B2B Wholesale Ordering & Distribution Portal
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-3 bg-stone-100 p-1.5 text-xs font-bold border-b border-stone-200">
          <button
            onClick={() => setTab('shop-login')}
            className={`py-2 rounded-xl transition ${
              tab === 'shop-login' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            Shop Login
          </button>
          <button
            onClick={() => setTab('shop-signup')}
            className={`py-2 rounded-xl transition ${
              tab === 'shop-signup' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            New Retailer
          </button>
          <button
            onClick={() => setTab('admin-login')}
            className={`py-2 rounded-xl transition ${
              tab === 'admin-login' ? 'bg-white text-red-800 shadow-xs' : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            Admin Ops
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {/* TAB 1: Shop Login */}
          {tab === 'shop-login' && (
            <form onSubmit={handleShopLogin} className="space-y-3.5">
              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Enter Mobile Number or Shop ID:
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={loginPhoneOrId}
                    onChange={(e) => setLoginPhoneOrId(e.target.value)}
                    placeholder="e.g. 9826101122 or ST-SHP-1001"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 font-semibold focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block font-bold text-stone-700">One-Time Password (OTP):</label>
                  <span className="text-[10px] text-red-700 font-semibold">Default OTP: 4421</span>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 font-mono font-bold tracking-widest text-stone-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-1.5"
              >
                <span>Login to Retailer Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* 1-Click Quick Select for Sample Raipur Retailers */}
              <div className="pt-3 border-t border-stone-200">
                <span className="block text-[11px] font-bold text-stone-400 uppercase tracking-wider mb-2">
                  Or 1-Click Demo Retailer Login:
                </span>
                <div className="space-y-1.5">
                  {allShops.slice(0, 3).map((shp) => (
                    <button
                      key={shp.id}
                      type="button"
                      onClick={() => {
                        setUserRole('shop');
                        setCurrentShop(shp);
                        showToast(`Logged in as ${shp.shopName}`);
                        onClose();
                      }}
                      className="w-full p-2 rounded-xl bg-stone-50 hover:bg-red-50 border border-stone-200 hover:border-red-200 text-left transition flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-stone-800">{shp.shopName}</div>
                        <div className="text-[10px] text-stone-500 font-mono">
                          ID: {shp.id} • {shp.area} • Prop: {shp.ownerName}
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}

          {/* TAB 2: Shop Signup */}
          {tab === 'shop-signup' && (
            <form onSubmit={handleShopSignup} className="space-y-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Retail Shop Name:</label>
                <input
                  type="text"
                  required
                  value={signupForm.shopName}
                  onChange={(e) => setSignupForm({ ...signupForm, shopName: e.target.value })}
                  placeholder="e.g. Mahamaya Daily Needs"
                  className="w-full p-2.5 rounded-xl border border-stone-300 font-semibold focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Owner Name:</label>
                  <input
                    type="text"
                    required
                    value={signupForm.ownerName}
                    onChange={(e) => setSignupForm({ ...signupForm, ownerName: e.target.value })}
                    placeholder="e.g. Anand Agrawal"
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Mobile / WhatsApp:</label>
                  <input
                    type="tel"
                    required
                    value={signupForm.phone}
                    onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                    placeholder="e.g. 9826190011"
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Shop Address in Raipur:</label>
                <input
                  type="text"
                  required
                  value={signupForm.address}
                  onChange={(e) => setSignupForm({ ...signupForm, address: e.target.value })}
                  placeholder="Shop No. / Street / Chowk"
                  className="w-full p-2.5 rounded-xl border border-stone-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Trade Zone / Area:</label>
                  <select
                    value={signupForm.area}
                    onChange={(e) => setSignupForm({ ...signupForm, area: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-semibold bg-white"
                  >
                    <option value="Pandri">Pandri Wholesale</option>
                    <option value="Gudhiyari">Gudhiyari Grain Market</option>
                    <option value="Telibandha">Telibandha / Ring Rd</option>
                    <option value="Shankar Nagar">Shankar Nagar</option>
                    <option value="Tatibandh">Tatibandh</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">GSTIN (Optional):</label>
                  <input
                    type="text"
                    value={signupForm.gstNumber}
                    onChange={(e) => setSignupForm({ ...signupForm, gstNumber: e.target.value })}
                    placeholder="22AAB..."
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-mono uppercase"
                  />
                </div>
              </div>

              <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 font-medium">
                ⚡ A unique <b>Shop ID (e.g. ST-SHP-1005)</b> will be generated immediately for all your wholesale Haldiram orders.
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-xs shadow-md transition"
              >
                Register & Get Unique Shop ID
              </button>
            </form>
          )}

          {/* TAB 3: Admin Login */}
          {tab === 'admin-login' && (
            <form onSubmit={handleAdminLogin} className="space-y-3.5">
              <div className="p-3 bg-red-50 rounded-xl border border-red-200 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-red-900 text-xs">Elevated Admin Access</div>
                  <p className="text-[11px] text-red-700">
                    Sanjay Trading Central Operations portal for Raipur warehouse, delivery van dispatch, and catalog pricing.
                  </p>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Admin Email ID:</label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Admin Password:</label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 font-medium"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-stone-900 hover:bg-black text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Login to Sanjay Trading Admin Portal</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
