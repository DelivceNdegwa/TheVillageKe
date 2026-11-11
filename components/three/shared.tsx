'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { EMBLEM_PATH } from '@/lib/emblem';

// Warm studio reflections for brass, made from light panels (no downloaded HDR)
export function Studio({ warm = '#ffe2b0' }: { warm?: string }) {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} color={warm} position={[0, 4, 3]} scale={[8, 2, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#c9a46a" position={[5, -1, 1]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="ring" intensity={2} color="#fff4dc" position={[0, 0, -6]} scale={4} />
      <Lightformer form="rect" intensity={2.4} color="#fff0d0" position={[0, 0, 7]} scale={[10, 6, 1]} />
    </Environment>
  );
}

// The knot as a solid: extruded from the traced logo, centred, about `size` units wide
export function useKnotGeometry(size = 3, depth = 60) {
  return useMemo(() => {
    const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><path d="${EMBLEM_PATH}"/></svg>`);
    const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p));
    const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: 14, bevelSize: 6, bevelSegments: 5, curveSegments: 10 });
    g.center();
    const k = size / 1000;
    g.scale(k, -k, k);
    g.computeVertexNormals();
    return g;
  }, [size, depth]);
}

export const brass = { color: '#c7a56b', metalness: 1, roughness: 0.32 } as const;

// Render only while on screen, and only when the device can do WebGL and motion is welcome
export function useStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let gl = false;
    try { const c = document.createElement('canvas'); gl = Boolean(c.getContext('webgl2') || c.getContext('webgl')); } catch { gl = false; }
    setOk(gl && !matchMedia('(prefers-reduced-motion: reduce)').matches);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '150px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, visible, ok };
}
