# Sanjay Trading Pvt. Ltd. — B2B Haldiram's Wholesale Ordering Platform

**Live Website:** [https://sanjay-trading-b2b.vercel.app/](https://sanjay-trading-b2b.vercel.app/)

A comprehensive, production-grade B2B wholesale ordering and distribution web application built for **Sanjay Trading Pvt. Ltd.**, a Raipur-based super-stockist and wholesale distributor of **Haldiram's** packaged food products.

The platform connects retail shop owners (Kirana stores, daily needs, supermarkets, and sweet shops across Raipur) with the central wholesaler, facilitating full catalog browsing, carton & case-pack ordering, dynamic delivery scheduling, instant UPI / COD payments, and downloadable GST Tax Invoices — while empowering the admin operations team with live dispatch control, manual overrides, price updating, and financial analytics.

---

## 🚀 Key Features

### 🏪 1. Shop Owner (Retailer) Portal
- **Streamlined 3-Step Ordering**: `Browse Catalog` ➔ `Wholesale Cart & Margins` ➔ `Confirm Delivery & Payment`.
- **Carton & Unit Ordering**: Order in master cartons/cases (e.g. 24 pcs/ctn) with instant wholesale price vs MRP margin calculations.
- **Raipur Route Delivery Selection**: Preferred delivery dates and time slots (Morning, Afternoon, Evening) with special instructions for van drivers.
- **Live Order Status Stepper**: Real-time visual tracking through `Placed` ➔ `Confirmed by Godown` ➔ `Packed & Sealed` ➔ `Out for Delivery` ➔ `Delivered & Settled`.
- **Assigned Logistics Transparency**: Instantly view assigned delivery vehicle (e.g., *Raipur Van #1 CG-04-E-4421*), assigned delivery slot, driver name (*Prakash Sahu*), and driver mobile number.
- **1-Click Reorder**: Re-populate the wholesale cart with all items from any previous order in a single click.
- **GST Tax Invoices**: View, print, and save official Indian GST B2B Tax Invoices with HSN codes, CGST/SGST tax split, and bank RTGS details.
- **WhatsApp Dispatch Simulator**: Live preview of automated WhatsApp dispatch alerts formatted with order details, driver contacts, and direct "Open in WhatsApp" deep link.

---

### ⚙️ 2. Admin Operations Command Center (Sanjay Trading Raipur)
- **Live Order Hub**: Incoming orders in real time, filterable by Shop Name, Shop ID, Date, and Status.
- **Approval & Van Dispatching**: Assign delivery date, time slot, driver, and delivery route vans (*Route 1: Pandri/Mowa*, *Route 2: Gudhiyari/Tatibandh*, *Route 3: Telibandha/VIP Road*, etc.).
- **Manual Overrides**: Adjust carton quantities when warehouse stock is short, with automatic subtotal, tax, and invoice recalculation.
- **Haldiram Product Catalog Manager**: Add newly launched Haldiram SKUs, adjust wholesale prices and MRPs without code changes, update godown carton stocks, and toggle in/out of stock.
- **Retailer Directory & Ledger**: Master directory of registered Raipur shops, tracking lifetime orders, cumulative revenue, and outstanding COD credit ledger.
- **Wholesale Analytics & Reports**:
  - Total wholesale turnover and pending COD receivables.
  - Top-moving Haldiram products by volume and revenue.
  - Low-stock restock warnings (< 55 cartons remaining).
  - Export full retailer ledger and sales data to CSV.

---

### 📦 3. Haldiram Packaged Food Catalog
Covers 24+ core Haldiram SKUs across 6 categories:
1. **Namkeen**: Aloo Bhujia, Nagpur Sev, Khatta Meetha, Moong Dal, Navrattan, Panchrattan, Bhelpuri Kit, Masala Boondi.
2. **Sweets & Tins**: Gulab Jamun 1kg Tin, Rasgulla 1kg Tin, Soan Papdi Classic 500g, Rajbhog 1kg Tin, Kaju Katli Gift Box, Cham Cham 1kg Tin.
3. **Snacks & Chips**: Taka Tak Masala, Halke Fulke Salted Chips, Cream & Onion Chips, Kerala Banana Chips.
4. **Biscuits & Cookies**: Kaju Pista Cookies, Premium Atta Cookies, Elaichi Toast / Rusk, Jeera Crunch.
5. **Ready-to-Eat**: Minute Khana Dal Makhani, Rajma Chawal Meal Tray, Paneer Makhani.
6. **Beverages & Syrups**: Gulab / Rose Sharbat Syrup, Badam Thandai Kesaria 750ml.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS v4, Lucide React icons.
- **Backend**: Next.js API Routes (`/api/products`, `/api/orders`, `/api/shops`, `/api/analytics`, `/api/notifications`, `/api/reset`).
- **Data Persistence**: File-backed JSON database store with automatic initial seeding at `data/store.json`.
- **Real-time Sync**: Client polling state synchronized with server database.
- **Print Optimization**: Dedicated `@media print` CSS for standard A4 GST Tax Invoice printing.

---

## 🚦 Quick Start & Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Visit the live deployed website at [https://sanjay-trading-b2b.vercel.app/](https://sanjay-trading-b2b.vercel.app/).

### 3. Build for Production
```bash
npm run build
npm run start
```

## 🌐 Deploy a Public URL

This app uses server API routes and a file-backed database, so deploy it as a Node web service rather than a static export. The included `render.yaml` creates a Render web service with a persistent disk mounted for `data/store.json`.

1. Push this repository to GitHub.
2. In Render, choose **New > Blueprint** and select the repository.
3. Deploy the generated `sanjay-trading-b2b` service.
4. Open the HTTPS URL Render gives you on any phone.

The persistent disk is required or new orders and retailer registrations can be lost when the service restarts. A managed database should replace the JSON store before high-volume production use.

## 📱 Android APK

The app includes a Capacitor Android wrapper. Build a debug APK against the deployed HTTPS URL:

```bash
export CAPACITOR_SERVER_URL=https://your-render-service.onrender.com
npm run cap:add:android
npm run cap:build:android
```

The debug APK is created at `android/app/build/outputs/apk/debug/app-debug.apk`. Install it on an Android phone with Android Studio, `adb install`, or share the APK file directly.

For a release APK, configure an Android signing key in Android Studio and run:

```bash
export CAPACITOR_SERVER_URL=https://your-render-service.onrender.com
npm run cap:build:release
```

For local emulator testing, leave `CAPACITOR_SERVER_URL` unset and run `npm run dev`; the wrapper uses `http://10.0.2.2:3000`.

The website is also installable from a supported mobile browser using the browser's **Add to Home Screen** action.

### Automatic invoice WhatsApp messages

After each successful order, the server sends an invoice summary by WhatsApp to the owner number `9343970746` and the ordering shop's saved phone number. Configure these Vercel/hosting environment variables:

```bash
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
INVOICE_OWNER_PHONE=9343970746
```

The Twilio WhatsApp sender must be approved or enrolled in the required WhatsApp sandbox/business account. Orders continue to be saved if messaging is not configured; the API reports the notification status in `invoiceNotifications`.

---

## 👥 Demo Personas & Testing

Use the top **Raipur Wholesale Demo Bar** to switch between accounts with 1-click:
- 🏪 **Gupta Kirana Stores** (`ST-SHP-1001`) — Retailer in Pandri Wholesale Market.
- 🏪 **Shree Ram Supermarket** (`ST-SHP-1002`) — Retailer in Telibandha / Ring Road 1.
- ⚙️ **Sanjay Trading Admin** — Gudhiyari Central Warehouse Operations.
- 🔄 **Reset Data** — Instantly restores sample orders and stock back to default seed data.

---

## 🏢 Business Identity
**Sanjay Trading Pvt. Ltd.**  
Authorized Super Stockist & Wholesale Distributor — Haldiram's Packaged Foods  
Godown 4B, Transport Nagar, Gudhiyari Wholesale Market, Raipur, Chhattisgarh - 492009  
**GSTIN:** 22AABCS8899Q1ZX | **State Code:** 22 (Chhattisgarh)  
**Helpline:** 0771-4028899 / +91 98261 00000
