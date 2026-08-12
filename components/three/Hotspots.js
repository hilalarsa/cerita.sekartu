'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, useCursor, Sparkles } from '@react-three/drei';
import { Box, Cyl, Ball, Cone, Ring, Mat, P, BOOK_COLORS, damp, rand, idle } from './parts';

/* ==========================================================================
   Hotspot shell
   Owns hover state, the cursor, and the floating paper tag. Children are a
   render function so each piece can drive its own animation from `hovered`.
   Damping happens per-piece inside useFrame rather than with CSS/spring libs
, one lerp per frame, no extra dependency.
   ========================================================================== */
function Hotspot({ label, sub, labelY = 2.4, labelX = 0, children, ...props }) {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  return (
    <group
      {...props}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={(e) => { e.stopPropagation(); setHovered(false); }}
    >
      {children(hovered)}
      <Html center position={[labelX, labelY, 0]} zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
        <div className={`tag ${hovered ? 'on' : ''}`}>
          <span className="tag-title">{label}</span>
          <span className="tag-sub">{sub}</span>
        </div>
      </Html>
    </group>
  );
}

export default function Hotspots() {
  return (
    <group>
      <Hotspot label="Produk Kami" sub="lihat isi raknya" labelY={4.2}
        position={[-3.0, 0, -4.35]}>
        {(h) => <Bookshelf hovered={h} />}
      </Hotspot>

      <Hotspot label="Buat Ceritanya" sub="mulai dari sebuah nama" labelY={3.4}
        position={[-3.7, 0, 1.1]} rotation={[0, 0.85, 0]}>
        {(h) => <Easel hovered={h} />}
      </Hotspot>

      <Hotspot label="Sapa Kami" sub="semua pesan kami baca" labelY={3.0} labelX={0.2}
        position={[2.9, 0, -3.6]}>
        {(h) => <DeskAndChair hovered={h} />}
      </Hotspot>

      <Hotspot label="Keranjang Ayah Ibu" sub="2 barang di dalam" labelY={2.5}
        position={[4.1, 0, 4.0]} rotation={[0, -0.42, 0]}>
        {(h) => <Cart hovered={h} />}
      </Hotspot>
    </group>
  );
}

/* ==========================================================================
   1. Bookshelf → product catalogue
   Rest: books stand neatly. Hover: the shelf lifts, every book fans out like
   a hand of cards, and one hero book flies free and opens in mid-air.
   ========================================================================== */
const SHELF_ROWS = [
  { y: 0.2, n: 11 },
  { y: 1.3, n: 10 },
  { y: 2.4, n: 7 },
];

