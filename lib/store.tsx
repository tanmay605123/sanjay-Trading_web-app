'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Shop, CartItem, Order, NotificationItem, UserRole } from './types';
import { INITIAL_SHOPS } from './initialData';

interface CartSummary {
  totalCartons: number;
  totalLooseUnits: number;
  totalItemsCount: number;
  subtotal: number;
  gstTotal: number;
  grandTotal: number;
  mrpTotal: number;
  retailerSavings: number;
}

interface AppContextType {
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  currentShop: Shop;
  setCurrentShop: (shop: Shop) => void;
  allShops: Shop[];
  reloadShops: () => Promise<void>;
  
  cart: CartItem[];
  addToCart: (product: Product, cartons?: number, units?: number) => void;
  updateCartQuantity: (productId: string, cartons: number, units: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  reorderItems: (order: Order) => void;
  cartSummary: CartSummary;
  
  // UI Modal triggers
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  selectedInvoiceOrder: Order | null;
  setSelectedInvoiceOrder: (order: Order | null) => void;
  selectedWhatsAppOrder: Order | null;
  setSelectedWhatsAppOrder: (order: Order | null) => void;
  isNotifOpen: boolean;
  setIsNotifOpen: (open: boolean) => void;
  
  // Notifications
  notifications: NotificationItem[];
  unreadNotifsCount: number;
  markNotifRead: (id: string) => Promise<void>;
  refreshNotifications: () => Promise<void>;
  
  // Toast notifications
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userRole, setUserRole] = useState<UserRole>('shop');
  const [allShops, setAllShops] = useState<Shop[]>(INITIAL_SHOPS);
  const [currentShop, setCurrentShop] = useState<Shop>(INITIAL_SHOPS[0]);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Modal states
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);
  const [selectedWhatsAppOrder, setSelectedWhatsAppOrder] = useState<Order | null>(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  
  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load shops from server
  const reloadShops = async () => {
    try {
      const res = await fetch('/api/shops');
      const data = await res.json();
      if (data.success && data.data) {
        setAllShops(data.data);
        // keep current shop updated
        const found = data.data.find((s: Shop) => s.id === currentShop.id);
        if (found) setCurrentShop(found);
      }
    } catch (e) {
      console.error('Failed to load shops', e);
    }
  };

  const refreshNotifications = async () => {
    try {
      const url = userRole === 'admin' 
        ? '/api/notifications?role=admin' 
        : `/api/notifications?role=shop&shopId=${currentShop.id}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data);
      }
    } catch (e) {
      console.error('Failed to fetch notifications', e);
    }
  };

  useEffect(() => {
    reloadShops();
  }, []);

  useEffect(() => {
    refreshNotifications();
    const timer = setInterval(refreshNotifications, 15000); // Polling for demo real-time sync
    return () => clearInterval(timer);
  }, [userRole, currentShop.id]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const addToCart = (product: Product, cartons = 1, units = 0) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                cartonQuantity: Math.max(0, item.cartonQuantity + cartons),
                unitQuantity: Math.max(0, item.unitQuantity + units)
              }
            : item
        ).filter(item => item.cartonQuantity > 0 || item.unitQuantity > 0);
      } else {
        return [...prev, { product, cartonQuantity: Math.max(0, cartons), unitQuantity: Math.max(0, units) }];
      }
    });
    showToast(`Added ${product.name} to cart!`);
  };

  const updateCartQuantity = (productId: string, cartons: number, units: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            return {
              ...item,
              cartonQuantity: Math.max(0, cartons),
              unitQuantity: Math.max(0, units)
            };
          }
          return item;
        })
        .filter((item) => item.cartonQuantity > 0 || item.unitQuantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    showToast('Item removed from cart');
  };

  const clearCart = () => {
    setCart([]);
  };

  const reorderItems = (order: Order) => {
    const newItems: CartItem[] = order.items.map(item => ({
      product: {
        id: item.productId,
        name: item.productName,
        category: item.category,
        packSize: item.packSize,
        mrp: item.mrp,
        wholesalePrice: item.unitWholesalePrice,
        casePack: item.casePack,
        stockCartons: 100,
        isAvailable: true,
        hsnCode: '2106 90 99',
        gstRate: item.gstRate,
        image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
        description: 'Haldirams Wholesale pack',
        minOrderQty: 1
      },
      cartonQuantity: item.cartons,
      unitQuantity: item.looseUnits
    }));
    setCart(newItems);
    setIsCartOpen(true);
    showToast(`Loaded ${newItems.length} products from previous order into cart!`);
  };

  const markNotifRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Cart summary calculations
  const cartSummary: CartSummary = cart.reduce(
    (acc, item) => {
      const totalUnits = (item.cartonQuantity * item.product.casePack) + item.unitQuantity;
      const wholesaleAmount = totalUnits * item.product.wholesalePrice;
      const mrpAmount = totalUnits * item.product.mrp;
      
      // Calculate GST
      const gstRate = item.product.gstRate || 12;
      const gstAmount = (wholesaleAmount * gstRate) / 100;
      
      acc.totalCartons += item.cartonQuantity;
      acc.totalLooseUnits += item.unitQuantity;
      acc.totalItemsCount += totalUnits;
      acc.subtotal += wholesaleAmount;
      acc.gstTotal += gstAmount;
      acc.grandTotal += (wholesaleAmount + gstAmount);
      acc.mrpTotal += mrpAmount;
      acc.retailerSavings += (mrpAmount - (wholesaleAmount + gstAmount));
      return acc;
    },
    {
      totalCartons: 0,
      totalLooseUnits: 0,
      totalItemsCount: 0,
      subtotal: 0,
      gstTotal: 0,
      grandTotal: 0,
      mrpTotal: 0,
      retailerSavings: 0
    }
  );

  const unreadNotifsCount = notifications.filter(n => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        userRole,
        setUserRole,
        currentShop,
        setCurrentShop,
        allShops,
        reloadShops,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        reorderItems,
        cartSummary,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        selectedInvoiceOrder,
        setSelectedInvoiceOrder,
        selectedWhatsAppOrder,
        setSelectedWhatsAppOrder,
        isNotifOpen,
        setIsNotifOpen,
        notifications,
        unreadNotifsCount,
        markNotifRead,
        refreshNotifications,
        toastMessage,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
