'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { Box, Cyl, Ball, Cone, Ring, Mat, P, idle, rand } from './parts';

const RUG = [0.2, 1.5]; // rug centre, x/z

/**
 * Everything in here loops on its own and ignores the pointer. It exists so
 * the room is already breathing when the page loads, the hover states then
 * read as a *response* rather than as the only motion on screen.
 */
export default function Ambient() {
  return (
    <group>
      <TrainTrack />
      <ToyTrain />
      <Mobile />
      <Plant position={[-4.5, 0, -1.7]} />
      <Teddy position={[-0.6, 0, 2.5]} />
      <BlockTower position={[1.45, 0, 2.35]} />
      <BallToy position={[0.7, 0, 3.5]} />
      <ToyChest position={[-1.15, 0, -4.35]} />
      <RockingHorse position={[-3.9, 0, 3.6]} />
      <Beanbag position={[4.0, 0, 0.5]} />
      <BookPile position={[-2.5, 0, 4.4]} />
      <BookPile position={[4.3, 0, -1.9]} seed={4} />
      {/* dust drifting through the window light */}
      <Sparkles count={40} scale={[6, 4, 6]} position={[1.4, 2.2, -1.6]} size={3} speed={0.22} opacity={0.55} color={P.butterDeep} />
    </group>
  );
}

