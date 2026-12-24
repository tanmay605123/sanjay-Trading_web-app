'use client';

import React from 'react';
import { useApp } from '@/lib/store';
import { X, Printer, Download, CheckCircle, Store, Phone, Mail, MapPin } from 'lucide-react';

export default function InvoiceModal() {
  const { selectedInvoiceOrder, setSelectedInvoiceOrder } = useApp();

  if (!selectedInvoiceOrder) return null;

  const order = selectedInvoiceOrder;

  const handlePrint = () => {
    window.print();
  };

  // Convert number to Indian words
  const numberToWords = (num: number): string => {
    const a = [
      '', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ',
      'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '
    ];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    const inWords = (n: number): string => {
      if (n === 0) return 'Zero';
      let str = '';
      if (Math.floor(n / 10000000) > 0) {
        str += inWords(Math.floor(n / 10000000)) + ' Crore ';
        n %= 10000000;
      }
      if (Math.floor(n / 100000) > 0) {
        str += inWords(Math.floor(n / 100000)) + ' Lakh ';
        n %= 100000;
      }
      if (Math.floor(n / 1000) > 0) {
        str += inWords(Math.floor(n / 1000)) + ' Thousand ';
        n %= 1000;
      }
      if (Math.floor(n / 100) > 0) {
        str += inWords(Math.floor(n / 100)) + ' Hundred ';
        n %= 100;
      }
      if (n > 0) {
        if (str !== '') str += 'and ';
        if (n < 20) str += a[n];
        else {
          str += b[Math.floor(n / 10)];
          if (n % 10 > 0) str += ' ' + a[n % 10];
        }
      }
      return str.trim();
    };

    return inWords(Math.round(num)) + ' Rupees Only';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div 
        className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden border border-stone-200 flex flex-col my-auto max-h-[95vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Bar (Hidden when printing) */}
        <div className="no-print p-4 bg-stone-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-red-600 text-white font-black text-xs px-2 py-0.5 rounded">
              GST B2B TAX INVOICE
            </span>
            <span className="font-mono text-xs text-stone-300">
              #{order.invoiceNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 shadow transition"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={() => setSelectedInvoiceOrder(null)}
              className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Printable Sheet */}
        <div className="printable-invoice p-6 sm:p-8 overflow-y-auto font-sans text-stone-900 bg-white leading-tight text-xs">
          
          {/* Header */}
          <div className="border-b-2 border-red-800 pb-4 mb-4">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-red-800 text-amber-300 font-black text-lg flex items-center justify-center">
                    ST
                  </div>
                  <div>
                    <h1 className="text-xl font-black tracking-tight text-stone-900">
                      SANJAY TRADING PVT. LTD.
                    </h1>
                    <p className="text-[11px] font-bold text-red-700 uppercase tracking-wide">
                      Super Stockist & Wholesale Distributor — Haldiram&apos;s Packaged Foods
                    </p>
                  </div>
                </div>
                <div className="text-[10px] text-stone-500 mt-2 space-y-0.5">
                  <p>Godown 4B, Transport Nagar, Gudhiyari Wholesale Market, Raipur (C.G.) - 492009</p>
                  <p><b>GSTIN:</b> 22AABCS8899Q1ZX | <b>State Code:</b> 22 (Chhattisgarh)</p>
                  <p><b>FSSAI Lic No:</b> 10521016000142 | <b>CIN:</b> U51909CT2018PTC009412</p>
                  <p><b>Godown Phone:</b> +91 98261 00000 / 0771-4028899 | <b>Email:</b> billing@sanjaytrading.com</p>
                </div>
              </div>

              <div className="text-right">
                <div className="inline-block bg-red-50 border border-red-200 text-red-800 font-extrabold px-3 py-1 rounded text-xs">
                  TAX INVOICE
                </div>
                <div className="mt-2 text-[11px] space-y-1">
                  <div><b>Invoice No:</b> <span className="font-mono font-bold text-stone-900">{order.invoiceNumber}</span></div>
                  <div><b>Invoice Date:</b> {new Date(order.createdAt).toLocaleDateString('en-IN')}</div>
                  <div><b>Order Ref:</b> <span className="font-mono">{order.id}</span></div>
                  <div><b>Place of Supply:</b> Raipur (22)</div>
                </div>
              </div>
            </div>
          </div>

          {/* Billed To (Shop Details) */}
          <div className="grid grid-cols-2 gap-4 p-3 bg-stone-50 rounded-xl border border-stone-200 mb-4 text-[11px]">
            <div>
              <div className="text-[10px] font-bold uppercase text-stone-500 tracking-wider mb-1">
                Billed To (Retail Customer):
              </div>
              <div className="font-black text-stone-900 text-sm">{order.shopName}</div>
              <div className="font-medium text-stone-700 mt-0.5">Proprietor: {order.ownerName}</div>
              <div className="text-stone-600 mt-0.5">{order.deliveryAddress}</div>
              <div className="text-stone-600">Raipur, Chhattisgarh</div>
              <div className="mt-1 font-mono"><b>Shop ID:</b> {order.shopId}</div>
              <div className="font-mono"><b>Phone:</b> {order.phone}</div>
              {order.gstNumber && <div className="font-mono font-bold text-red-800"><b>Buyer GSTIN:</b> {order.gstNumber}</div>}
            </div>

            <div className="border-l border-stone-200 pl-4">
              <div className="text-[10px] font-bold uppercase text-stone-500 tracking-wider mb-1">
                Dispatch & Delivery Details:
              </div>
              <div><b>Delivery Van:</b> {order.deliveryVehicle || 'Raipur Route Van #1'}</div>
              <div><b>Assigned Driver:</b> {order.deliveryDriverName || 'Prakash Sahu'} ({order.deliveryDriverPhone || '9826109988'})</div>
              <div><b>Delivery Slot:</b> {order.assignedDeliverySlot || order.preferredDeliverySlot}</div>
              <div><b>Delivery Date:</b> {order.assignedDeliveryDate || order.preferredDeliveryDate}</div>
              <div className="mt-2 pt-2 border-t border-stone-200">
                <b>Payment Status:</b>{' '}
                <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                  order.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {order.paymentStatus === 'Paid' ? 'PAID ONLINE' : 'CASH ON DELIVERY (COD)'}
                </span>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="border border-stone-200 rounded-lg overflow-hidden mb-4">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="bg-stone-100 border-b border-stone-200 text-stone-700 font-bold text-[10px] uppercase">
                  <th className="py-2 px-2.5 text-center w-8">#</th>
                  <th className="py-2 px-2.5">Item Description</th>
                  <th className="py-2 px-2 text-center">HSN</th>
                  <th className="py-2 px-2 text-center">Cartons</th>
                  <th className="py-2 px-2 text-center">Units</th>
                  <th className="py-2 px-2 text-right">MRP</th>
                  <th className="py-2 px-2 text-right">Wholesale Rate</th>
                  <th className="py-2 px-2 text-center">GST %</th>
                  <th className="py-2 px-2.5 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {order.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/50">
                    <td className="py-2 px-2.5 text-center text-stone-500">{idx + 1}</td>
                    <td className="py-2 px-2.5 font-medium text-stone-900">
                      <div>{item.productName}</div>
                      <div className="text-[9px] text-stone-400 font-normal">Pack: {item.packSize} • {item.casePack} pcs/ctn</div>
                    </td>
                    <td className="py-2 px-2 text-center font-mono text-[10px] text-stone-600">2106</td>
                    <td className="py-2 px-2 text-center font-bold">{item.cartons}</td>
                    <td className="py-2 px-2 text-center text-stone-600">{item.totalUnits}</td>
                    <td className="py-2 px-2 text-right text-stone-400 line-through">₹{item.mrp}</td>
                    <td className="py-2 px-2 text-right font-semibold">₹{item.unitWholesalePrice.toFixed(2)}</td>
                    <td className="py-2 px-2 text-center text-stone-600">{item.gstRate}%</td>
                    <td className="py-2 px-2.5 text-right font-bold text-stone-900">
                      ₹{item.itemTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tax Breakdown & Totals */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-[10px] space-y-1.5 text-stone-600">
              <div className="font-bold text-stone-800 text-[11px] uppercase">GST Tax Summary (Raipur Intra-State 22)</div>
              <div className="flex justify-between">
                <span>Taxable Value (Goods Excl. Tax):</span>
                <span className="font-mono">₹{order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>CGST (Central Goods & Services Tax):</span>
                <span className="font-mono">₹{order.cgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST (Chhattisgarh State Tax):</span>
                <span className="font-mono">₹{order.sgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold border-t border-stone-200 pt-1 text-stone-800">
                <span>Total GST Component:</span>
                <span className="font-mono">₹{order.gstTotal.toFixed(2)}</span>
              </div>
              <div className="text-emerald-700 font-bold pt-1">
                ⭐ Total Retailer Wholesale Profit Margin: ₹{order.retailerSavings.toLocaleString('en-IN')}
              </div>
            </div>

            <div className="p-3 bg-red-50/50 rounded-xl border border-red-200 flex flex-col justify-between text-[11px]">
              <div className="space-y-1">
                <div className="flex justify-between text-stone-600">
                  <span>Gross Value:</span>
                  <span className="font-mono">₹{order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Taxes (CGST + SGST):</span>
                  <span className="font-mono">₹{order.gstTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Delivery Charges (Raipur Route):</span>
                  <span className="text-emerald-700 font-bold uppercase">FREE</span>
                </div>
              </div>

              <div className="border-t-2 border-red-800 pt-2 mt-2 flex justify-between items-baseline">
                <span className="font-black text-sm text-red-950 uppercase">Grand Total (Net):</span>
                <span className="font-black text-lg text-red-700 font-mono">
                  ₹{order.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* Amount In Words */}
          <div className="p-2.5 bg-stone-100 rounded-lg text-[10px] mb-4 text-stone-700">
            <b>Amount in Words:</b> {numberToWords(order.grandTotal)}
          </div>

          {/* Bank Account Details & Signatures */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-stone-300 text-[10px] text-stone-600">
            <div>
              <div className="font-bold text-stone-800 mb-0.5">Bank Details for RTGS / NEFT:</div>
              <div><b>Bank Name:</b> State Bank of India, Raipur Main Branch</div>
              <div><b>A/C Name:</b> Sanjay Trading Pvt. Ltd.</div>
              <div><b>A/C No:</b> 38472910294 (Current Account)</div>
              <div><b>IFSC Code:</b> SBIN0000461</div>
              <div className="mt-1 text-stone-500 italic">
                Terms: Goods once sold will not be returned unless damaged during transit.
              </div>
            </div>

            <div className="text-right flex flex-col justify-between items-end">
              <div>
                <div className="font-bold text-stone-900">For SANJAY TRADING PVT. LTD.</div>
                <div className="text-[9px] text-stone-400">Raipur Wholesale Operations</div>
              </div>
              <div className="mt-8 pt-1 border-t border-stone-400 w-44 text-center">
                <div className="font-semibold text-stone-800 text-[10px]">Authorized Signatory</div>
                <div className="text-[9px] text-stone-400">Computer Generated Document</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
