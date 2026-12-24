import fs from 'fs';
import path from 'path';
import { Product, Shop, Order, NotificationItem } from './types';
import { INITIAL_PRODUCTS, INITIAL_SHOPS, INITIAL_ORDERS, INITIAL_NOTIFICATIONS } from './initialData';

const DATA_FILE = path.join(process.cwd(), 'data', 'store.json');

interface DatabaseSchema {
  products: Product[];
  shops: Shop[];
  orders: Order[];
  notifications: NotificationItem[];
}

function getInitialData(): DatabaseSchema {
  return {
    products: JSON.parse(JSON.stringify(INITIAL_PRODUCTS)),
    shops: JSON.parse(JSON.stringify(INITIAL_SHOPS)),
    orders: JSON.parse(JSON.stringify(INITIAL_ORDERS)),
    notifications: JSON.parse(JSON.stringify(INITIAL_NOTIFICATIONS)),
  };
}

export function readDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const init = getInitialData();
      writeDb(init);
      return init;
    }
    const content = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(content);
    if (!parsed.products || !parsed.shops || !parsed.orders) {
      const init = getInitialData();
      writeDb(init);
      return init;
    }
    return parsed;
  } catch (err) {
    console.error('Error reading DB, using initial data fallback:', err);
    return getInitialData();
  }
}

export function writeDb(data: DatabaseSchema): void {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to DB file:', err);
  }
}

export function resetDb(): DatabaseSchema {
  const init = getInitialData();
  writeDb(init);
  return init;
}

// --- PRODUCTS ---
export function getProducts(): Product[] {
  return readDb().products;
}

export function getProductById(id: string): Product | undefined {
  return readDb().products.find(p => p.id === id);
}

export function saveProduct(product: Product): Product {
  const db = readDb();
  const index = db.products.findIndex(p => p.id === product.id);
  if (index >= 0) {
    db.products[index] = product;
  } else {
    db.products.unshift(product);
  }
  writeDb(db);
  return product;
}

export function deleteProduct(id: string): boolean {
  const db = readDb();
  const initialLength = db.products.length;
  db.products = db.products.filter(p => p.id !== id);
  if (db.products.length !== initialLength) {
    writeDb(db);
    return true;
  }
  return false;
}

// --- SHOPS ---
export function getShops(): Shop[] {
  return readDb().shops;
}

export function getShopById(id: string): Shop | undefined {
  return readDb().shops.find(s => s.id === id || s.phone === id);
}

export function saveShop(shop: Partial<Shop>): Shop {
  const db = readDb();
  const newId = shop.id || `ST-SHP-${1000 + db.shops.length + 1}`;
  const fullShop: Shop = {
    id: newId,
    shopName: shop.shopName || 'Unnamed Shop',
    ownerName: shop.ownerName || 'Unknown Owner',
    phone: shop.phone || '0000000000',
    address: shop.address || 'Raipur, Chhattisgarh',
    area: shop.area || 'Raipur Central',
    city: shop.city || 'Raipur',
    state: 'Chhattisgarh',
    pincode: shop.pincode || '492001',
    gstNumber: shop.gstNumber || undefined,
    creditLimit: shop.creditLimit ?? 50000,
    outstandingBalance: shop.outstandingBalance ?? 0,
    registeredAt: shop.registeredAt || new Date().toISOString().split('T')[0]
  };

  const index = db.shops.findIndex(s => s.id === fullShop.id || s.phone === fullShop.phone);
  if (index >= 0) {
    db.shops[index] = { ...db.shops[index], ...fullShop };
  } else {
    db.shops.push(fullShop);
  }
  writeDb(db);
  return fullShop;
}

