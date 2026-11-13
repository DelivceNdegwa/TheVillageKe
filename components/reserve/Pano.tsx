'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { forwardRef, Suspense, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { useLoader } from '@react-three/fiber';
import type { Spot } from '@/lib/tour';

export type PanoHandle = { look: (dx: number, dy: number) => void };

const R = 400;
// a point on the unrolled 360° photo (x, y in %) as a direction inside the sphere
const dir = (x: number, y: number, r = 1) => {
  const phi = (x / 100) * Math.PI * 2, th = (y / 100) * Math.PI;
  return new THREE.Vector3(Math.cos(phi) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(phi) * Math.sin(th) * r);
};

type View = { x: number; y: number; tx: number; ty: number; idle: boolean };

function Sphere({ src }: { src: string }) {
  const tex = useLoader(THREE.TextureLoader, src);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[R, 72, 48]} />
      <meshBasicMaterial map={tex} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

function Look({ view, spots, dots }: { view: React.RefObject<View>; spots: Spot[]; dots: React.RefObject<(HTMLDivElement | null)[]> }) {
  const { camera, size } = useThree();
  const v = new THREE.Vector3();
  useFrame((_, dt) => {
    const s = view.current;
    if (s.idle) s.tx += dt * 0.6; // a slow turn until you take over
    s.ty = Math.min(78, Math.max(22, s.ty));
    s.x += (s.tx - s.x) * Math.min(1, dt * 7); s.y += (s.ty - s.y) * Math.min(1, dt * 7);
    camera.lookAt(dir(s.x, s.y, 10));
    spots.forEach((sp, i) => {
      const el = dots.current[i];
      if (!el) return;
      v.copy(dir(sp.x, sp.y, R * 0.9)).project(camera);
      const show = v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2;
      el.style.opacity = show ? '1' : '0';
      el.style.pointerEvents = show ? 'auto' : 'none';
      el.style.translate = `${((v.x + 1) / 2) * size.width}px ${((1 - v.y) / 2) * size.height}px`;
    });
  });
  return null;
}

// A full 360° photo you stand inside: drag to turn, the rings stay pinned to the room
export const Pano = forwardRef<PanoHandle, { src: string; spots: Spot[]; renderSpot: (s: Spot, i: number) => React.ReactNode; still: boolean }>(function Pano({ src, spots, renderSpot, still }, ref) {
  const view = useRef<View>({ x: 50, y: 52, tx: 50, ty: 52, idle: !still });
  const dots = useRef<(HTMLDivElement | null)[]>([]);
  const box = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({ look: (dx, dy) => { const s = view.current; s.idle = false; s.tx -= dx * 6; s.ty -= dy * 8; } }), []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let drag: { x: number; y: number; vx: number; vy: number; touch: boolean } | null = null;
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button')) return;
      e.preventDefault();
      const s = view.current; s.idle = false;
      drag = { x: e.clientX, y: e.clientY, vx: s.tx, vy: s.ty, touch: e.pointerType === 'touch' };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const s = view.current;
      const k = 75 / el.clientHeight; // degrees of view per pixel, roughly
      s.tx = drag.vx - ((e.clientX - drag.x) * k) / 3.6;
      if (!drag.touch) s.ty = drag.vy - ((e.clientY - drag.y) * k) / 1.8;
    };
    const up = () => { drag = null; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, []);

  return (
    <div ref={box} className="pano">
      <Canvas camera={{ fov: 75, position: [0, 0, 0.01], near: 0.1, far: 1000 }} dpr={[1, 1.75]} gl={{ antialias: true }}>
        <Suspense fallback={null}>
          <Sphere src={src} />
        </Suspense>
        <Look view={view} spots={spots} dots={dots} />
      </Canvas>
      <div className="pano-spots">
        {spots.map((s, i) => <div key={i} ref={(el) => { dots.current[i] = el; }} className="pano-spot">{renderSpot(s, i)}</div>)}
      </div>
    </div>
  );
});
