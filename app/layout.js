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

export const metadata = {
  title: 'cerita.sekartu | buku cerita dengan si kecil sebagai tokoh utama',
  description:
    'Buku cerita custom, buku cerita pilihan, flash card, language card, story card, dan puzzle card untuk si kecil. Cukup tulis namanya, tidak perlu foto. Bisa di preview dulu sebelum cetak.',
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
