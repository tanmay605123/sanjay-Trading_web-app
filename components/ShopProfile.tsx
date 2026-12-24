'use client';

import React, { useState } from 'react';
import {
  Bell,
  ChevronRight,
  CircleHelp,
  FileText,
  Globe2,
  LogOut,
  MapPin,
  Moon,
  Phone,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { useApp } from '@/lib/store';

interface ShopProfileProps {
  onOpenAuth: () => void;
  onNavigate: (tab: string) => void;
}

const inr = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

export default function ShopProfile({ onOpenAuth, onNavigate }: ShopProfileProps) {
  const { currentShop, showToast } = useApp();
  const [hindi, setHindi] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 pb-8 pt-6 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.15em] text-stone-400">Your account</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-stone-950">Shop profile</h1>
      </div>

      <section className="rounded-[26px] bg-gradient-to-br from-[#761024] via-[#99152D] to-[#C8102E] p-5 text-white shadow-xl shadow-red-950/10 sm:p-7">
        <div className="flex items-start gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/10 text-amber-300 backdrop-blur"><Store className="h-7 w-7" /></div>
          <div className="min-w-0 flex-1"><h2 className="font-display text-xl font-extrabold leading-tight">{currentShop.shopName}</h2><p className="mt-1 text-sm text-red-100">Owned by {currentShop.ownerName}</p><span className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide">{currentShop.id}</span></div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-black/10 p-3.5"><p className="text-xs font-semibold text-red-100">Outstanding balance</p><p className="mt-1 text-xl font-extrabold">{inr(currentShop.outstandingBalance)}</p></div>
          <div className="rounded-2xl border border-white/10 bg-black/10 p-3.5"><p className="text-xs font-semibold text-red-100">Credit limit</p><p className="mt-1 text-xl font-extrabold">{inr(currentShop.creditLimit)}</p></div>
        </div>
      </section>

      <section className="overflow-hidden rounded-[22px] border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-4"><h2 className="text-sm font-extrabold text-stone-900">Business details</h2></div>
        <div className="divide-y divide-stone-100">
          <Detail icon={Phone} title="Mobile number" value={`+91 ${currentShop.phone}`} />
          <Detail icon={MapPin} title="Delivery address" value={`${currentShop.address}, ${currentShop.area}, ${currentShop.city} ${currentShop.pincode}`} />
          <Detail icon={ShieldCheck} title="GST number" value={currentShop.gstNumber || 'Not added'} />
        </div>
        <button onClick={() => showToast('To update business details, contact the Sanjay Trading team.')} className="flex min-h-12 w-full items-center justify-between border-t border-stone-100 px-5 text-sm font-bold text-red-700 transition hover:bg-red-50">Request profile update <ChevronRight className="h-4 w-4" /></button>
      </section>

      <section className="overflow-hidden rounded-[22px] border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-4"><h2 className="text-sm font-extrabold text-stone-900">Preferences & support</h2></div>
        <div className="divide-y divide-stone-100">
          <Preference icon={Globe2} label="Language" value={hindi ? 'हिन्दी' : 'English'} onClick={() => { setHindi((current) => !current); showToast(hindi ? 'Language set to English.' : 'हिन्दी भाषा चयनित.'); }} />
          <Preference icon={Bell} label="Order notifications" value={notifications ? 'On' : 'Off'} onClick={() => setNotifications((current) => !current)} />
          <Preference icon={Moon} label="Dark appearance" value={darkMode ? 'On' : 'Off'} onClick={() => { setDarkMode((current) => !current); showToast('Appearance preference is coming soon.'); }} />
          <Preference icon={FileText} label="Invoices & statements" value="View orders" onClick={() => onNavigate('invoices')} />
          <Preference icon={CircleHelp} label="Need help?" value="Contact us" onClick={() => showToast('Call Sanjay Trading at 0771-4028899 for assistance.')} />
        </div>
      </section>

      <button onClick={onOpenAuth} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border border-red-100 bg-red-50 text-sm font-extrabold text-red-800 transition hover:bg-red-100 active:scale-[.99]"><LogOut className="h-4 w-4" /> Switch account / sign out</button>
      <p className="flex items-center justify-center gap-1.5 pb-2 text-xs font-medium text-stone-400"><ShieldCheck className="h-3.5 w-3.5" /> Your account details are handled securely by Sanjay Trading Pvt. Ltd.</p>
    </div>
  );
}

function Detail({ icon: Icon, title, value }: { icon: React.ElementType; title: string; value: string }) {
  return <div className="flex gap-3 px-5 py-4"><span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-stone-50 text-stone-500"><Icon className="h-4 w-4" /></span><div className="min-w-0"><p className="text-xs font-semibold text-stone-400">{title}</p><p className="mt-1 text-sm font-semibold leading-5 text-stone-800">{value}</p></div></div>;
}

function Preference({ icon: Icon, label, value, onClick }: { icon: React.ElementType; label: string; value: string; onClick: () => void }) {
  return <button onClick={onClick} className="flex min-h-14 w-full items-center gap-3 px-5 text-left transition hover:bg-stone-50"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#FFF4E2] text-red-700"><Icon className="h-4 w-4" /></span><span className="flex-1 text-sm font-bold text-stone-800">{label}</span><span className="text-xs font-semibold text-stone-500">{value}</span><ChevronRight className="h-4 w-4 text-stone-400" /></button>;
}
