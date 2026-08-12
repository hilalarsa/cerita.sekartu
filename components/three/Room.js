'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Cyl, Ball, Cone, Mat, P, idle } from './parts';

/* Room footprint is 11 x 11, floor surface at y = 0.
   Walls sit on the far (-z) and left (-x) sides so the isometric camera,
   which looks from +x/+z, sees into the room like a doll's house.       */

export default function Room() {
  return (
    <group>
      <Floor />
      <BackWall />
      <LeftWall />
      <Rug />
      <Bunting y={3.3} />
    </group>
  );
}

function Floor() {
  return (
    <group>
      <Box size={[11, 0.5, 11]} position={[0, -0.25, 0]} color={P.wood} r={0.12} />
      {/* plank seams: cheap, and they give the eye a sense of scale */}
      {Array.from({ length: 7 }, (_, i) => (
        <Box
          key={i}
          size={[10.6, 0.02, 0.05]}
          position={[0, 0.005, -4.4 + i * 1.45]}
          color={P.woodDeep}
          o={false}
          r={0.005}
        />
      ))}
    </group>
  );
}

/* Walls are deliberately short: a taller room reads as architecture, a short
   one reads as a doll's house. Height is also what caps the camera zoom, so
   trimming it here is what lets the whole diorama render larger on screen. */
const WALL_H = 3.6;

function BackWall() {
  return (
    <group position={[0, 0, -5.325]}>
      <Box size={[11, WALL_H, 0.35]} position={[0, WALL_H / 2, 0]} color={P.wallCool} r={0.06} />
      {/* wainscot panel + rail */}
      <Box size={[11, 1.5, 0.12]} position={[0, 0.75, 0.2]} color={P.mint} r={0.04} />
      <Box size={[11, 0.16, 0.22]} position={[0, 1.55, 0.2]} color={P.paper} r={0.04} />
      <Window position={[2.35, 2.4, 0.18]} />
    </group>
  );
}

