import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/store';

export const metadata: Metadata = {
  title: "Sanjay Trading Pvt. Ltd. | Haldiram's B2B Wholesale Ordering Raipur",
  description: "B2B Wholesale food ordering portal for retail shop owners in Raipur, Chhattisgarh. Browse full Haldiram catalog, bulk orders, delivery scheduling and invoices.",
  keywords: "Haldiram wholesale, Raipur FMCG distributor, Sanjay Trading, B2B food wholesale Raipur, Haldirams super stockist",
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-100 text-stone-900 antialiased">
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
