'use client';

import dynamic from 'next/dynamic';

/**
 * The scene generates its grain texture from a <canvas>, so it must never run
 * during SSR. Keeping the dynamic import in this tiny client wrapper lets the
 * page itself stay a server component.
 */
const Scene = dynamic(() => import('./three/Scene'), {
  ssr: false,
  loading: () => <StageLoading />,
});

function StageLoading() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}>
      <p className="hand" style={{ fontSize: 24, color: 'var(--ink-soft)' }}>
        sedang membereskan ruang bermain…
      </p>
    </div>
  );
}

export default function Stage() {
  return (
    <div className="stage">
      <Scene />
      <div className="stage-hint">
        <span>psst, semua di ruangan ini bisa diajak main</span>
        <span aria-hidden="true">✨</span>
      </div>
    </div>
  );
}
