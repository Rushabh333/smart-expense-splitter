import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'SplitWise Pro | Smart Expense Splitter',
  description:
    'Effortlessly split expenses with friends, roommates, and teams. AI-powered categorization, real-time balance tracking, and smart debt simplification.',
  keywords: 'expense splitter, split bills, group expenses, debt tracker, AI expense manager',
  openGraph: {
    title: 'SplitWise Pro | Smart Expense Splitter',
    description: 'Effortlessly split expenses with friends, roommates, and teams.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a2e',
              color: '#f1f5f9',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '12px',
              fontSize: '14px',
            },
          }}
        />
        <Navbar />
        <main style={{ paddingTop: '80px', minHeight: '100vh' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
