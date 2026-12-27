import type { Metadata, Viewport } from 'next';
import { Inter, Newsreader, JetBrains_Mono } from 'next/font/google';
import type * as React from 'react';
import { AppProviders } from '@/components/providers/AppProviders';
import { ThemedToaster } from '@/components/providers/ThemedToaster';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SkipLink } from '@/components/layout/SkipLink';
import { getSiteUrl } from '@/lib/site';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

const newsreader = Newsreader({
  variable: '--font-newsreader',
  subsets: ['latin'],
  weight: ['500', '600'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'CampusLens · Indian College Discovery & Cutoff Engine',
    template: '%s · CampusLens',
  },
  description: 'Compare NIRF rankings, tuition fees, placement packages, and entrance exam cutoffs across Indian colleges.',
  keywords: ['Indian colleges', 'NIRF ranking', 'JEE cutoff predictor', 'college comparison', 'CampusLens'],
  openGraph: {
    title: 'CampusLens · Indian College Discovery & Cutoff Engine',
    description: 'Compare NIRF rankings, tuition fees, placement packages, and entrance exam cutoffs across Indian colleges.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'CampusLens',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CampusLens · Indian College Discovery & Cutoff Engine',
    description: 'Compare NIRF rankings, tuition fees, placement packages, and entrance exam cutoffs across Indian colleges.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F4EE' },
    { media: '(prefers-color-scheme: dark)', color: '#0A101E' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh flex flex-col bg-background text-foreground font-sans">
        <AppProviders>
          <SkipLink />
          <Header />
          <main
            id="main-content"
            tabIndex={-1}
            className="flex w-full flex-1 flex-col outline-none"
          >
            {children}
          </main>
          <Footer />
          <ThemedToaster />
        </AppProviders>
      </body>
    </html>
  );
}
