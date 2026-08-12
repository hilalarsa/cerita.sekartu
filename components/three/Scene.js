'use client';

import { Suspense, useRef, useEffect, useState } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { SoftShadows } from '@react-three/drei';
import Room from './Room';
import Hotspots from './Hotspots';
import Ambient from './Ambient';
import { damp, clamp, idle, REDUCED } from './parts';

const TARGET = [0, 2.4, 0];

/** Y component of the camera's view-up vector at this isometric angle. One
 *  world unit of height moves the room this many "zoom units" up the screen. */
const UP_Y = 0.9022;

/** Space reserved under the room for the "have a poke around" hint. */
const HINT_PX = 52;

/**
 * Orthographic camera on the (1, 0.86, 1) diagonal, the classic isometric
 * setup. Zoom (not distance) controls apparent size, so it is recomputed from
 * the canvas box on resize instead of dollying the camera.
 */
function Rig({ onFit }) {
  const { camera, size } = useThree();

  useEffect(() => {
    // The room projects to ~15.5 units wide by ~11 tall. Dividing rather than
    // multiplying lets the same expression bind on width for a phone (room
    // fills the screen) and on height for a desktop, no breakpoints needed.
    // 16.2 leaves the room a small margin either side on a phone, where the
    // width term binds; on a desktop the height term binds and this is inert.
    const zoom = clamp(Math.min(size.width / 16.2, size.height / 20), 16, 60);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();

    // Centre the room in whatever band is left under the headline, rather
    // than dropping it by a fixed amount, the copy block is a very different
    // height on a phone than on a desktop, and a constant offset leaves a big
    // hole under the room on one or overlaps the text on the other.
    const copyBottom =
      document.querySelector('.hero-copy')?.getBoundingClientRect().bottom ?? size.height * 0.5;
    const bandCentre = (copyBottom + (size.height - HINT_PX)) / 2;
    onFit(-(bandCentre - size.height / 2) / (UP_Y * zoom));
  }, [size, camera, onFit]);

  useFrame(({ pointer }, dt) => {
    const d = Math.min(dt, 0.1);
    // pointer parallax, kept small so the isometric read survives
    const px = REDUCED ? 0 : pointer.x;
    const py = REDUCED ? 0 : pointer.y;
    camera.position.x = damp(camera.position.x, 13 + px * 1.5, 2.6, d);
    camera.position.y = damp(camera.position.y, 11.2 + py * 1.1, 2.6, d);
    camera.position.z = damp(camera.position.z, 13 - px * 0.9, 2.6, d);
    camera.lookAt(...TARGET);
  });

  return null;
}

/** Whole-room breathing + the entrance drop. */
function Diorama({ children }) {
  const g = useRef();
  const t0 = useRef(0);
  useFrame(({ clock }, dt) => {
    if (!g.current) return;
    t0.current = Math.min(1, t0.current + dt * 1.1);
    const e = 1 - Math.pow(1 - t0.current, 3); // easeOutCubic
    const s = 0.86 + e * 0.14;
    g.current.scale.setScalar(s);
    g.current.rotation.y = (1 - e) * -0.22;
    g.current.position.y = (1 - e) * -1.6 + Math.sin(idle(clock.elapsedTime) * 0.55) * 0.05;
  });
  return <group ref={g}>{children}</group>;
}

export default function Scene() {
  const [drop, setDrop] = useState(-5.4);
  return (
    <Canvas
      shadows
      orthographic
      /* `flat` = NoToneMapping. The default ACES Filmic curve is built for
         photographic HDR and deliberately desaturates + rolls off highlights,
         which greys out flat pastel art. With it off, albedo reaches the
         screen intact, so the light intensities below are much lower. */
      flat
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [13, 11.2, 13], zoom: 46, near: -60, far: 200 }}
    >
      {/* PCSS: shadows get softer the further they fall from the caster, which
          is what stops a flat-coloured scene looking like clip art. */}
      <SoftShadows size={30} samples={10} focus={0.6} />

      {/* Fill stays well under the key so shapes keep their form: contrast is
          the key-to-fill ratio, not the total. Both were raised together to
          brighten the room without flattening it back out. */}
      <hemisphereLight args={['#FFF8EC', '#F7D9C2', 0.72]} />
      <ambientLight intensity={0.32} color="#FFF6E8" />

      <Rig onFit={setDrop} />
      <Suspense fallback={null}>
        {/* lights live inside the dropped group, so moving the room down the
            page never walks it out of the shadow camera's frustum */}
        <group position={[0, drop, 0]}>
          <directionalLight
            position={[7, 12, 6]}
            intensity={1.12}
            color="#FFFAEC"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0008}
            shadow-camera-left={-12}
            shadow-camera-right={12}
            shadow-camera-top={12}
            shadow-camera-bottom={-12}
            shadow-camera-near={-25}
            shadow-camera-far={50}
          />
          {/* cool bounce from the left so shadowed faces aren't dead grey */}
          <directionalLight position={[-9, 5, 6]} intensity={0.3} color="#9FC6F0" />
          <Diorama>
            <Room />
            <Ambient />
            <Hotspots />
          </Diorama>
        </group>
      </Suspense>
    </Canvas>
  );
}
