import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { WeddingProvider } from '@/context/WeddingContext';
import { AppShell } from '@/components/AppShell';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-playfair',
});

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
    <html lang="id" className={`${playfair.variable} ${plusJakarta.variable}`}>
      <body className="antialiased">
        <WeddingProvider>
          <AppShell>{children}</AppShell>
        </WeddingProvider>
      </body>
    </html>
  );
}
