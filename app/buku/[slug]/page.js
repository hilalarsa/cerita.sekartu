import Link from 'next/link';
import { notFound } from 'next/navigation';
import Avatar from '@/components/Avatar';
import { books } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

async function getBook(slug) {
  try {
    const col = await books();
    return await col.findOne({ slug }, { projection: { _id: 0 } });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book) return { title: 'Buku tidak ditemukan | cerita.sekartu' };

  const name = book.child?.name?.trim();
  // what a relative reads in the WhatsApp preview before tapping through
  const description =
    book.dedication || `Buku cerita untuk ${name || 'si kecil'}, dibuat di cerita.sekartu.`;

  // the model usually works the name into the title already, so only add it
  // when it is actually missing
  const named =
    name && !book.title.toLowerCase().includes(name.toLowerCase())
      ? `${book.title}, buku untuk ${name}`
      : book.title;

  return {
    title: `${book.title} | cerita.sekartu`,
    description,
    openGraph: {
      title: named,
      description,
      url: `/buku/${slug}`,
      siteName: 'cerita.sekartu',
      locale: 'id_ID',
      type: 'article',
    },
    twitter: { card: 'summary_large_image', title: book.title, description },
  };
}

export default async function BookPage({ params }) {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book) notFound();

  const spreads = ['var(--blush)', 'var(--butter)', 'var(--mint)', 'var(--sky)', 'var(--lilac)', 'var(--peach)'];

  return (
    <>
      <nav className="nav">
        <Link className="nav-logo" href="/">
          <span aria-hidden="true" style={{ fontSize: 26 }}>📖</span>
          cerita.sekartu
        </Link>
        <div className="nav-links">
          <Link className="btn mint" href="/buat" style={{ fontSize: 15, padding: '9px 20px' }}>
            Buat buku lain
          </Link>
        </div>
      </nav>

      {/* cover */}
      <header className="section wax book-cover" style={{ '--w1': 'var(--butter)', '--w2': 'var(--blush)', '--w3': 'var(--sky)', '--w4': 'var(--mint)' }}>
        <div className="wrap book-cover-in">
          <div className="card book-cover-art">
            <Avatar child={book.child} size={200} />
          </div>
          <div>
            <span className="eyebrow">📖 buku untuk {book.child.name}</span>
            <h1 style={{ fontSize: 'clamp(30px, 4.6vw, 56px)', marginTop: 14, maxWidth: '16ch' }}>
              {book.title}
            </h1>
            <p className="hand book-dedication">{book.dedication}</p>
            <p className="section-lead" style={{ fontSize: 15 }}>
              {book.pages.length} halaman · dari cerita “{book.presetTitle}”
            </p>
          </div>
        </div>
      </header>

      {/* pages */}
      <main className="section" style={{ paddingTop: 0 }}>
        <div className="wrap pages">
          {book.pages.map((p, i) => (
            <article className="card page" key={i} style={{ background: spreads[i % spreads.length] }}>
              <span className="page-no hand">{i + 1}</span>
              <p className="page-text">{p.text}</p>
              {p.scene && <p className="page-scene">🎨 {p.scene}</p>}
            </article>
          ))}

          <article className="card page page-end">
            <p className="page-text">{book.closing}</p>
            <p className="hand" style={{ fontSize: 22, marginTop: 14, color: 'var(--ink-soft)' }}>Tamat 🌙</p>
          </article>
        </div>

        <div className="wrap" style={{ marginTop: 44 }}>
          <div className="card alt cta-card" style={{ background: 'var(--butter)' }}>
            <h2 style={{ maxWidth: '18ch', margin: '0 auto' }}>Suka dengan ceritanya?</h2>
            <p className="section-lead" style={{ margin: '14px auto 0', color: 'var(--ink)', textAlign: 'center' }}>
              Bisa dicetak jadi hardcover 32 halaman dan dikirim ke rumah dalam tujuh hari.
            </p>
            <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a className="btn ghost" href="#">Cetak bukunya <span aria-hidden="true">→</span></a>
              <Link className="btn ghost" href="/buat">Buat versi lain</Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="footer">
        <span>© {new Date().getFullYear()} cerita.sekartu. Dibuat dengan sayang di Bandung.</span>
        <span className="hand" style={{ fontSize: 18 }}>simpan tautan ini untuk membaca lagi</span>
      </footer>
    </>
  );
}
