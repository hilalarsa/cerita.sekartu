'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/Avatar';
import {
  STORIES, SKIN_TONES, HAIR_COLORS, HAIR_STYLES, OUTFITS, OUTFIT_COLORS,
  ACCESSORIES, GENDERS, AGE_BANDS, FAVE_ANIMALS, FAVE_ACTIVITIES, DEFAULT_CHILD,
} from '@/lib/stories';

export default function Wizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [child, setChild] = useState(DEFAULT_CHILD);
  const [presetId, setPresetId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const set = (k) => (v) => setChild((c) => ({ ...c, [k]: v }));

  async function generate(id) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ child, presetId: id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal membuat cerita.');
      router.push(`/buku/${data.slug}`);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <div className="wrap wiz">
      <ol className="wiz-steps" aria-label="Langkah pembuatan buku">
        {['Tentang si kecil', 'Pilih ceritanya'].map((label, i) => (
          <li key={label} className={step === i + 1 ? 'on' : step > i + 1 ? 'done' : ''}>
            <span className="wiz-dot">{i + 1}</span>
            {label}
          </li>
        ))}
      </ol>

      {step === 1 && (
        <div className="wiz-grid">
          <div className="wiz-stage card">
            <Avatar child={child} size={210} />
            <p className="hand wiz-name">{child.name || 'siapa namanya?'}</p>
          </div>

          <div className="wiz-form">
            <Field label="Nama panggilan si kecil">
              <input
                className="wiz-input"
                value={child.name}
                maxLength={24}
                placeholder="misalnya: Nadia"
                onChange={(e) => set('name')(e.target.value)}
              />
              <p className="wiz-hint">
                Cukup nama panggilan. Kami tidak meminta foto, nama lengkap, atau tanggal lahir.
              </p>
            </Field>

            <Field label="Usia"><Chips options={AGE_BANDS} value={child.ageBand} onPick={set('ageBand')} /></Field>
            <Field label="Panggilan dalam cerita"><Chips options={GENDERS} value={child.gender} onPick={set('gender')} /></Field>
            <Field label="Warna kulit"><Swatches options={SKIN_TONES} value={child.skin} onPick={set('skin')} /></Field>
            <Field label="Model rambut"><Chips options={HAIR_STYLES} value={child.hairStyle} onPick={set('hairStyle')} /></Field>
            <Field label="Warna rambut"><Swatches options={HAIR_COLORS} value={child.hairColor} onPick={set('hairColor')} /></Field>
            <Field label="Baju"><Chips options={OUTFITS} value={child.outfit} onPick={set('outfit')} /></Field>
            <Field label="Warna baju"><Swatches options={OUTFIT_COLORS} value={child.outfitColor} onPick={set('outfitColor')} /></Field>
            <Field label="Aksesori"><Chips options={ACCESSORIES} value={child.accessory} onPick={set('accessory')} /></Field>
            <Field label="Binatang kesukaan">
              <Chips options={FAVE_ANIMALS.map((a) => ({ id: a, label: a }))} value={child.faveAnimal} onPick={set('faveAnimal')} />
            </Field>
            <Field label="Kegiatan kesukaan">
              <Chips options={FAVE_ACTIVITIES.map((a) => ({ id: a, label: a }))} value={child.faveActivity} onPick={set('faveActivity')} />
            </Field>

            <button className="btn" onClick={() => setStep(2)} disabled={!child.name.trim()}>
              Lanjut pilih cerita <span aria-hidden="true">→</span>
            </button>
            {!child.name.trim() && <p className="wiz-hint">Isi nama panggilannya dulu ya.</p>}
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <div className="wiz-back">
            <button className="btn ghost" onClick={() => setStep(1)}>
              <span aria-hidden="true">←</span> Ubah si kecil
            </button>
            <span className="hand" style={{ fontSize: 20, color: 'var(--ink-soft)' }}>
              untuk {child.name || 'si kecil'}
            </span>
          </div>

          <div className="products" style={{ marginTop: 26 }}>
            {STORIES.map((s) => (
              <article
                key={s.id}
                className={`card product story ${presetId === s.id ? 'picked' : ''}`}
                onClick={() => !busy && setPresetId(s.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPresetId(s.id); } }}
                aria-pressed={presetId === s.id}
              >
                <div className="product-icon" style={{ background: s.color }} aria-hidden="true">{s.emoji}</div>
                <h3>{s.title}</h3>
                <p className="product-meta">{s.theme} · usia {s.ageBand}</p>
                <p>{s.blurb}</p>
              </article>
            ))}
          </div>

          {error && <p className="wiz-error">{error}</p>}

          <div className="wiz-go">
            <button className="btn" disabled={!presetId || busy} onClick={() => generate(presetId)}>
              {busy ? 'Sedang menyusun ceritanya…' : 'Buatkan bukunya'}{' '}
              {!busy && <span aria-hidden="true">→</span>}
            </button>
            <p className="wiz-hint">
              {busy
                ? 'Butuh sekitar setengah menit. Jangan tutup halaman ini ya.'
                : 'Gratis dan bisa dibaca dulu sebelum Ayah Ibu memutuskan cetak.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="wiz-field">
      <span className="wiz-label">{label}</span>
      {children}
    </div>
  );
}

function Chips({ options, value, onPick }) {
  return (
    <div className="chips">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={`chip ${value === o.id ? 'on' : ''}`}
          onClick={() => onPick(o.id)}
          aria-pressed={value === o.id}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Swatches({ options, value, onPick }) {
  return (
    <div className="chips">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={`swatch ${value === o.id ? 'on' : ''}`}
          style={{ background: o.hex }}
          onClick={() => onPick(o.id)}
          aria-label={o.id}
          aria-pressed={value === o.id}
        />
      ))}
    </div>
  );
}
