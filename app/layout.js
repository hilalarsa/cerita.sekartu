import { Fredoka, Nunito, Gaegu } from 'next/font/google';
import CrayonDefs from '@/components/CrayonDefs';
import './globals.css';

const display = Fredoka({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
});
const body = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-body',
});
const hand = Gaegu({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-hand',
});

const title = 'cerita.sekartu | buku cerita dengan si kecil sebagai tokoh utama';
const description =
  'Buku cerita custom, buku cerita pilihan, flash card, language card, story card, dan puzzle card untuk si kecil. Cukup tulis namanya, tidak perlu foto. Bisa di preview dulu sebelum cetak.';

/**
 * Open Graph needs absolute URLs, so the card in app/opengraph-image.js only
 * gets emitted once Next knows the origin. Set NEXT_PUBLIC_SITE_URL in
 * production: without it the tags point at localhost and every share is blank.
 */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: {
    title,
    description,
    url: '/',
    siteName: 'cerita.sekartu',
    locale: 'id_ID',
    type: 'website',
  },
  // twitter:image is filled in from app/opengraph-image.js automatically, so
  // only the card type has to be declared
  twitter: { card: 'summary_large_image', title, description },
};

export const viewport = { themeColor: '#FFFBF2' };

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable} ${hand.variable}`}>
      <body>
        <CrayonDefs />
        {children}
      </body>
    </html>
  );
}