function TrainTrack() {
  return (
    <mesh position={[RUG[0], 0.1, RUG[1]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <torusGeometry args={[2.45, 0.045, 8, 60]} />
      <Mat color={P.woodDeep} />
    </mesh>
  );
}

/** Engine plus two carriages, each lagging a little further behind. */
function ToyTrain() {
  const cars = useRef([]);
  const wheels = useRef([]);

  useFrame(({ clock }) => {
    const t = idle(clock.elapsedTime) * 0.42;
    cars.current.forEach((c, i) => {
      if (!c) return;
      const a = t - i * 0.34;
      c.position.set(RUG[0] + Math.cos(a) * 2.45, 0.1, RUG[1] + Math.sin(a) * 2.45);
      c.rotation.y = -a + Math.PI / 2;
      c.position.y = 0.1 + Math.sin(t * 8 + i) * 0.012;
    });
    wheels.current.forEach((w) => { if (w) w.rotation.x = -idle(clock.elapsedTime) * 3.4; });
  });

  const cars3 = [
    { c: P.blushDeep, engine: true },
    { c: P.butterDeep, engine: false },
    { c: P.skyDeep, engine: false },
  ];

  return (
    <group>
      {cars3.map((car, i) => (
        <group key={i} ref={(el) => (cars.current[i] = el)}>
          <Box size={[0.52, 0.3, 0.42]} position={[0, 0.28, 0]} color={car.c} r={0.06} />
          {car.engine ? (
            <>
              <Cyl top={0.16} bottom={0.16} h={0.5} seg={14} color={car.c}
                position={[0.14, 0.5, 0]} rotation={[0, 0, Math.PI / 2]} />
              <Cyl top={0.07} bottom={0.09} h={0.2} seg={10} color={P.paper} position={[0.3, 0.72, 0]} />
              <Box size={[0.24, 0.28, 0.36]} position={[-0.16, 0.56, 0]} color={P.cream} r={0.05} />
            </>
          ) : (
            <>
              <Box size={[0.44, 0.16, 0.34]} position={[0, 0.5, 0]} color={P.paper} r={0.04} o={false} />
              <Ball r={0.1} position={[0, 0.62, 0]} color={[P.mint, P.lilac][i % 2]} o={false} />
            </>
          )}
          {[[-0.17, 0.2], [0.17, 0.2], [-0.17, -0.2], [0.17, -0.2]].map(([x, z], k) => (
            <group key={k} ref={(el) => (wheels.current[i * 4 + k] = el)} position={[x, 0.12, z]}>
              {/* axle runs along X, so the spin lives on the parent's rotation.x */}
              <Cyl top={0.12} bottom={0.12} h={0.06} seg={12} color={P.ink} o={false} rotation={[0, 0, Math.PI / 2]} />
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

/** Ceiling mobile: spins slowly, each shape bobbing on its own phase. */
function Mobile() {
  const spin = useRef();
  const drops = useRef([]);

  useFrame(({ clock }) => {
    const t = idle(clock.elapsedTime);
    if (spin.current) spin.current.rotation.y = t * 0.28;
    drops.current.forEach((d, i) => {
      if (!d) return;
      d.position.y = -0.5 - Math.sin(t * 1.2 + i * 1.4) * 0.12;
      d.rotation.z = Math.sin(t * 1.5 + i) * 0.28;
      d.rotation.y = t * 0.6 + i;
    });
  });

  const shapes = [
    { kind: 'star', c: P.butterDeep },
    { kind: 'moon', c: P.lilac },
    { kind: 'cloud', c: P.sky },
    { kind: 'ball', c: P.blush },
  ];

  return (
    <group position={[RUG[0], 3.0, RUG[1]]}>
      {/* cord disappearing up out of frame. Kept wood-coloured and above
          hairline width, at 0.02 in ink it aliased into a stray dark streak */}
      <Cyl top={0.035} bottom={0.035} h={0.9} seg={6} color={P.woodDeep} position={[0, 0.45, 0]} o={false} />
      <group ref={spin}>
        <Cyl top={0.05} bottom={0.05} h={1.9} seg={8} color={P.wood} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
        <Cyl top={0.05} bottom={0.05} h={1.9} seg={8} color={P.wood} position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} />
        {shapes.map((s, i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9]}>
              <Cyl top={0.022} bottom={0.022} h={0.45} seg={5} color={P.woodDeep} position={[0, -0.24, 0]} o={false} />
              <group ref={(el) => (drops.current[i] = el)} position={[0, -0.5, 0]}>
                {s.kind === 'star' && <Cone r={0.2} h={0.16} seg={5} color={s.c} rotation={[Math.PI / 2, 0, 0]} />}
                {s.kind === 'moon' && (
                  <mesh castShadow>
                    <torusGeometry args={[0.17, 0.07, 8, 16, Math.PI * 1.3]} />
                    <Mat color={s.c} />
                  </mesh>
                )}
                {s.kind === 'cloud' && (
                  <group>
                    <Ball r={0.13} color={s.c} o={false} />
                    <Ball r={0.1} position={[0.14, -0.02, 0]} color={s.c} o={false} />
                    <Ball r={0.09} position={[-0.14, -0.03, 0]} color={s.c} o={false} />
                  </group>
                )}
                {s.kind === 'ball' && <Ball r={0.15} color={s.c} />}
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function Plant({ position }) {
  const leaves = useRef([]);
  useFrame(({ clock }) => {
    const t = idle(clock.elapsedTime);
    leaves.current.forEach((l, i) => {
      if (!l) return;
      l.rotation.z = l.userData.rz + Math.sin(t * 0.9 + i * 0.8) * 0.09;
      l.rotation.x = Math.sin(t * 0.7 + i) * 0.06;
    });
  });

  const blades = Array.from({ length: 7 }, (_, i) => ({
    a: (i / 7) * Math.PI * 2 + rand(i) * 0.4,
    tilt: 0.24 + rand(i + 5) * 0.3,
    h: 1.0 + rand(i + 9) * 0.75,
    c: i % 2 ? P.mint : P.mintDeep,
  }));

  return (
    <group position={position}>
      <Cyl top={0.46} bottom={0.34} h={0.66} seg={18} color={P.peach} position={[0, 0.33, 0]} />
      <Cyl top={0.5} bottom={0.5} h={0.12} seg={18} color={P.peachDeep} position={[0, 0.66, 0]} />
      {blades.map((b, i) => (
        <group key={i} rotation={[0, b.a, 0]}>
          <group
            ref={(el) => { leaves.current[i] = el; if (el) el.userData = { rz: b.tilt }; }}
            position={[0, 0.68, 0]}
            rotation={[0, 0, b.tilt]}
          >
            <Cyl top={0.03} bottom={0.11} h={b.h} seg={7} color={b.c} position={[0, b.h / 2, 0]} />
            <Ball r={0.16} position={[0, b.h, 0]} scale={[1, 1.5, 0.4]} color={b.c} o={false} />
          </group>
        </group>
      ))}
    </group>
  );
}

/** Sits on the rug and breathes. Tiny detail, big warmth payoff. */
function Teddy({ position }) {
  const g = useRef();
  useFrame(({ clock }) => {
    const t = idle(clock.elapsedTime);
    if (!g.current) return;
    const s = 1 + Math.sin(t * 1.6) * 0.022;
    g.current.scale.set(s, 1 + Math.sin(t * 1.6) * 0.03, s);
    g.current.rotation.z = Math.sin(t * 0.8) * 0.03;
  });

  return (
    <group ref={g} position={position} rotation={[0, 0.7, 0]}>
      <Ball r={0.42} position={[0, 0.44, 0]} scale={[1, 0.92, 0.9]} color={P.peach} />
      <Ball r={0.3} position={[0, 1.02, 0.03]} color={P.peach} />
      <Ball r={0.13} position={[-0.22, 1.24, 0]} color={P.peachDeep} o={false} />
      <Ball r={0.13} position={[0.22, 1.24, 0]} color={P.peachDeep} o={false} />
      <Ball r={0.12} position={[0, 0.94, 0.26]} color={P.cream} o={false} />
      <Ball r={0.035} position={[-0.11, 1.06, 0.26]} color={P.ink} o={false} />
      <Ball r={0.035} position={[0.11, 1.06, 0.26]} color={P.ink} o={false} />
      <Ball r={0.045} position={[0, 0.98, 0.36]} color={P.ink} o={false} />
      {/* legs stuck out in front, the way a sitting bear sits */}
      <Ball r={0.17} position={[-0.24, 0.16, 0.34]} scale={[1, 0.8, 1.5]} color={P.peachDeep} o={false} />
      <Ball r={0.17} position={[0.24, 0.16, 0.34]} scale={[1, 0.8, 1.5]} color={P.peachDeep} o={false} />
      <Ball r={0.13} position={[-0.42, 0.5, 0.16]} scale={[0.8, 1.4, 0.8]} color={P.peachDeep} o={false} rotation={[0, 0, 0.5]} />
      <Ball r={0.13} position={[0.42, 0.5, 0.16]} scale={[0.8, 1.4, 0.8]} color={P.peachDeep} o={false} rotation={[0, 0, -0.5]} />
      {/* bow tie */}
      <Ball r={0.09} position={[-0.1, 0.74, 0.24]} scale={[1, 0.7, 0.5]} color={P.blushDeep} o={false} />
      <Ball r={0.09} position={[0.1, 0.74, 0.24]} scale={[1, 0.7, 0.5]} color={P.blushDeep} o={false} />
    </group>
  );
}

/** The top block never quite settles. */
function BlockTower({ position }) {
  const top = useRef();
  useFrame(({ clock }) => {
    const t = idle(clock.elapsedTime);
    if (top.current) {
      top.current.rotation.z = Math.sin(t * 2.4) * 0.11;
      top.current.position.y = 1.34 + Math.abs(Math.sin(t * 2.4)) * 0.03;
    }
  });

  const stack = [P.sky, P.butter, P.blush, P.mint];
  return (
    <group position={position} rotation={[0, 0.35, 0]}>
      {stack.map((c, i) => (
        <Box key={i} size={[0.42, 0.42, 0.42]} r={0.07}
          position={[Math.sin(i * 2.1) * 0.05, 0.22 + i * 0.44, Math.cos(i * 1.7) * 0.05]}
          rotation={[0, i * 0.22, 0]} color={c} />
      ))}
      <Box ref={top} size={[0.42, 0.42, 0.42]} r={0.07} position={[0, 1.34, 0]} color={P.lilac} />
      <Box size={[0.4, 0.4, 0.4]} r={0.07} position={[0.62, 0.2, 0.42]} rotation={[0.3, 0.6, 0.2]} color={P.peach} />
    </group>
  );
}

/** A striped ball that rocks where it was dropped. */
function BallToy({ position }) {
  const g = useRef();
  useFrame(({ clock }) => {
    const t = idle(clock.elapsedTime);
    if (!g.current) return;
    g.current.rotation.z = Math.sin(t * 1.1) * 0.35;
    g.current.rotation.y = t * 0.2;
    g.current.position.y = 0.34 + Math.abs(Math.sin(t * 1.1)) * 0.02;
  });
  return (
    <group ref={g} position={[position[0], 0.34, position[2]]}>
      <Ball r={0.34} color={P.paper} />
      <Ring r={0.3} tube={0.075} color={P.blushDeep} rotation={[Math.PI / 2, 0, 0]} o={false} />
      <Ring r={0.24} tube={0.06} color={P.skyDeep} position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]} o={false} />
      <Ring r={0.24} tube={0.06} color={P.butterDeep} position={[0, -0.16, 0]} rotation={[Math.PI / 2, 0, 0]} o={false} />
    </group>
  );
}

function ToyChest({ position }) {
  const lid = useRef();
  useFrame(({ clock }) => {
    const t = idle(clock.elapsedTime);
    // never quite shuts, because it never does
    if (lid.current) lid.current.rotation.x = -0.34 + Math.sin(t * 0.8) * 0.05;
  });
  return (
    <group position={position} rotation={[0, 0.08, 0]}>
      <Box size={[1.7, 0.9, 0.95]} position={[0, 0.45, 0]} color={P.lilac} r={0.08} />
      <Box size={[1.5, 0.12, 0.8]} position={[0, 0.5, 0.06]} color={P.lilacDeep} r={0.04} o={false} />
      <group position={[0, 0.9, -0.47]}>
        <group ref={lid}>
          <Box size={[1.76, 0.16, 1.0]} position={[0, 0.08, 0.5]} color={P.lilacDeep} r={0.06} />
        </group>
      </group>
      {/* things spilling out */}
      <Ball r={0.18} position={[0.5, 1.02, 0.2]} color={P.butter} o={false} />
      <Box size={[0.3, 0.3, 0.3]} r={0.05} position={[-0.4, 1.04, 0.16]} rotation={[0.3, 0.5, 0.2]} color={P.mint} />
    </group>
  );
}

/** Squashed floor cushion. Settles very slightly, like it was just vacated. */
function Beanbag({ position }) {
  const g = useRef();
  useFrame(({ clock }) => {
    const t = idle(clock.elapsedTime);
    if (g.current) g.current.scale.y = 1 + Math.sin(t * 0.9) * 0.025;
  });
  return (
    <group ref={g} position={position} rotation={[0, 0.4, 0]}>
      <Ball r={0.78} scale={[1, 0.52, 0.9]} position={[0, 0.4, 0]} color={P.mintDeep} />
      <Ball r={0.5} scale={[1, 0.42, 0.9]} position={[0, 0.66, -0.2]} color={P.mint} o={false} />
      <Ball r={0.13} position={[0, 0.82, -0.36]} color={P.paper} o={false} />
    </group>
  );
}

/** A leaning stack of books, because they never go back on the shelf. */
function BookPile({ position, seed = 0 }) {
  const cols = [P.blush, P.butter, P.sky, P.lilac, P.mintDeep];
  return (
    <group position={position} rotation={[0, rand(seed) * 1.2, 0]}>
      {Array.from({ length: 4 }, (_, i) => (
        <Box
          key={i}
          size={[0.86 - i * 0.06, 0.15, 0.66 - i * 0.04]}
          r={0.025}
          position={[rand(seed + i) * 0.1 - 0.05, 0.09 + i * 0.16, rand(seed + i + 9) * 0.1 - 0.05]}
          rotation={[0, rand(seed + i + 3) * 0.5 - 0.25, 0]}
          color={cols[(i + seed) % cols.length]}
        />
      ))}
      <Box size={[0.8, 0.14, 0.62]} r={0.025} position={[0.42, 0.07, 0.5]}
        rotation={[0, 0.7, 0]} color={cols[(seed + 4) % cols.length]} />
    </group>
  );
}

function RockingHorse({ position }) {
  const g = useRef();
  useFrame(({ clock }) => {
    const t = idle(clock.elapsedTime);
    if (g.current) g.current.rotation.x = Math.sin(t * 1.35) * 0.16;
  });
  return (
    <group position={position} rotation={[0, -0.5, 0]}>
      <group ref={g}>
        {/* rockers */}
        {[-0.34, 0.34].map((x, i) => (
          <mesh key={i} position={[x, 0.42, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[0.62, 0.055, 8, 20, Math.PI * 0.62]} />
            <Mat color={P.woodDeep} />
          </mesh>
        ))}
        <Box size={[0.72, 0.2, 1.3]} position={[0, 0.7, 0]} color={P.paper} r={0.07} />
        <Box size={[0.5, 0.62, 0.3]} position={[0, 1.02, -0.48]} rotation={[-0.3, 0, 0]} color={P.paper} r={0.09} />
        <Ball r={0.26} position={[0, 1.36, -0.62]} scale={[0.8, 1, 1.2]} color={P.paper} />
        <Ball r={0.06} position={[-0.14, 1.42, -0.76]} color={P.ink} o={false} />
        <Ball r={0.06} position={[0.14, 1.42, -0.76]} color={P.ink} o={false} />
        <Cone r={0.09} h={0.18} seg={8} position={[-0.14, 1.6, -0.5]} color={P.blush} o={false} />
        <Cone r={0.09} h={0.18} seg={8} position={[0.14, 1.6, -0.5]} color={P.blush} o={false} />
        {/* mane + tail */}
        {[0, 1, 2].map((i) => (
          <Ball key={i} r={0.11} position={[0, 1.42 - i * 0.14, -0.36 + i * 0.1]} color={P.blushDeep} o={false} />
        ))}
        <Ball r={0.15} position={[0, 0.86, 0.66]} scale={[0.6, 1.4, 0.8]} rotation={[0.5, 0, 0]} color={P.blushDeep} o={false} />
        <Cyl top={0.05} bottom={0.05} h={0.62} seg={8} color={P.woodDeep} position={[0, 1.14, -0.3]} rotation={[0, 0, Math.PI / 2]} />
      </group>
    </group>
  );
}