function Bookshelf({ hovered }) {
  const shell = useRef();
  const booksRef = useRef([]);
  const heroRef = useRef();
  const pageL = useRef();
  const pageR = useRef();
  const f = useRef(0);

  const books = [];
  SHELF_ROWS.forEach((row, ri) => {
    for (let i = 0; i < row.n; i++) {
      const s = ri * 20 + i;
      books.push({
        key: `${ri}-${i}`,
        x: -1.06 + i * (2.12 / (row.n - 1)),
        y: row.y,
        h: 0.62 + rand(s) * 0.28,
        w: 0.1 + rand(s + 7) * 0.07,
        c: BOOK_COLORS[Math.floor(rand(s + 3) * BOOK_COLORS.length)],
        i, ri,
        lean: rand(s + 11) < 0.12 ? 0.22 : 0,
      });
    }
  });

  useFrame(({ clock }, dt) => {
    const t = idle(clock.elapsedTime);
    f.current = damp(f.current, hovered ? 1 : 0, 7, dt);
    const v = f.current;

    if (shell.current) {
      shell.current.position.y = v * 0.14;
      shell.current.rotation.z = v * -0.012;
    }

    booksRef.current.forEach((m, idx) => {
      if (!m) return;
      const b = books[idx];
      const dir = b.i % 2 ? 1 : -1;
      const wave = Math.sin(t * 2.2 + idx * 0.6);
      m.rotation.z = b.lean + v * (dir * 0.24 + wave * 0.05);
      m.position.z = v * (0.1 + rand(idx) * 0.16);
      m.position.y = b.y + b.h / 2 + v * (0.03 + Math.abs(wave) * 0.05);
    });

    // the hero book: tucked in the shelf at rest, airborne and open on hover
    if (heroRef.current) {
      const g = heroRef.current;
      g.position.set(
        damp(g.position.x, v * 1.35, 6, dt),
        damp(g.position.y, 1.86 + v * (1.5 + Math.sin(t * 1.6) * 0.09), 6, dt),
        damp(g.position.z, 0.05 + v * 1.25, 6, dt),
      );
      g.rotation.y = damp(g.rotation.y, v * (0.9 + Math.sin(t * 0.9) * 0.12), 5, dt);
      g.rotation.z = damp(g.rotation.z, (1 - v) * Math.PI / 2, 6, dt);
      g.rotation.x = damp(g.rotation.x, v * -0.32, 6, dt);
      const open = 1.48 - v * 1.24;
      pageL.current.rotation.z = damp(pageL.current.rotation.z, -open, 6, dt);
      pageR.current.rotation.z = damp(pageR.current.rotation.z, open, 6, dt);
    }
  });

  return (
    <group ref={shell}>
      {/* carcass */}
      <Box size={[0.18, 3.5, 1.05]} position={[-1.28, 1.75, 0]} color={P.woodDeep} r={0.05} />
      <Box size={[0.18, 3.5, 1.05]} position={[1.28, 1.75, 0]} color={P.woodDeep} r={0.05} />
      <Box size={[2.75, 0.16, 1.05]} position={[0, 3.45, 0]} color={P.woodDeep} r={0.05} />
      <Box size={[2.4, 0.12, 0.98]} position={[0, 0.13, 0]} color={P.wood} r={0.04} />
      <Box size={[2.4, 0.12, 0.98]} position={[0, 1.23, 0]} color={P.wood} r={0.04} />
      <Box size={[2.4, 0.12, 0.98]} position={[0, 2.33, 0]} color={P.wood} r={0.04} />
      <Box size={[2.4, 3.5, 0.08]} position={[0, 1.75, -0.5]} color={P.butter} r={0.03} o={false} />
      <Box size={[2.75, 0.14, 1.0]} position={[0, 0.07, 0]} color={P.woodDeep} r={0.04} />

      {/* books */}
      {books.map((b, idx) => (
        <Box
          key={b.key}
          ref={(el) => (booksRef.current[idx] = el)}
          size={[b.w, b.h, 0.66]}
          position={[b.x, b.y + b.h / 2, 0]}
          color={b.c}
          r={0.02}
        />
      ))}

      {/* the one that gets away */}
      <group ref={heroRef} position={[0.9, 1.86, 0.05]} rotation={[0, 0, Math.PI / 2]}>
        <Box size={[0.14, 0.9, 0.7]} color={P.blushDeep} r={0.03} />
        <group ref={pageL} position={[0, 0, 0]}>
          <Box size={[0.06, 0.86, 0.66]} position={[-0.4, 0, 0]} color={P.paper} r={0.02} o={false} />
        </group>
        <group ref={pageR} position={[0, 0, 0]}>
          <Box size={[0.06, 0.86, 0.66]} position={[0.4, 0, 0]} color={P.paper} r={0.02} o={false} />
        </group>
      </group>

      {/* top-shelf clutter */}
      <group position={[0.95, 3.53, 0]}>
        <Cyl top={0.19} bottom={0.15} h={0.24} seg={14} color={P.peach} position={[0, 0.12, 0]} />
        <Ball r={0.17} position={[0, 0.32, 0]} color={P.mintDeep} o={false} />
        <Ball r={0.11} position={[0.13, 0.42, 0.06]} color={P.mint} o={false} />
      </group>
      {['A', 'B', 'C'].map((_, i) => (
        <Box key={i} size={[0.3, 0.3, 0.3]} r={0.05}
          position={[-1.0 + i * 0.34, 3.68, 0]}
          rotation={[0, rand(i) * 0.6 - 0.3, 0]}
          color={[P.sky, P.blush, P.butter][i]} />
      ))}

      {hovered && <Sparkles count={22} scale={[3, 3.6, 1.6]} position={[0, 2.1, 0.8]} size={5} speed={0.5} color={P.butterDeep} />}
    </group>
  );
}

