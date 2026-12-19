import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { WeddingProvider } from '@/context/WeddingContext';
import { AppShell } from '@/components/AppShell';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
});

export const metadata: Metadata = {
  title: 'Wedding Preparation Tracker | Pelacak Persiapan Pernikahan',
  description:
    'Aplikasi pelacak dan pencatatan persiapan pernikahan untuk calon pengantin: timeline, anggaran, vendor, tamu RSVP, dan dokumen KUA.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="antialiased">
        <WeddingProvider>
          <AppShell>{children}</AppShell>
        </WeddingProvider>
      </body>
    </html>
  );
}
