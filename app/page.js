import Stage from '@/components/Stage';
import Sections from '@/components/Sections';
import {
  CrayonUnderline,
  DoodleStar,
  DoodleCloud,
  DoodleSquiggle,
  DoodleRainbow,
} from '@/components/CrayonDefs';

export default function Home() {
  return (
    <>
      <nav className="nav">
        <a className="nav-logo" href="#top">
          <span aria-hidden="true" style={{ fontSize: 26 }}>📖</span>
          cerita.sekartu
        </a>
        <div className="nav-links">
          <a href="#produk">Produk</a>
          <a href="#cara">Cara Kerjanya</a>
          <a href="#mulai">Sapa Kami</a>
          <a className="btn mint" href="/buat" style={{ fontSize: 15, padding: '9px 20px' }}>
            Buat Bukunya
          </a>
        </div>
      </nav>

      <header className="hero wax" id="top">
        {/* doodles float behind the copy and around the diorama */}
        <div className="doodle float" style={{ top: '15%', left: '6%' }}>
          <DoodleCloud color="var(--sky)" size={110} />
        </div>
        <div className="doodle float d2" style={{ top: '22%', right: '7%' }}>
          <DoodleRainbow size={120} />
        </div>
        <div className="doodle float d3" style={{ top: '52%', left: '4%' }}>
          <DoodleStar color="var(--butter-deep)" size={46} />
        </div>
        <div className="doodle float d2" style={{ bottom: '16%', right: '5%' }}>
          <DoodleSquiggle color="var(--mint-deep)" size={130} />
        </div>
        <div className="doodle float" style={{ top: '11%', right: '26%' }}>
          <DoodleStar color="var(--blush-deep)" size={30} />
        </div>

        <div className="hero-copy">
          <span className="eyebrow">✏️ dibuat khusus untuk si kecil</span>
          <h1>
            Buku cerita dengan{' '}
            <span className="mark">
              si kecil
              <CrayonUnderline />
            </span>{' '}
            sebagai tokoh utama
          </h1>
          <p className="hero-sub">
            Cukup tulis nama, usia, dan hal yang paling ia sukai. Buku cerita yang dibuat oleh tim
            kami akan menjadi sebuah petualangan menarik untuk buah hati Ayah Ibu.
          </p>
          <div className="hero-cta">
            <a className="btn" href="/buat">
              Buat bukunya <span aria-hidden="true">→</span>
            </a>
            <a className="btn ghost" href="#produk">
              Lihat produk kami
            </a>
          </div>
        </div>

        <Stage />
      </header>

      <main>
        <Sections />
      </main>
    </>
  );
}
