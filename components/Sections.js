import { CrayonRing, DoodleSquiggle, DoodleStar } from './CrayonDefs';

const PRODUCTS = [
  {
    emoji: '🔢',
    bg: 'var(--butter)',
    title: 'Flash Card',
    meta: '40 kartu · usia 1–4',
    body: 'Kartu bergambar untuk mengenalkan angka, huruf, bentuk, dan warna. Dicetak tebal dengan sudut membulat, jadi aman digenggam tangan kecil.',
  },
  {
    emoji: '✏️',
    bg: 'var(--blush)',
    title: 'Buku Cerita Custom',
    meta: '32 halaman · usia 2–8',
    body: 'Ayah Ibu yang tentukan tokohnya, tim kami yang lengkapi ceritanya. Tulis nama si kecil dan ide ceritanya, lalu seluruh halaman disusun khusus untuk dia.',
  },
  {
    emoji: '📚',
    bg: 'var(--lilac)',
    title: 'Buku Cerita Pilihan',
    meta: '32 halaman · usia 2–8',
    body: 'Puluhan judul yang sudah siap pakai, tinggal ganti nama tokoh utamanya. Cocok kalau Ayah Ibu ingin langsung cetak tanpa repot menyusun cerita.',
  },
  {
    emoji: '🔤',
    bg: 'var(--mint)',
    title: 'Language Card',
    meta: '60 kartu · usia 3–7',
    body: 'Satu benda, tiga bahasa. Indonesia, Inggris, dan satu bahasa daerah pilihan Ayah Ibu, lengkap dengan gambar dan cara bacanya.',
  },
  {
    emoji: '🎲',
    bg: 'var(--sky)',
    title: 'Story Card',
    meta: '48 kartu · usia 4–9',
    body: 'Satu set kartu bergambar yang bisa diacak jadi cerita baru setiap malam. Seru dimainkan bergantian sambil melatih si kecil merangkai kalimatnya sendiri.',
  },
  {
    emoji: '🧩',
    bg: 'var(--peach)',
    title: 'Puzzle Card',
    meta: '24 puzzle · usia 2–6',
    body: 'Kartu bergambar yang dipotong jadi kepingan. Sambil bermain, si kecil belajar mengenali bentuk dan melatih koordinasi tangannya.',
  },
];

const STEPS = [
  {
    n: 1,
    ring: 'var(--blush-deep)',
    title: 'Ceritakan tentang si kecil',
    body: 'Cukup tulis namanya, usianya, dan hal yang paling ia sukai. Tidak perlu foto dan tidak perlu buat akun, jadi data si kecil tetap aman.',
  },
  {
    n: 2,
    ring: 'var(--butter-deep)',
    title: 'Pilih cerita siap pakai atau buat sendiri',
    body: 'Ambil salah satu cerita pilihan kami, atau tuliskan ide Ayah Ibu sendiri lalu biar sistem kami yang menyusun jalan ceritanya sampai lengkap dengan gambarnya.',
  },
  {
    n: 3,
    ring: 'var(--mint-deep)',
    title: 'Lihat dulu, cetak kemudian',
    body: 'Bisa custom sebelum cetak, prosesnya cepat, bisa di preview, dan checkout kalau Ayah Ibu sudah suka dengan ceritanya.',
  },
];

export default function Sections() {
  return (
    <>
      {/* ----------------------------------------------------- produk */}
      <section className="section wax" id="produk" style={{ '--w1': 'var(--sky)', '--w2': 'var(--blush)', '--w3': 'var(--butter)', '--w4': 'var(--mint)' }}>
        <div className="wrap">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 560 }}>
              <h2>Yang bisa Ayah Ibu pilih</h2>
              <p className="section-lead">
                Enam produk dengan satu tujuan yang sama, bikin si kecil betah belajar sambil
                bermain. Semuanya bisa dipakai untuk nama apa pun dan usia berapa pun di rentangnya.
              </p>
            </div>
            <span className="hand" style={{ fontSize: 21, color: 'var(--ink-soft)', transform: 'rotate(-2deg)' }}>
              judul baru tiap musim →
            </span>
          </div>

          <div className="products">
            {PRODUCTS.map((p) => (
              <article className="card product" key={p.title}>
                <div className="product-icon" style={{ background: p.bg }} aria-hidden="true">
                  {p.emoji}
                </div>
                <h3>{p.title}</h3>
                <p className="product-meta">{p.meta}</p>
                <p>{p.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ cara kerjanya */}
      <section className="section" id="cara">
        <div className="wrap">
          <div style={{ maxWidth: 640 }}>
            <h2>
              Tiga langkah kecil,
              <br />
              sisanya biar kami yang urus.
            </h2>
            <p className="section-lead">
              Ayah Ibu yang tentukan tokohnya, tim kami yang lengkapi ceritanya.
            </p>
          </div>

          <div className="steps">
            {STEPS.map((s) => (
              <article className="card step" key={s.n}>
                <div className="step-num" style={{ borderColor: 'transparent', position: 'relative' }}>
                  <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                    <CrayonRing color={s.ring} size={58} />
                  </span>
                  <span style={{ position: 'relative' }}>{s.n}</span>
                </div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- quote */}
      <section className="section">
        <figure className="quote wrap">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
            <DoodleSquiggle color="var(--blush-deep)" size={150} />
          </div>
          <blockquote>
            “Umurnya empat tahun. Sebelas malam berturut-turut ia minta dibacakan buku yang sama, dan
            setiap kali ia membaca namanya sendiri dengan lantang.”
          </blockquote>
          <figcaption>Dita, ibu satu anak, Bandung</figcaption>
        </figure>
      </section>

      {/* ---------------------------------------------------------- cta */}
      <section className="section" id="mulai">
        <div className="wrap">
          <div
            className="card alt cta-card"
            style={{ background: 'var(--butter)', position: 'relative' }}
          >
            <div className="doodle float" style={{ top: -26, left: '8%' }}>
              <DoodleStar color="var(--blush)" size={52} />
            </div>
            <div className="doodle float d2" style={{ bottom: -22, right: '10%' }}>
              <DoodleStar color="var(--mint)" size={40} />
            </div>
            <h2 style={{ maxWidth: '18ch', margin: '0 auto' }}>
              Siap menjadikannya tokoh utama?
            </h2>
            <p className="section-lead" style={{ margin: '16px auto 0', color: 'var(--ink)', textAlign: 'center' }}>
              Bisa custom sebelum cetak, prosesnya cepat, bisa di preview, dan checkout kalau Ayah
              Ibu sudah suka dengan ceritanya.
            </p>
            <div style={{ marginTop: 26 }}>
              <a className="btn ghost" href="/buat">
                Mulai buat bukunya <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>© {new Date().getFullYear()} cerita.sekartu. Dibuat dengan sayang di Bandung.</span>
        <span className="hand" style={{ fontSize: 18 }}>kirim ke seluruh Indonesia 🇮🇩</span>
      </footer>
    </>
  );
}
