export type UserRole = 'shop' | 'admin';

export type ProductCategory = 
  | 'All'
  | 'Namkeen'
  | 'Sweets'
  | 'Snacks & Chips'
  | 'Biscuits & Cookies'
  | 'Ready-to-Eat'
  | 'Beverages';

export interface Product {
  id: string;
  name: string;
  hindiName?: string;
  category: ProductCategory;
  packSize: string; // e.g. "400g Pouch"
  mrp: number; // Maximum Retail Price per unit in INR
  wholesalePrice: number; // Wholesale B2B rate per unit in INR
  casePack: number; // Number of units per carton / case
  stockCartons: number; // Available stock in cartons
  isAvailable: boolean;
  hsnCode: string; // GST HSN code e.g. "2106 90 99"
  gstRate: number; // 5% or 12%
  image: string;
  description: string;
  minOrderQty: number; // In units or cartons
  badge?: string; // e.g. "Bestseller", "Festive Favorite", "High Margin"
}

export interface Shop {
  id: string; // e.g. "ST-SHP-1001"
  shopName: string;
  ownerName: string;
  phone: string;
  address: string;
  area: string; // e.g. "Pandri", "Gudhiyari", "Telibandha", "Shankar Nagar"
  city: string; // "Raipur"
  state: string; // "Chhattisgarh"
  pincode: string;
  gstNumber?: string;
  creditLimit: number;
  outstandingBalance: number;
  registeredAt: string;
}

export interface CartItem {
  product: Product;
  cartonQuantity: number; // number of full cartons
  unitQuantity: number; // loose units
}

export interface OrderItem {
  productId: string;
  productName: string;
  hindiName?: string;
  category: ProductCategory;
  packSize: string;
  unitWholesalePrice: number;
  mrp: number;
  casePack: number;
  cartons: number;
  looseUnits: number;
  totalUnits: number;
  taxableAmount: number;
  gstRate: number;
  gstAmount: number;
  itemTotal: number;
  mrpTotal: number;
}

export type OrderStatus = 
  | 'Placed'
  | 'Confirmed'
  | 'Packed'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'COD' | 'UPI' | 'ONLINE_GATEWAY';
export type PaymentStatus = 'Pending' | 'Paid' | 'COD_Collected';

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  title: string;
  description: string;
}

export interface Order {
  id: string; // e.g. "ST-ORD-2026-1045"
  shopId: string;
  shopName: string;
  ownerName: string;
  phone: string;
  deliveryAddress: string;
  area: string;
  gstNumber?: string;
  
  items: OrderItem[];
  subtotal: number;
  gstTotal: number;
  cgst: number;
  sgst: number;
  grandTotal: number;
  mrpTotal: number;
  retailerSavings: number; // MRP Total - Grand Total (Margin earned)
  
  status: OrderStatus;
  statusHistory: OrderTimelineEvent[];
  
  preferredDeliveryDate: string;
  preferredDeliverySlot: string;
  deliveryNotes?: string;
  
  // Admin assigned delivery details
  assignedDeliveryDate?: string;
  assignedDeliverySlot?: string;
  deliveryVehicle?: string; // e.g. "Raipur Van #1 (CG-04-E-4421)"
  deliveryDriverName?: string; // e.g. "Prakash Sahu"
  deliveryDriverPhone?: string; // e.g. "9826109988"
  
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  upiApp?: 'PhonePe' | 'Paytm' | 'GooglePay' | 'BHIM';
  
  invoiceNumber: string; // e.g. "INV/ST/26-27/0412"
  createdAt: string;
  updatedAt: string;
  adminNotes?: string;
}

export interface NotificationItem {
  id: string;
  recipientRole: 'shop' | 'admin' | 'all';
  shopId?: string;
  title: string;
  message: string;
  timestamp: string;
  orderId?: string;
  type: 'order_placed' | 'order_confirmed' | 'dispatched' | 'delivered' | 'low_stock' | 'payment_received';
  read: boolean;
}
