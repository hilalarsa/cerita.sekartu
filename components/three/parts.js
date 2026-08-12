'use client';

import * as THREE from 'three';
import { useMemo } from 'react';
import { RoundedBox, Outlines } from '@react-three/drei';

/* ---------------------------------------------------------------- palette */
/* Pastel, but saturated pastel. Every hue carries real chroma, a tint that
   only differs from white by 8% lightness has nothing left to shade with, and
   reads as grey the moment it falls out of direct light. */
export const P = {
  paper: '#FFFBF2',
  cream: '#FFEFD6',
  peach: '#FFB086',
  peachDeep: '#F58A5E',
  blush: '#FF9CBB',
  blushDeep: '#F26D95',
  butter: '#FFD764',
  butterDeep: '#FBBB2E',
  mint: '#8ADFB4',
  mintDeep: '#4FC38C',
  sky: '#87CCF2',
  skyDeep: '#48A8E0',
  lilac: '#B9A2EE',
  lilacDeep: '#9575DE',
  /* Floor and walls are the two biggest surfaces, so they take the least
     chroma, at full saturation the floor reads as dark brown timber and
     swallows the toys sitting on it. */
  wood: '#FDE2C1',
  woodDeep: '#EDBC91',
  /* Wall tints are pushed well past "off white" on purpose: under a matte
     roughness-0.95 material a near-white wall renders as flat grey. The warm
     wall is pink rather than peach, peach turns tan once it falls to ~75%
     brightness, pink stays a dusty rose. */
  wallCool: '#C6E1F5',
  wallWarm: '#FFDCE4',
  rug: '#FFC3D4',
  ink: '#493653',
};

export const BOOK_COLORS = [
  P.blush, P.butter, P.mint, P.sky, P.lilac, P.peach,
  P.blushDeep, P.mintDeep, P.skyDeep, P.butterDeep,
];

export const INK = '#3F2E49';

/** Respect the OS motion preference, idle loops freeze, hovers still work. */
export const REDUCED =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Idle animation clock. Returns a frozen value when motion is reduced. */
export const idle = (t) => (REDUCED ? 0 : t);

/* ------------------------------------------------------------ paper grain */
/**
 * A tiny canvas of white noise, reused as bumpMap on every material.
 * Without it, MeshStandardMaterial at low roughness looks like injection
 * moulded plastic; with it, surfaces pick up paper tooth and read as
 * illustrated. One 128px texture serves the whole scene.
 */
let _grain;
function grain() {
  if (_grain) return _grain;
  const s = 128;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(s, s);
  for (let i = 0; i < s * s; i++) {
    const v = 150 + Math.random() * 105;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  _grain = new THREE.CanvasTexture(c);
  _grain.wrapS = _grain.wrapT = THREE.RepeatWrapping;
  _grain.repeat.set(3, 3);
  return _grain;
}

export function useGrain() {
  return useMemo(() => grain(), []);
}

/* -------------------------------------------------------------- materials */
export function Mat({ color, rough = 0.95, bump = 0.035, ...rest }) {
  const g = useGrain();
  return (
    <meshStandardMaterial
      color={color}
      roughness={rough}
      metalness={0}
      bumpMap={g}
      bumpScale={bump}
      {...rest}
    />
  );
}

/* --------------------------------------------------------------- geometry */
/* World-unit thickness. At 0.018 the line landed under one pixel at our zoom,
   which read as claymation rather than illustration, 0.032 puts a visible
   but still soft ink edge on every shape. */
const OUTLINE = { color: INK, thickness: 0.032, angle: Math.PI };

/** Soft-edged box. `o={false}` drops the ink outline for tiny details. */
export function Box({ size = [1, 1, 1], color = P.paper, r, o = true, mat, children, ...props }) {
  const radius = Math.min(r ?? 0.045, Math.min(...size) / 2 - 0.001);
  return (
    <RoundedBox
      args={size}
      radius={Math.max(radius, 0.001)}
      smoothness={3}
      creaseAngle={0.5}
      castShadow
      receiveShadow
      {...props}
    >
      <Mat color={color} {...mat} />
      {o && <Outlines {...OUTLINE} />}
      {children}
    </RoundedBox>
  );
}

export function Cyl({
  top = 0.5, bottom = 0.5, h = 1, seg = 22, color = P.paper, o = true, open = false, mat, children, ...props
}) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <cylinderGeometry args={[top, bottom, h, seg, 1, open]} />
      <Mat color={color} {...mat} />
      {o && <Outlines {...OUTLINE} />}
      {children}
    </mesh>
  );
}

export function Ball({ r = 0.5, seg = 22, color = P.paper, o = true, mat, children, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <sphereGeometry args={[r, seg, seg / 2]} />
      <Mat color={color} {...mat} />
      {o && <Outlines {...OUTLINE} />}
      {children}
    </mesh>
  );
}

export function Cone({ r = 0.5, h = 1, seg = 20, color = P.paper, o = true, mat, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <coneGeometry args={[r, h, seg]} />
      <Mat color={color} {...mat} />
      {o && <Outlines {...OUTLINE} />}
    </mesh>
  );
}

/** Torus, wheels, hoops, the rocking-horse rocker. */
export function Ring({ r = 0.5, tube = 0.12, color = P.paper, o = true, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <torusGeometry args={[r, tube, 10, 26]} />
      <Mat color={color} />
      {o && <Outlines {...OUTLINE} />}
    </mesh>
  );
}

/* -------------------------------------------------------------- utilities */
export const damp = THREE.MathUtils.damp;
export const clamp = THREE.MathUtils.clamp;

/** Stable pseudo-random so the room looks the same on every reload. */
export function rand(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
