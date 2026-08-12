/**
 * Story bank + customisation options.
 *
 * Every preset follows the same picture-book shape: ordinary world, a small
 * call, a journey, a wobble, a helper, then a twist that reframes what the
 * child was worried about. The twist is always kind: the scary thing turns out
 * to be shy, lost, or already-inside-them. Nothing here can end badly.
 *
 * `arc` is what the model expands into pages. Keeping it to six beats leaves
 * room for the model to write while guaranteeing the story lands its ending.
 */
export const STORIES = [
  {
    id: 'bulan-kertas',
    title: 'Bulan dari Kertas',
    emoji: '🌙',
    color: 'var(--lilac)',
    ageBand: '2-5',
    theme: 'Pengantar tidur',
    blurb: 'Malam yang sulit tidur, sebuah bulan buatan sendiri, dan bulan sungguhan yang datang berkunjung.',
    arc: [
      'Malam sudah larut tapi tokoh kita belum juga bisa tidur.',
      'Dari jendela ia melihat bulan sendirian di langit dan mengira bulan kesepian.',
      'Ia membuat bulan kecil dari kertas supaya bulan punya teman.',
      'Bulan kertasnya jatuh dan sobek. Ia sedih dan merasa gagal.',
      'Bulan sungguhan turun perlahan sampai ke jendelanya.',
      'Bulan berterima kasih dan mengantar tokoh kita tidur.',
    ],
    twist: 'Bulan bercerita bahwa ia tidak pernah kesepian, karena setiap malam ia menemani tokoh kita tidur.',
    lesson: 'Ada yang menjagamu meski kamu tidak melihatnya.',
  },
  {
    id: 'roket-kardus',
    title: 'Roket dari Kardus',
    emoji: '🚀',
    color: 'var(--sky)',
    ageBand: '4-7',
    theme: 'Rasa ingin tahu',
    blurb: 'Sebuah kardus bekas, satu bintang yang paling terang, dan perjalanan pulang yang tak terduga.',
    arc: [
      'Tokoh kita menemukan kardus besar dan mengubahnya jadi roket.',
      'Ia ingin sampai ke satu bintang yang paling terang di langit.',
      'Roketnya melewati awan, hujan, dan sekumpulan burung yang ikut mengantar.',
      'Di tengah jalan ia mulai rindu rumah dan hampir berbalik.',
      'Burung-burung menunjukkan jalan menuju bintang itu.',
      'Ia mendarat dan menemukan apa bintang itu sebenarnya.',
    ],
    twist: 'Bintang paling terang itu ternyata lampu kamarnya sendiri, yang selalu dinyalakan menunggunya pulang.',
    lesson: 'Tempat paling hangat di semesta biasanya rumah sendiri.',
  },
  {
    id: 'mandi-berani',
    title: 'Mandi Paling Berani',
    emoji: '🛁',
    color: 'var(--mint)',
    ageBand: '1-4',
    theme: 'Rutinitas',
    blurb: 'Bak mandi yang berubah jadi lautan, dan satu makhluk yang ternyata lebih takut.',
    arc: [
      'Waktunya mandi, tapi tokoh kita tidak mau masuk ke air.',
      'Begitu satu jari menyentuh air, bak mandi berubah jadi laut biru.',
      'Ia berenang di antara busa yang berubah jadi ombak kecil.',
      'Ada bayangan besar bergerak di bawah air dan ia ketakutan.',
      'Bayangan itu mendekat sedikit demi sedikit.',
      'Mereka berteman dan mandi bersama sampai airnya dingin.',
    ],
    twist: 'Bayangan besar itu ternyata seekor bebek kecil yang juga takut air, dan ia butuh ditemani.',
    lesson: 'Yang kita takuti kadang sedang takut juga.',
  },
  {
    id: 'makan-pelangi',
    title: 'Siapa Makan Pelangi?',
    emoji: '🌈',
    color: 'var(--butter)',
    ageBand: '2-5',
    theme: 'Makan',
    blurb: 'Semua warna hilang dari meja makan, dan hanya satu orang yang tahu ke mana perginya.',
    arc: [
      'Pagi itu semua makanan di meja kehilangan warnanya.',
      'Tokoh kita berkeliling rumah mencari warna yang hilang.',
      'Ia bertanya pada wortel, bayam, dan tomat, tapi tidak ada yang tahu.',
      'Warna di seluruh rumah ikut memudar dan semua jadi abu-abu.',
      'Ia melihat pantulan dirinya di sendok dan terkejut.',
      'Warna kembali satu per satu ke seluruh rumah.',
    ],
    twist: 'Warnanya tidak hilang, semua pindah ke dalam tubuh tokoh kita karena ia menghabiskan makanannya, dan sekarang ia yang bersinar.',
    lesson: 'Yang kamu makan jadi bagian dari dirimu.',
  },
  {
    id: 'hutan-sunyi',
    title: 'Hutan yang Kehilangan Suara',
    emoji: '🌳',
    color: 'var(--peach)',
    ageBand: '4-8',
    theme: 'Empati',
    blurb: 'Hutan yang tiba-tiba sunyi, dan satu anak yang mau duduk diam cukup lama.',
    arc: [
      'Tokoh kita berjalan ke hutan dekat rumah dan menyadari tidak ada satu pun suara.',
      'Ia memanggil-manggil, tapi tidak ada yang menjawab.',
      'Ia berteriak lebih keras lagi, hutan tetap sunyi.',
      'Ia lelah, lalu duduk di atas batu dan diam.',
      'Satu suara kecil terdengar, lalu dua, lalu banyak.',
      'Hutan kembali ramai dan mengantarnya pulang.',
    ],
    twist: 'Binatang-binatang tidak pergi ke mana-mana, mereka hanya menunggu ada yang mau mendengarkan.',
    lesson: 'Mendengarkan kadang lebih berguna daripada berteriak.',
  },
  {
    id: 'sahabat-cermin',
    title: 'Sahabat di Balik Cermin',
    emoji: '🪞',
    color: 'var(--blush)',
    ageBand: '4-8',
    theme: 'Keberanian',
    blurb: 'Ada yang melambai dari dalam cermin, dan ia butuh bantuan untuk berani.',
    arc: [
      'Tokoh kita melihat seseorang melambai dari dalam cermin kamarnya.',
      'Sahabat cermin itu bilang ia terlalu takut untuk keluar.',
      'Tokoh kita mengajarinya cara menarik napas panjang.',
      'Sahabat cermin mencoba, tapi mundur lagi di detik terakhir.',
      'Tokoh kita menggenggam tangannya dari sisi cermin.',
      'Mereka melangkah bersama pada hitungan ketiga.',
    ],
    twist: 'Yang keluar dari cermin ternyata keberanian tokoh kita sendiri, yang selama ini menunggu dipanggil.',
    lesson: 'Keberanianmu sudah ada di dalam dirimu sejak awal.',
  },
];