// --- ORDERS ---
export function getOrders(shopId?: string, status?: string): Order[] {
  const db = readDb();
  let list = db.orders;
  if (shopId && shopId !== 'all') {
    list = list.filter(o => o.shopId === shopId);
  }
  if (status && status !== 'all') {
    list = list.filter(o => o.status.toLowerCase() === status.toLowerCase());
  }
  return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getOrderById(id: string): Order | undefined {
  return readDb().orders.find(o => o.id === id);
}

export function createOrder(orderData: Partial<Order>): Order {
  const db = readDb();
  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const newId = orderData.id || `ST-ORD-${year}-${randomSuffix}`;
  const newInvoice = orderData.invoiceNumber || `INV/ST/${String(year).slice(2)}-${Number(String(year).slice(2)) + 1}/${Math.floor(1000 + Math.random() * 9000)}`;

  const now = new Date().toISOString();

  const newOrder: Order = {
    id: newId,
    shopId: orderData.shopId || 'ST-SHP-1001',
    shopName: orderData.shopName || 'Retail Customer',
    ownerName: orderData.ownerName || 'Retailer',
    phone: orderData.phone || '9826100000',
    deliveryAddress: orderData.deliveryAddress || 'Raipur, C.G.',
    area: orderData.area || 'Raipur',
    gstNumber: orderData.gstNumber,
    items: orderData.items || [],
    subtotal: orderData.subtotal || 0,
    gstTotal: orderData.gstTotal || 0,
    cgst: orderData.cgst || (orderData.gstTotal ? orderData.gstTotal / 2 : 0),
    sgst: orderData.sgst || (orderData.gstTotal ? orderData.gstTotal / 2 : 0),
    grandTotal: orderData.grandTotal || 0,
    mrpTotal: orderData.mrpTotal || orderData.grandTotal || 0,
    retailerSavings: orderData.retailerSavings || 0,
    status: 'Placed',
    statusHistory: [
      {
        status: 'Placed',
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        title: 'Order Placed',
        description: `Order placed for ${orderData.items?.length || 0} items totaling ₹${orderData.grandTotal?.toLocaleString('en-IN')}`
      }
    ],
    preferredDeliveryDate: orderData.preferredDeliveryDate || new Date(Date.now() + 86400000).toISOString().split('T')[0],
    preferredDeliverySlot: orderData.preferredDeliverySlot || 'Morning (08:30 AM - 01:00 PM)',
    deliveryNotes: orderData.deliveryNotes || '',
    paymentMethod: orderData.paymentMethod || 'COD',
    paymentStatus: orderData.paymentStatus || 'Pending',
    invoiceNumber: newInvoice,
    createdAt: now,
    updatedAt: now,
    adminNotes: orderData.adminNotes || ''
  };

  db.orders.unshift(newOrder);

  // Auto create admin notification
  const adminNotif: NotificationItem = {
    id: `notif-${Date.now()}`,
    recipientRole: 'admin',
    title: 'New Wholesale Order Placed',
    message: `${newOrder.shopName} (${newOrder.shopId}) placed order #${newOrder.id} worth ₹${newOrder.grandTotal.toLocaleString('en-IN')}.`,
    timestamp: 'Just now',
    orderId: newOrder.id,
    type: 'order_placed',
    read: false
  };
  db.notifications.unshift(adminNotif);

  writeDb(db);
  return newOrder;
}

export function updateOrder(id: string, updates: Partial<Order>): Order | null {
  const db = readDb();
  const index = db.orders.findIndex(o => o.id === id);
  if (index < 0) return null;

  const current = db.orders[index];
  const oldStatus = current.status;
  const newStatus = updates.status;

  const history = [...current.statusHistory];
  if (newStatus && newStatus !== oldStatus) {
    let title = `Status changed to ${newStatus}`;
    let desc = `Order updated by Sanjay Trading operations team.`;
    
    if (newStatus === 'Confirmed') {
      title = 'Order Approved & Stock Locked';
      desc = `Confirmed for delivery on ${updates.assignedDeliveryDate || current.preferredDeliveryDate} (${updates.assignedDeliverySlot || current.preferredDeliverySlot})`;
    } else if (newStatus === 'Packed') {
      title = 'Packed at Gudhiyari Godown';
      desc = `Packed and verified with invoice ${current.invoiceNumber}`;
    } else if (newStatus === 'Out for Delivery') {
      title = 'Dispatched in Delivery Van';
      desc = `${updates.deliveryVehicle || current.deliveryVehicle || 'Sanjay Trading Van'} en route with driver ${updates.deliveryDriverName || current.deliveryDriverName || 'Prakash Sahu'}`;
    } else if (newStatus === 'Delivered') {
      title = 'Delivered & Invoice Settled';
      desc = 'Delivered to retailer premises. Payment confirmed.';
    } else if (newStatus === 'Cancelled') {
      title = 'Order Cancelled';
      desc = updates.adminNotes || 'Order cancelled by Sanjay Trading Admin.';
    }

    history.push({
      status: newStatus,
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      title,
      description: desc
    });

    // Notify shop
    db.notifications.unshift({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      recipientRole: 'shop',
      shopId: current.shopId,
      title: `Order #${current.id}: ${newStatus}`,
      message: desc,
      timestamp: 'Just now',
      orderId: current.id,
      type: newStatus === 'Confirmed' ? 'order_confirmed' : newStatus === 'Out for Delivery' ? 'dispatched' : 'delivered',
      read: false
    });
  }

  const updated: Order = {
    ...current,
    ...updates,
    statusHistory: history,
    updatedAt: new Date().toISOString()
  };

  db.orders[index] = updated;
  writeDb(db);
  return updated;
}

export function deleteOrder(id: string): boolean {
  const db = readDb();
  const prevLen = db.orders.length;
  db.orders = db.orders.filter(o => o.id !== id);
  if (db.orders.length !== prevLen) {
    writeDb(db);
    return true;
  }
  return false;
}

// --- NOTIFICATIONS ---
export function getNotifications(role?: string, shopId?: string): NotificationItem[] {
  const db = readDb();
  let list = db.notifications;
  if (role === 'admin') {
    list = list.filter(n => n.recipientRole === 'admin' || n.recipientRole === 'all');
  } else if (role === 'shop') {
    list = list.filter(n => (n.recipientRole === 'shop' && (!n.shopId || n.shopId === shopId)) || n.recipientRole === 'all');
  }
  return list;
}

export function markNotificationAsRead(id: string): boolean {
  const db = readDb();
  const item = db.notifications.find(n => n.id === id);
  if (item) {
    item.read = true;
    writeDb(db);
    return true;
  }
  return false;
}

export function addNotification(notif: Omit<NotificationItem, 'id' | 'read'>): NotificationItem {
  const db = readDb();
  const newNotif: NotificationItem = {
    ...notif,
    id: `notif-${Date.now()}`,
    read: false
  };
  db.notifications.unshift(newNotif);
  writeDb(db);
  return newNotif;
}