/* ==========================================================================
   2. Easel → personalisation flow (the actual product)
   Hover: the board tips up, the crayons hop in a wave, and the drawn child
   waves an arm. Small gesture, does a lot of the emotional work.
   ========================================================================== */
function Easel({ hovered }) {
  const board = useRef();
  const crayons = useRef([]);
  const arm = useRef();
  const f = useRef(0);

  useFrame(({ clock }, dt) => {
    const t = idle(clock.elapsedTime);
    f.current = damp(f.current, hovered ? 1 : 0, 7, dt);
    const v = f.current;

    if (board.current) {
      board.current.rotation.x = -0.1 - v * 0.16;
      board.current.position.y = 1.95 + v * 0.1;
      board.current.rotation.z = Math.sin(t * 1.4) * 0.02 * v;
    }
    crayons.current.forEach((c, i) => {
      if (!c) return;
      const hop = Math.max(0, Math.sin(t * 4 - i * 0.7));
      c.position.y = 1.03 + v * hop * 0.3;
      c.rotation.z = 1.4 + v * hop * 0.9;
    });
    if (arm.current) {
      arm.current.rotation.z = -0.5 + v * (Math.sin(t * 7) * 0.55 + 0.5);
    }
  });

  return (
    <group>
      {/* splayed legs */}
      <Cyl top={0.075} bottom={0.09} h={2.3} seg={10} color={P.wood} position={[-0.62, 1.14, 0.16]} rotation={[0.05, 0, 0.15]} />
      <Cyl top={0.075} bottom={0.09} h={2.3} seg={10} color={P.wood} position={[0.62, 1.14, 0.16]} rotation={[0.05, 0, -0.15]} />
      <Cyl top={0.07} bottom={0.085} h={2.25} seg={10} color={P.woodDeep} position={[0, 1.12, -0.5]} rotation={[-0.22, 0, 0]} />

      {/* tray + crayons */}
      <Box size={[1.7, 0.12, 0.3]} position={[0, 0.98, 0.24]} color={P.woodDeep} r={0.04} />
      {[P.blushDeep, P.butterDeep, P.mintDeep, P.skyDeep, P.lilacDeep].map((c, i) => (
        <group key={i} ref={(el) => (crayons.current[i] = el)} position={[-0.62 + i * 0.31, 1.03, 0.24]} rotation={[0, 0, 1.4]}>
          <Cyl top={0.055} bottom={0.055} h={0.42} seg={10} color={c} />
          <Cone r={0.055} h={0.1} seg={10} position={[0, 0.25, 0]} color={P.cream} o={false} />
        </group>
      ))}

      {/* the board, and the drawing on it */}
      <group ref={board} position={[0, 1.95, 0]} rotation={[-0.1, 0, 0]}>
        <Box size={[1.75, 1.75, 0.1]} color={P.woodDeep} r={0.04} />
        <Box size={[1.5, 1.5, 0.05]} position={[0, 0, 0.07]} color={P.paper} r={0.02} o={false} />
        <group position={[0, -0.05, 0.11]}>
          <Ball r={0.24} position={[0, 0.42, 0]} color={P.peach} o={false} />
          <Cone r={0.3} h={0.62} seg={16} position={[0, -0.12, 0]} color={P.blush} o={false} />
          {/* two eyes and a smile, drawn with tiny discs */}
          <Ball r={0.045} position={[-0.09, 0.46, 0.2]} color={P.ink} o={false} />
          <Ball r={0.045} position={[0.09, 0.46, 0.2]} color={P.ink} o={false} />
          <mesh position={[0, 0.36, 0.19]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.09, 0.022, 8, 14, Math.PI]} />
            <Mat color={P.ink} />
          </mesh>
          {/* the waving arm */}
          <group ref={arm} position={[0.24, -0.02, 0.05]} rotation={[0, 0, -0.5]}>
            <Cyl top={0.045} bottom={0.045} h={0.42} seg={8} position={[0, 0.2, 0]} color={P.peach} o={false} />
            <Ball r={0.07} position={[0, 0.42, 0]} color={P.peach} o={false} />
          </group>
          <Cyl top={0.045} bottom={0.045} h={0.4} seg={8} position={[-0.26, 0.0, 0.05]} rotation={[0, 0, 0.55]} color={P.peach} o={false} />
          {/* a crayon sun in the corner */}
          <Ball r={0.13} position={[-0.52, 0.6, 0]} color={P.butterDeep} o={false} />
        </group>
      </group>

      {hovered && <Sparkles count={16} scale={[2, 2, 1]} position={[0, 2.4, 0.5]} size={4} speed={0.6} color={P.blushDeep} />}
    </group>
  );
}

