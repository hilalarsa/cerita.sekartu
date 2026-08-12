import crypto from 'crypto';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { books } from '@/lib/mongodb';
import {
  getStory, DEFAULT_CHILD, GENDERS, AGE_BANDS, HAIR_STYLES, OUTFITS,
  ACCESSORIES, SKIN_TONES, HAIR_COLORS, OUTFIT_COLORS,
  FAVE_ANIMALS, FAVE_ACTIVITIES,
} from '@/lib/stories';

export const runtime = 'nodejs';
export const maxDuration = 120;

const MODEL = 'claude-opus-5';

/* Structured output: the model fills this shape rather than emitting free text
   we then have to parse. Page count is asked for in the prompt rather than
   pinned with .length() here, because array-length constraints are not part of
   the supported JSON-Schema subset. */
const BookSchema = z.object({
  title: z.string().describe('Judul buku, maksimal 6 kata, memuat nama anak'),
  dedication: z.string().describe('Satu kalimat persembahan hangat untuk anak'),
  pages: z.array(
    z.object({
      text: z.string().describe('Teks satu halaman, 2 sampai 3 kalimat pendek'),
      scene: z.string().describe('Deskripsi singkat ilustrasi halaman ini'),
    }),
  ).describe('Tepat 10 halaman, berurutan'),
  closing: z.string().describe('Satu kalimat penutup yang menenangkan'),
});

const oneOf = (list, value, fallback) =>
  (list.some((x) => (x.id ?? x) === value) ? value : fallback);

/** Trust nothing from the client: rebuild the profile from known-good options. */
function cleanChild(raw = {}) {
  const name = String(raw.name ?? '').trim().slice(0, 24);
  return {
    name: name || 'Si Kecil',
    gender: oneOf(GENDERS, raw.gender, DEFAULT_CHILD.gender),
    ageBand: oneOf(AGE_BANDS, raw.ageBand, DEFAULT_CHILD.ageBand),
    skin: oneOf(SKIN_TONES, raw.skin, DEFAULT_CHILD.skin),
    hairStyle: oneOf(HAIR_STYLES, raw.hairStyle, DEFAULT_CHILD.hairStyle),
    hairColor: oneOf(HAIR_COLORS, raw.hairColor, DEFAULT_CHILD.hairColor),
    outfit: oneOf(OUTFITS, raw.outfit, DEFAULT_CHILD.outfit),
    outfitColor: oneOf(OUTFIT_COLORS, raw.outfitColor, DEFAULT_CHILD.outfitColor),
    accessory: oneOf(ACCESSORIES, raw.accessory, DEFAULT_CHILD.accessory),
    faveAnimal: oneOf(FAVE_ANIMALS, raw.faveAnimal, DEFAULT_CHILD.faveAnimal),
    faveActivity: oneOf(FAVE_ACTIVITIES, raw.faveActivity, DEFAULT_CHILD.faveActivity),
  };
}

const SYSTEM = `Kamu penulis buku cerita anak berbahasa Indonesia untuk penerbit cerita.sekartu.

Pembacanya adalah orang tua yang membacakan dengan suara keras untuk anaknya sebelum tidur, jadi kalimatmu harus enak diucapkan.

Aturan yang tidak bisa ditawar:
- Bahasa Indonesia yang hangat dan sederhana. Tanpa istilah asing, tanpa kata yang perlu dijelaskan lagi ke anak.
- Nama anak muncul di banyak halaman, bukan cuma di awal. Dia tokoh utamanya.
- Tepat 10 halaman. Setiap halaman 2 sampai 3 kalimat pendek.
- Ikuti alur cerita yang diberikan, dan pastikan kejutannya benar-benar mendarat di halaman menjelang akhir.
- Akhiri dengan perasaan aman dan hangat. Tidak ada tokoh yang jahat, tidak ada yang tersesat tanpa ditemukan, tidak ada yang menakutkan menjelang tidur.
- Jangan pernah menyinggung ciri fisik anak sebagai sesuatu yang dinilai. Penampilan hanya dipakai untuk menggambarkan tokoh di ilustrasi.
- Jangan menyebut merek, tempat nyata, atau apa pun yang bisa mengidentifikasi anak selain nama panggilannya.

Kolom scene adalah arahan singkat untuk ilustrator, bukan bagian dari cerita yang dibaca.`;