function LeftWall() {
  return (
    <group position={[-5.325, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <Box size={[11, WALL_H, 0.35]} position={[0, WALL_H / 2, 0]} color={P.wallWarm} r={0.06} />
      <Box size={[11, 1.5, 0.12]} position={[0, 0.75, 0.2]} color={P.mint} r={0.04} />
      <Box size={[11, 0.16, 0.22]} position={[0, 1.55, 0.2]} color={P.paper} r={0.04} />
      {/* lives here rather than on the back wall, over there the bookshelf
          covered it completely */}
      <Poster position={[2.1, 2.45, 0.2]} />
      {/* polka dots, hand-placed so the spacing looks drawn, not tiled */}
      {[
        [-3.4, 2.3, P.blush], [-1.9, 3.0, P.butter], [-0.4, 2.1, P.sky],
        [-2.6, 3.2, P.butter], [4.0, 3.1, P.mint], [3.9, 1.95, P.sky],
        [0.6, 3.1, P.lilac], [-4.2, 2.7, P.blush],
      ].map(([x, y, c], i) => (
        <Cyl key={i} top={0.19} bottom={0.19} h={0.05} seg={18} color={c}
          position={[x, y, 0.2]} rotation={[Math.PI / 2, 0, 0]} o={false} />
      ))}
    </group>
  );
}

function Window({ position }) {
  return (
    <group position={position}>
      {/* sky behind the glass */}
      <Box size={[2.5, 2.2, 0.06]} position={[0, 0, -0.06]} color={P.sky} r={0.05} o={false} />
      <Ball r={0.34} position={[0.6, 0.55, 0.0]} color={P.butter} o={false} />
      <Cyl top={0.28} bottom={0.28} h={0.04} seg={16} color={P.paper} o={false}
        position={[-0.55, 0.2, 0.02]} rotation={[Math.PI / 2, 0, 0]} />
      <Cyl top={0.22} bottom={0.22} h={0.04} seg={16} color={P.paper} o={false}
        position={[-0.2, 0.32, 0.02]} rotation={[Math.PI / 2, 0, 0]} />
      {/* frame + mullions */}
      <Box size={[2.8, 0.22, 0.16]} position={[0, 1.2, 0.04]} color={P.paper} r={0.05} />
      <Box size={[2.8, 0.22, 0.16]} position={[0, -1.2, 0.04]} color={P.paper} r={0.05} />
      <Box size={[0.22, 2.6, 0.16]} position={[-1.3, 0, 0.04]} color={P.paper} r={0.05} />
      <Box size={[0.22, 2.6, 0.16]} position={[1.3, 0, 0.04]} color={P.paper} r={0.05} />
      <Box size={[0.14, 2.4, 0.12]} position={[0, 0, 0.04]} color={P.paper} r={0.04} />
      <Box size={[2.6, 0.14, 0.12]} position={[0, 0, 0.04]} color={P.paper} r={0.04} />
      {/* sill */}
      <Box size={[3.1, 0.16, 0.4]} position={[0, -1.36, 0.14]} color={P.paper} r={0.05} />
      <Cyl top={0.2} bottom={0.16} h={0.28} seg={14} color={P.peach} position={[-0.95, -1.14, 0.16]} />
      <Ball r={0.17} position={[-0.95, -0.9, 0.16]} color={P.mintDeep} o={false} />
      <Ball r={0.11} position={[-1.1, -0.78, 0.24]} color={P.mint} o={false} />
    </group>
  );
}

function Poster({ position }) {
  return (
    <group position={position} rotation={[0, 0, 0.03]}>
      <Box size={[1.5, 1.9, 0.08]} color={P.paper} r={0.04} />
      <Box size={[1.28, 1.66, 0.04]} position={[0, 0, 0.05]} color={P.butter} r={0.03} o={false} />
      {/* a scribbled rainbow, drawn as stacked arcs */}
      {[[0.52, P.blushDeep], [0.4, P.butterDeep], [0.28, P.mintDeep], [0.16, P.skyDeep]].map(([r, c], i) => (
        <mesh key={i} position={[0, -0.32, 0.08]}>
          <torusGeometry args={[r, 0.055, 8, 20, Math.PI]} />
          <Mat color={c} />
        </mesh>
      ))}
      <Cyl top={0.18} bottom={0.18} h={0.03} seg={16} color={P.paper} o={false}
        position={[-0.5, -0.34, 0.09]} rotation={[Math.PI / 2, 0, 0]} />
      <Cyl top={0.15} bottom={0.15} h={0.03} seg={16} color={P.paper} o={false}
        position={[0.52, -0.34, 0.09]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
}

function Rug() {
  return (
    <group position={[0.2, 0, 1.5]}>
      <Cyl top={2.85} bottom={2.85} h={0.07} seg={44} color={P.rug} position={[0, 0.035, 0]} />
      <Cyl top={2.25} bottom={2.25} h={0.075} seg={40} color={P.paper} position={[0, 0.042, 0]} o={false} />
      <Cyl top={1.65} bottom={1.65} h={0.08} seg={36} color={P.butter} position={[0, 0.048, 0]} o={false} />
      <Cyl top={1.0} bottom={1.0} h={0.085} seg={32} color={P.mint} position={[0, 0.054, 0]} o={false} />
      <Cyl top={0.45} bottom={0.45} h={0.09} seg={26} color={P.blush} position={[0, 0.06, 0]} o={false} />
    </group>
  );
}

/** Triangle-flag bunting strung across the back corner. Sways very slowly. */
function Bunting({ y = 3.85 }) {
  const g = useRef();
  useFrame(({ clock }) => {
    if (!g.current) return;
    const t = idle(clock.elapsedTime);
    g.current.children.forEach((flag, i) => {
      flag.rotation.z = Math.sin(t * 1.1 + i * 0.5) * 0.09;
    });
  });

  const flags = Array.from({ length: 9 }, (_, i) => {
    const x = -4.2 + i * 1.05;
    // the string hangs in a shallow catenary
    const fy = y - Math.cos((i - 4) * 0.34) * 0.45;
    const c = [P.blush, P.butter, P.mint, P.sky, P.lilac][i % 5];
    return { x, y: fy, c, i };
  });

  return (
    <group ref={g} position={[0, 0, -5.05]}>
      {flags.map(({ x, y, c, i }) => (
        <group key={i} position={[x, y, 0]}>
          <Cone r={0.24} h={0.42} seg={3} color={c} position={[0, -0.24, 0]} rotation={[0, 0.5, Math.PI]} />
        </group>
      ))}
    </group>
  );
}

/* ponytail: dropped the window light-shaft plane, a hard-edged translucent
   quad on the floor read as a smudge, not as light. A real one needs a soft
   radial-gradient texture; the room does not miss it. */
