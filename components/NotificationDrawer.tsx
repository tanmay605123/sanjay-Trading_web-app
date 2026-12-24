'use client';

import React from 'react';
import { useApp } from '@/lib/store';
import { X, Bell, Check, Clock, Package, Truck, AlertTriangle } from 'lucide-react';

interface NotificationDrawerProps {
  onSelectOrder?: (orderId: string) => void;
}

export default function NotificationDrawer({ onSelectOrder }: NotificationDrawerProps) {
  const { isNotifOpen, setIsNotifOpen, notifications, markNotifRead, userRole } = useApp();

  if (!isNotifOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div 
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-stone-200 animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-red-100 text-red-700 rounded-lg">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-stone-900 text-base">Alerts & Notifications</h2>
              <p className="text-xs text-stone-500">
                {userRole === 'admin' ? 'Raipur Godown Dispatch & Order Alerts' : 'Shop Order Status Updates'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsNotifOpen(false)}
            className="p-2 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-16 text-stone-400">
              <Bell className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p className="font-medium text-sm">No new notifications</p>
              <p className="text-xs text-stone-400 mt-1">Status changes and dispatches will appear here</p>
            </div>
          ) : (
            notifications.map((notif) => {
              const icon = notif.type === 'dispatched' 
                ? <Truck className="w-4 h-4 text-sky-600" />
                : notif.type === 'low_stock'
                ? <AlertTriangle className="w-4 h-4 text-amber-600" />
                : <Package className="w-4 h-4 text-emerald-600" />;

              return (
                <div
                  key={notif.id}
                  onClick={() => {
                    if (!notif.read) markNotifRead(notif.id);
                    if (notif.orderId && onSelectOrder) {
                      onSelectOrder(notif.orderId);
                      setIsNotifOpen(false);
                    }
                  }}
                  className={`p-3.5 rounded-xl border transition cursor-pointer relative ${
                    notif.read
                      ? 'bg-stone-50 border-stone-200 text-stone-600'
                      : 'bg-red-50/60 border-red-200 shadow-xs text-stone-900'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-white shadow-xs border border-stone-100 shrink-0">
                      {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className={`text-xs font-bold truncate ${notif.read ? 'text-stone-700' : 'text-red-950 font-extrabold'}`}>
                          {notif.title}
                        </h4>
                        <span className="text-[10px] text-stone-400 flex items-center gap-1 shrink-0 font-medium">
                          <Clock className="w-2.5 h-2.5" />
                          {notif.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                        {notif.message}
                      </p>
                      {notif.orderId && (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-[11px] font-mono font-bold text-red-700 bg-red-100/60 px-2 py-0.5 rounded">
                            #{notif.orderId}
                          </span>
                          <span className="text-[11px] text-red-600 font-semibold hover:underline">
                            View Order Details →
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  {!notif.read && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-600"></span>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-stone-200 bg-stone-50 text-center">
          <p className="text-[11px] text-stone-400 font-medium">
            Real-time SMS & WhatsApp alerts also sent to shop mobile
          </p>
        </div>
      </div>
    </div>
  );
}