function buildPrompt(child, story) {
  const gender = { perempuan: 'perempuan', 'laki-laki': 'laki-laki', rahasia: 'tidak disebutkan, pakai kata netral' }[child.gender];
  return `Tulis buku cerita untuk anak ini.

TOKOH UTAMA
Nama panggilan: ${child.name}
Usia: ${child.ageBand} tahun
Jenis kelamin: ${gender}
Binatang kesukaan: ${child.faveAnimal}
Kegiatan kesukaan: ${child.faveActivity}
Penampilan untuk ilustrasi: kulit ${child.skin}, rambut ${child.hairStyle} warna ${child.hairColor}, memakai ${child.outfit} warna ${child.outfitColor}${child.accessory === 'tidak-ada' ? '' : `, dengan ${child.accessory}`}

CERITA YANG DIPILIH
Judul dasar: ${story.title}
Tema: ${story.theme}
Alur:
${story.arc.map((b, i) => `${i + 1}. ${b}`).join('\n')}

Kejutan yang harus mendarat: ${story.twist}
Pesan yang ditinggalkan: ${story.lesson}

Sisipkan ${child.faveAnimal} dan kegiatan ${child.faveActivity} secara wajar ke dalam cerita, jangan dipaksakan. Sesuaikan panjang dan kerumitan kalimat dengan usia ${child.ageBand} tahun.`;
}

export async function POST(req) {
  let payload;
  try {
    payload = await req.json();
  } catch {
    return Response.json({ error: 'Permintaan tidak terbaca.' }, { status: 400 });
  }

  const story = getStory(payload?.presetId);
  if (!story) return Response.json({ error: 'Cerita tidak ditemukan.' }, { status: 400 });

  const child = cleanChild(payload?.child);
  const cacheKey = crypto
    .createHash('sha256')
    .update(JSON.stringify({ p: story.id, c: child, m: MODEL }))
    .digest('hex');

  let col;
  try {
    col = await books();
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }

  // Identical request, identical book. Cheaper, and the parent gets the same
  // story back instead of a subtly different one on every reload.
  const hit = await col.findOne({ cacheKey });
  if (hit) return Response.json({ slug: hit.slug, cached: true });

  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'ANTHROPIC_API_KEY belum diisi di .env.local' }, { status: 500 });
  }

  const anthropic = new Anthropic();
  let message;
  try {
    message = await anthropic.messages.parse({
      model: MODEL,
      // Thinking is on by default on Opus 5 and max_tokens caps thinking +
      // response together, so this is sized well above the story itself.
      max_tokens: 16000,
      system: SYSTEM,
      output_config: {
        format: zodOutputFormat(BookSchema, 'buku_cerita'),
        effort: 'medium',
      },
      messages: [{ role: 'user', content: buildPrompt(child, story) }],
    });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) {
      return Response.json({ error: 'Sedang ramai. Coba lagi sebentar lagi ya.' }, { status: 429 });
    }
    if (e instanceof Anthropic.AuthenticationError) {
      return Response.json({ error: 'Kunci API tidak berlaku.' }, { status: 500 });
    }
    return Response.json({ error: `Gagal menyusun cerita: ${e.message}` }, { status: 502 });
  }

  // Always check stop_reason before touching content: a refusal returns HTTP
  // 200 with empty or partial content.
  if (message.stop_reason === 'refusal') {
    return Response.json(
      { error: 'Cerita ini tidak bisa kami buatkan. Coba pilih cerita lain ya.' },
      { status: 422 },
    );
  }

  const book = message.parsed_output;
  if (!book?.pages?.length) {
    return Response.json({ error: 'Ceritanya belum lengkap. Coba lagi ya.' }, { status: 502 });
  }

  const slug = crypto.randomBytes(6).toString('base64url');
  await col.insertOne({
    slug,
    cacheKey,
    presetId: story.id,
    presetTitle: story.title,
    child,
    title: book.title,
    dedication: book.dedication,
    pages: book.pages.slice(0, 10),
    closing: book.closing,
    model: MODEL,
    usage: {
      input: message.usage?.input_tokens ?? 0,
      output: message.usage?.output_tokens ?? 0,
    },
    createdAt: new Date(),
  });

  return Response.json({ slug, cached: false });
}
