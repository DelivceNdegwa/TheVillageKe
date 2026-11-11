'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Studio, brass } from './shared';

// The brass chain curtains around The Village's round booths. Hundreds of hanging strands
// sway as your pointer moves through them, and part down the middle as the section opens.
const LITE = typeof window !== 'undefined' && innerWidth < 820;
const STRANDS = LITE ? 48 : 84;
const LINKS = LITE ? 26 : 36;

function Curtain({ open }: { open: React.MutableRefObject<number> }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const { viewport, pointer } = useThree();
  const width = viewport.width * 1.15;
  const height = viewport.height * 1.1;
  const state = useMemo(() => Array.from({ length: STRANDS }, () => ({ a: 0, v: 0, b: 0, bv: 0 })), []);
  const last = useRef(new THREE.Vector2(0, 0));
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const linkLen = height / LINKS;

  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const c = new THREE.Color();
    for (let i = 0; i < STRANDS * LINKS; i++) m.setColorAt(i, c.setHSL(0.11, 0.32, 0.45 + Math.random() * 0.15));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);

  useFrame((s, dt) => {
    const m = mesh.current;
    if (!m) return;
    const d = Math.min(dt, 1 / 30);
    const px = (pointer.x * viewport.width) / 2;
    const py = (pointer.y * viewport.height) / 2;
    const vx = (pointer.x - last.current.x) / Math.max(d, 1e-3);
    last.current.set(pointer.x, pointer.y);
    const t = s.clock.elapsedTime;
    const part = open.current; // 0 closed, 1 fully parted
    for (let i = 0; i < STRANDS; i++) {
      const st = state[i];
      const u = i / (STRANDS - 1) - 0.5;
      // strands gather toward the sides as the curtain parts
      const side = Math.sign(u) || 1;
      // parted strands slide out past the edges instead of bunching into coils
      const x0 = THREE.MathUtils.lerp(u * width, side * (width / 2 + Math.abs(u) * width * 0.35), part);
      // the pointer brushes strands it passes near
      const near = Math.exp(-Math.pow((x0 - px) / 0.35, 2)) * (py < height / 2 ? 1 : 0);
      st.v += (vx * 0.02 * near - st.a * 9 - st.v * 2.2) * d;
      st.a += st.v * d;
      st.bv += (Math.sin(t * 0.7 + i * 0.4) * 0.02 - st.b * 6 - st.bv * 1.8) * d;
      st.b += st.bv * d;
      let x = x0, y = height / 2, z = Math.sin(u * Math.PI) * -0.6;
      for (let k = 0; k < LINKS; k++) {
        const bend = (k / LINKS) ** 1.4;
        const ang = (st.a + st.b) * (0.4 + bend * 1.2);
        x += Math.sin(ang) * linkLen;
        y -= Math.cos(ang) * linkLen;
        z += Math.sin(st.b * 3 + k * 0.05) * 0.004;
        tmp.position.set(x, y, z);
        // alternate links turned either way, so the chain reads as linked ovals, not rings
        tmp.rotation.set(0, (k % 2 ? 1 : -1) * Math.PI / 4, ang);
        tmp.scale.set(1, 1.7, 1);
        tmp.updateMatrix();
        m.setMatrixAt(i * LINKS + k, tmp.matrix);
      }
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, STRANDS * LINKS]} frustumCulled={false}>
      <torusGeometry args={[linkLen * 0.3, linkLen * 0.045, 6, 10]} />
      <meshStandardMaterial {...brass} roughness={0.28} />
    </instancedMesh>
  );
}

export default function ChainCurtain({ open, active }: { open: React.MutableRefObject<number>; active: boolean }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.5]} camera={{ position: [0, 0, 6], fov: 45 }} gl={{ antialias: true, alpha: true }} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; }}>
      <ambientLight intensity={0.35} />
      <pointLight position={[0, 2, 3]} intensity={18} color="#ffd9a0" />
      <Studio />
      <Curtain open={open} />
    </Canvas>
  );
}