/* ==========================================================================
   3. Desk + chair → contact
   Hover: the chair pushes back and swivels as if someone just stood up, the
   pencils rattle in the cup, and a paper plane takes off across the room.
   ========================================================================== */
function DeskAndChair({ hovered }) {
  const chair = useRef();
  const plane = useRef();
  const pencils = useRef([]);
  const lamp = useRef();
  const f = useRef(0);

  useFrame(({ clock }, dt) => {
    const t = idle(clock.elapsedTime);
    f.current = damp(f.current, hovered ? 1 : 0, 6, dt);
    const v = f.current;

    if (chair.current) {
      chair.current.position.z = 0.95 + v * 0.7;
      chair.current.rotation.y = v * (Math.sin(t * 1.7) * 0.55 - 0.25);
      chair.current.position.y = v * Math.abs(Math.sin(t * 3)) * 0.04;
    }
    pencils.current.forEach((p, i) => {
      if (!p) return;
      p.rotation.z = (i - 1.5) * 0.13 + v * Math.sin(t * 9 + i) * 0.16;
    });
    if (lamp.current) lamp.current.intensity = 0.5 + v * 2.6;

    // paper plane flies a lap when hovered, parks on the desk when not
    if (plane.current) {
      const p = plane.current;
      if (v > 0.02) {
        const a = t * 1.15;
        p.position.set(
          damp(p.position.x, Math.sin(a) * 2.0 - 0.3, 4, dt),
          damp(p.position.y, 1.9 + Math.sin(a * 2) * 0.42 + v * 0.5, 4, dt),
          damp(p.position.z, Math.cos(a) * 1.5 + 1.0, 4, dt),
        );
        p.rotation.y = damp(p.rotation.y, -a + Math.PI, 4, dt);
        p.rotation.z = damp(p.rotation.z, Math.cos(a * 2) * 0.4, 4, dt);
      } else {
        p.position.set(damp(p.position.x, -0.75, 5, dt), damp(p.position.y, 1.12, 5, dt), damp(p.position.z, 0.15, 5, dt));
        p.rotation.set(0, damp(p.rotation.y, 0.4, 5, dt), damp(p.rotation.z, 0, 5, dt));
      }
    }
  });

  return (
    <group>
      {/* desk */}
      <Box size={[2.7, 0.15, 1.25]} position={[0, 1.02, 0]} color={P.wood} r={0.05} />
      <Box size={[0.14, 1.02, 1.15]} position={[-1.25, 0.51, 0]} color={P.woodDeep} r={0.04} />
      <Box size={[0.14, 1.02, 1.15]} position={[1.25, 0.51, 0]} color={P.woodDeep} r={0.04} />
      <Box size={[2.3, 0.1, 0.1]} position={[0, 0.2, -0.4]} color={P.woodDeep} r={0.03} />
      {/* drawer stack */}
      <Box size={[0.82, 0.86, 1.1]} position={[0.72, 0.47, 0]} color={P.sky} r={0.06} />
      {[0.66, 0.28].map((y, i) => (
        <group key={i}>
          <Box size={[0.7, 0.32, 0.06]} position={[0.72, y, 0.56]} color={P.skyDeep} r={0.03} o={false} />
          <Ball r={0.06} position={[0.72, y, 0.62]} color={P.paper} o={false} />
        </group>
      ))}

      {/* desktop clutter */}
      <group position={[-0.6, 1.1, 0.05]} rotation={[0, 0.32, 0]}>
        <Box size={[1.0, 0.06, 0.72]} color={P.mintDeep} r={0.02} />
        <Box size={[0.46, 0.05, 0.68]} position={[-0.25, 0.05, 0]} rotation={[0, 0, 0.1]} color={P.paper} r={0.015} o={false} />
        <Box size={[0.46, 0.05, 0.68]} position={[0.25, 0.05, 0]} rotation={[0, 0, -0.1]} color={P.paper} r={0.015} o={false} />
      </group>
      {/* pencil cup */}
      <group position={[0.45, 1.1, 0.3]}>
        <Cyl top={0.17} bottom={0.15} h={0.34} seg={16} color={P.blush} position={[0, 0.17, 0]} />
        {[P.mintDeep, P.butterDeep, P.skyDeep, P.lilacDeep].map((c, i) => (
          <group key={i} ref={(el) => (pencils.current[i] = el)} position={[(i - 1.5) * 0.055, 0.34, (i % 2) * 0.05 - 0.02]}>
            <Cyl top={0.032} bottom={0.032} h={0.5} seg={8} position={[0, 0.2, 0]} color={c} o={false} />
            <Cone r={0.032} h={0.09} seg={8} position={[0, 0.48, 0]} color={P.cream} o={false} />
          </group>
        ))}
      </group>
      {/* lamp */}
      <group position={[1.0, 1.1, -0.3]}>
        <Cyl top={0.22} bottom={0.24} h={0.07} seg={16} color={P.butterDeep} position={[0, 0.03, 0]} />
        <Cyl top={0.035} bottom={0.035} h={0.62} seg={8} color={P.butterDeep} position={[0, 0.36, 0]} rotation={[0, 0, 0.16]} />
        <Cone r={0.28} h={0.34} seg={18} position={[-0.14, 0.74, 0]} rotation={[0, 0, -0.5]} color={P.butter} />
        <pointLight ref={lamp} position={[-0.24, 0.6, 0]} intensity={0.5} distance={4.5} color="#FFD98A" />
      </group>

      {/* paper plane */}
      <group ref={plane} position={[-0.75, 1.12, 0.15]} rotation={[0, 0.4, 0]}>
        <Cone r={0.2} h={0.52} seg={3} scale={[1, 1, 0.28]} rotation={[Math.PI / 2, 0, 0]} color={P.paper} />
        <Box size={[0.04, 0.14, 0.4]} position={[0, 0.06, -0.06]} color={P.paper} r={0.01} o={false} />
      </group>

      {/* chair */}
      <group ref={chair} position={[0, 0, 0.95]}>
        <Box size={[0.92, 0.14, 0.9]} position={[0, 0.58, 0]} color={P.blush} r={0.06} />
        <Box size={[0.92, 1.0, 0.14]} position={[0, 1.12, 0.38]} color={P.blushDeep} r={0.06} />
        <Cyl top={0.09} bottom={0.09} h={0.34} seg={10} color={P.blushDeep} position={[0, 1.6, 0.38]} />
        {[[-0.36, -0.34], [0.36, -0.34], [-0.36, 0.34], [0.36, 0.34]].map(([x, z], i) => (
          <Cyl key={i} top={0.055} bottom={0.06} h={0.56} seg={9} color={P.woodDeep} position={[x, 0.28, z]} />
        ))}
      </group>

      {hovered && <Sparkles count={14} scale={[2.4, 1.6, 2]} position={[0, 1.9, 0.6]} size={4} speed={0.5} color={P.skyDeep} />}
    </group>
  );
}

