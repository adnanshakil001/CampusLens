import type { Metadata } from 'next';
import { Inter, Newsreader, JetBrains_Mono } from 'next/font/google';
import { Toaster } from 'sonner';
import { AppProviders } from '@/components/providers/AppProviders';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const newsreader = Newsreader({
  variable: '--font-newsreader',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: {
    default: 'CampusLens · Indian College Discovery & Cutoff Engine',
    template: '%s · CampusLens',
  },
  description: 'Compare verified NIRF rankings, tuition fees, placement packages, and entrance exam cutoffs across Indian colleges.',
  keywords: ['Indian colleges', 'NIRF ranking', 'JEE cutoff predictor', 'college comparison', 'CampusLens'],
  openGraph: {
    title: 'CampusLens · Indian College Discovery & Cutoff Engine',
    description: 'Compare verified NIRF rankings, tuition fees, placement packages, and entrance exam cutoffs across Indian colleges.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'CampusLens',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CampusLens · Indian College Discovery & Cutoff Engine',
    description: 'Compare verified NIRF rankings, tuition fees, placement packages, and entrance exam cutoffs across Indian colleges.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <AppProviders>
          <Header />
          <main className="flex-grow flex flex-col w-full">
            {children}
          </main>
          <Footer />
          <Toaster
            position="bottom-right"
            richColors
            toastOptions={{
              style: {
                fontFamily: 'var(--font-inter), sans-serif',
                borderRadius: '12px',
                border: '1px solid var(--border-subtle)',
              },
            }}
          />
        </AppProviders>
      </body>
    </html>
  );
}
