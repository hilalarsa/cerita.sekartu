import Link from 'next/link';
import Wizard from './Wizard';

export const metadata = {
  title: 'Buat bukunya | cerita.sekartu',
  description: 'Tulis nama si kecil, pilih penampilannya, lalu pilih cerita. Bukunya bisa dibaca dulu sebelum cetak.',
};

export default function BuatPage() {
  return (
    <>
      <nav className="nav">
        <Link className="nav-logo" href="/">
          <span aria-hidden="true" style={{ fontSize: 26 }}>📖</span>
          cerita.sekartu
        </Link>
        <div className="nav-links">
          <Link href="/#produk">Produk</Link>
          <Link href="/#cara">Cara Kerjanya</Link>
        </div>
      </nav>

      <header className="section wax" style={{ paddingTop: 'calc(var(--nav-h) + 46px)', paddingBottom: 24, '--w1': 'var(--blush)', '--w2': 'var(--butter)', '--w3': 'var(--mint)', '--w4': 'var(--lilac)' }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <span className="eyebrow">✏️ dua langkah saja</span>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 48px)', margin: '14px auto 0', maxWidth: '20ch' }}>
            Ayo buat bukunya
          </h1>
          <p className="section-lead" style={{ margin: '12px auto 0', textAlign: 'center' }}>
            Tidak perlu foto dan tidak perlu buat akun. Semua yang kami minta hanya untuk menggambar tokohnya.
          </p>
        </div>
      </header>

      <main className="section" style={{ paddingTop: 8 }}>
        <Wizard />
      </main>
    </>
  );
}
