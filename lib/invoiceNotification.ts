import { Order } from './types';

const OWNER_PHONE = process.env.INVOICE_OWNER_PHONE || '9343970746';

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits.startsWith('00') ? digits.slice(2) : digits;
}

function buildInvoiceMessage(order: Order): string {
  const items = order.items
    .map((item) => `${item.productName} - ${item.totalUnits} pcs - INR ${item.itemTotal.toFixed(2)}`)
    .join('\n');

  return [
    'SANJAY TRADING PVT. LTD.',
    'GST B2B TAX INVOICE',
    `Invoice: ${order.invoiceNumber}`,
    `Order: ${order.id}`,
    `Customer: ${order.shopName} (${order.ownerName})`,
    `Customer phone: ${order.phone}`,
    '',
    items,
    '',
    `Subtotal: INR ${order.subtotal.toFixed(2)}`,
    `GST: INR ${order.gstTotal.toFixed(2)}`,
    `Grand total: INR ${order.grandTotal.toFixed(2)}`,
    `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
    `Delivery: ${order.preferredDeliveryDate}, ${order.preferredDeliverySlot}`,
    '',
    'This invoice was generated automatically after order placement.'
  ].join('\n');
}

async function sendWhatsApp(to: string, body: string): Promise<void> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;

  if (!accountSid || !authToken || !from) {
    throw new Error('Twilio WhatsApp environment variables are not configured');
  }

  const form = new URLSearchParams({
    From: from.startsWith('whatsapp:') ? from : `whatsapp:${from}`,
    To: `whatsapp:+${normalizePhone(to)}`,
    Body: body
  });

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: form
    }
  );

  if (!response.ok) {
    throw new Error(`Twilio WhatsApp request failed with status ${response.status}`);
  }
}

export async function sendInvoiceNotifications(order: Order): Promise<{
  configured: boolean;
  recipients: string[];
  sent: string[];
}> {
  const recipients = Array.from(new Set([OWNER_PHONE, order.phone].filter(Boolean)));
  const configured = Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_WHATSAPP_FROM
  );

  if (!configured) {
    console.warn('Invoice notification skipped: Twilio WhatsApp is not configured');
    return { configured: false, recipients, sent: [] };
  }

  const body = buildInvoiceMessage(order);
  const results = await Promise.allSettled(recipients.map((phone) => sendWhatsApp(phone, body)));
  const sent = recipients.filter((_, index) => results[index].status === 'fulfilled');

  results.forEach((result) => {
    if (result.status === 'rejected') console.error('Invoice notification failed:', result.reason);
  });

  return { configured: true, recipients, sent };
}