export const getStory = (id) => STORIES.find((s) => s.id === id);

/* ------------------------------------------------------------------ avatar
   Dress-up options. Deliberately non-identifying: no photo, no exact
   birthdate, no full name. Everything here is a costume choice.          */

export const SKIN_TONES = [
  { id: 'terang', hex: '#FFE0C4' },
  { id: 'sawo-muda', hex: '#F5C89B' },
  { id: 'sawo', hex: '#DCA173' },
  { id: 'sawo-tua', hex: '#B87A4E' },
  { id: 'gelap', hex: '#8A5433' },
];

export const HAIR_COLORS = [
  { id: 'hitam', hex: '#3B2B33' },
  { id: 'coklat', hex: '#7A4A2B' },
  { id: 'pirang', hex: '#E0AE5C' },
  { id: 'merah', hex: '#C2593C' },
  { id: 'warna-warni', hex: '#B9A2EE' },
];

export const HAIR_STYLES = [
  { id: 'pendek', label: 'Pendek' },
  { id: 'cepak', label: 'Cepak' },
  { id: 'panjang', label: 'Panjang' },
  { id: 'kuncir', label: 'Dua kuncir' },
  { id: 'keriting', label: 'Keriting' },
  { id: 'jilbab', label: 'Jilbab' },
];

export const OUTFITS = [
  { id: 'kaos', label: 'Kaos' },
  { id: 'dress', label: 'Dress' },
  { id: 'jaket', label: 'Jaket' },
  { id: 'piyama', label: 'Piyama' },
  { id: 'jubah', label: 'Jubah hero' },
  { id: 'hujan', label: 'Baju hujan' },
];

export const OUTFIT_COLORS = [
  { id: 'merah-muda', hex: '#FF9CBB' },
  { id: 'kuning', hex: '#FFD764' },
  { id: 'hijau', hex: '#8ADFB4' },
  { id: 'biru', hex: '#87CCF2' },
  { id: 'ungu', hex: '#B9A2EE' },
  { id: 'jingga', hex: '#FFB086' },
];

export const ACCESSORIES = [
  { id: 'tidak-ada', label: 'Tanpa aksesori' },
  { id: 'kacamata', label: 'Kacamata' },
  { id: 'topi', label: 'Topi' },
  { id: 'pita', label: 'Pita' },
  { id: 'selendang', label: 'Selendang' },
];

export const GENDERS = [
  { id: 'perempuan', label: 'Perempuan' },
  { id: 'laki-laki', label: 'Laki-laki' },
  { id: 'rahasia', label: 'Tidak disebutkan' },
];

export const AGE_BANDS = [
  { id: '1-3', label: '1 sampai 3 tahun' },
  { id: '3-5', label: '3 sampai 5 tahun' },
  { id: '5-8', label: '5 sampai 8 tahun' },
];

export const FAVE_ANIMALS = ['kucing', 'anjing', 'kelinci', 'gajah', 'dinosaurus', 'ikan', 'burung', 'kupu-kupu'];
export const FAVE_ACTIVITIES = ['menggambar', 'menari', 'main bola', 'membaca', 'bernyanyi', 'main balok', 'berenang', 'main masak-masakan'];

export const DEFAULT_CHILD = {
  name: '',
  gender: 'rahasia',
  ageBand: '3-5',
  skin: 'sawo-muda',
  hairStyle: 'pendek',
  hairColor: 'hitam',
  outfit: 'kaos',
  outfitColor: 'kuning',
  accessory: 'tidak-ada',
  faveAnimal: 'kucing',
  faveActivity: 'menggambar',
};

export const hex = (list, id) => (list.find((x) => x.id === id) || list[0]).hex;