/* ==========================================================================
   4. Toy cart → basket / checkout
   Hover: rolls forward, wheels spin, and the contents jostle.
   ========================================================================== */
function Cart({ hovered }) {
  const body = useRef();
  const wheels = useRef([]);
  const items = useRef([]);
  const f = useRef(0);

  useFrame(({ clock }, dt) => {
    const t = idle(clock.elapsedTime);
    f.current = damp(f.current, hovered ? 1 : 0, 6, dt);
    const v = f.current;

    if (body.current) {
      body.current.position.z = v * 0.55;
      body.current.position.y = v * Math.abs(Math.sin(t * 6)) * 0.045;
      body.current.rotation.x = -v * 0.045;
    }
    wheels.current.forEach((w) => { if (w) w.rotation.x -= dt * 7 * v; });
    items.current.forEach((m, i) => {
      if (!m) return;
      m.position.y = m.userData.y + v * Math.abs(Math.sin(t * 5 + i * 1.3)) * 0.16;
      m.rotation.z = m.userData.rz + v * Math.sin(t * 4 + i) * 0.15;
    });
  });

  const contents = [
    { y: 0.95, x: -0.2, z: 0.05, c: P.butter, rz: 0.08, s: [0.16, 0.62, 0.5] },
    { y: 0.92, x: 0.02, z: -0.05, c: P.mintDeep, rz: -0.12, s: [0.15, 0.56, 0.48] },
    { y: 0.9, x: 0.22, z: 0.1, c: P.lilac, rz: 0.16, s: [0.14, 0.52, 0.46] },
  ];

  return (
    <group ref={body}>
      {/* open basket */}
      <Cyl top={0.72} bottom={0.56} h={0.78} seg={22} open color={P.blushDeep} position={[0, 0.72, 0]} mat={{ side: 2 }} />
      <Cyl top={0.56} bottom={0.56} h={0.07} seg={22} color={P.blush} position={[0, 0.36, 0]} />
      {/* woven bands */}
      <Ring r={0.71} tube={0.05} color={P.paper} position={[0, 1.08, 0]} rotation={[Math.PI / 2, 0, 0]} o={false} />
      <Ring r={0.63} tube={0.045} color={P.paper} position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]} o={false} />

      {/* chassis + wheels */}
      <Box size={[1.1, 0.12, 0.9]} position={[0, 0.3, 0]} color={P.woodDeep} r={0.04} />
      {[[-0.52, 0.36], [0.52, 0.36], [-0.52, -0.36], [0.52, -0.36]].map(([x, z], i) => (
        <group key={i} ref={(el) => (wheels.current[i] = el)} position={[x, 0.2, z]}>
          {/* axle along X, spin is applied to this group's rotation.x */}
          <group rotation={[0, 0, Math.PI / 2]}>
            <Cyl top={0.2} bottom={0.2} h={0.1} seg={16} color={P.butterDeep} />
            <Cyl top={0.07} bottom={0.07} h={0.13} seg={10} color={P.paper} o={false} />
          </group>
        </group>
      ))}

      {/* push handle */}
      <Cyl top={0.05} bottom={0.05} h={1.15} seg={9} color={P.skyDeep} position={[-0.42, 1.2, -0.4]} rotation={[0.22, 0, 0.06]} />
      <Cyl top={0.05} bottom={0.05} h={1.15} seg={9} color={P.skyDeep} position={[0.42, 1.2, -0.4]} rotation={[0.22, 0, -0.06]} />
      <Cyl top={0.055} bottom={0.055} h={0.95} seg={9} color={P.sky} position={[0, 1.73, -0.53]} rotation={[0, 0, Math.PI / 2]} />

      {/* what's in the basket */}
      {contents.map((c, i) => (
        <Box
          key={i}
          ref={(el) => {
            items.current[i] = el;
            if (el) el.userData = { y: c.y, rz: c.rz };
          }}
          size={c.s}
          position={[c.x, c.y, c.z]}
          rotation={[0, 0, c.rz]}
          color={c.c}
          r={0.02}
        />
      ))}
      {/* a teddy peeking over the rim */}
      <group position={[0.3, 1.05, 0.3]} rotation={[0, -0.5, 0.1]}>
        <Ball r={0.24} color={P.peach} />
        <Ball r={0.1} position={[-0.17, 0.18, 0]} color={P.peachDeep} o={false} />
        <Ball r={0.1} position={[0.17, 0.18, 0]} color={P.peachDeep} o={false} />
        <Ball r={0.09} position={[0, -0.04, 0.2]} color={P.cream} o={false} />
        <Ball r={0.03} position={[-0.09, 0.05, 0.21]} color={P.ink} o={false} />
        <Ball r={0.03} position={[0.09, 0.05, 0.21]} color={P.ink} o={false} />
      </group>

      {hovered && <Sparkles count={14} scale={[1.8, 1.8, 1.8]} position={[0, 1.5, 0.4]} size={4} speed={0.5} color={P.mintDeep} />}
    </group>
  );
}
