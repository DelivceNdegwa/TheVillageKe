'use client';

import { useTexture } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

// The room behind the page. Each section names an interior photo; when you reach it the
// backdrop dissolves into that view with a soft, drifting edge, the way light moves across
// the dining room through the day. The photo keeps a slow drift so the room feels alive.
const vertex = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const fragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uA; uniform sampler2D uB;
  uniform vec2 uRes; uniform vec2 uSizeA; uniform vec2 uSizeB;
  uniform float uMix; uniform float uTime; uniform float uDrift;
  varying vec2 vUv;
  vec2 cover(vec2 uv, vec2 img, float zoom, vec2 shift){
    float rs = uRes.x / uRes.y, ri = img.x / img.y;
    vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
    return (uv - 0.5) * s / zoom + 0.5 + shift;
  }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  void main(){
    vec2 drift = vec2(sin(uTime * 0.05) * 0.01, uDrift * 0.03);
    float n = noise(vUv * 3.0 + uTime * 0.05) * 0.6 + noise(vUv * 9.0) * 0.4;
    // the new view washes in from the bottom-left, with a soft, uneven edge
    float edge = smoothstep(uMix * 1.6 - 0.4, uMix * 1.6 - 0.1, n * 0.6 + (1.0 - vUv.y) * 0.25 + (1.0 - vUv.x) * 0.15);
    vec4 a = texture2D(uA, cover(vUv, uSizeA, 1.06 + uMix * 0.04, drift));
    vec4 b = texture2D(uB, cover(vUv, uSizeB, 1.1 - uMix * 0.04, drift));
    vec3 col = mix(b.rgb, a.rgb, edge);
    // dim and warm it so the cards in front read first
    col = col * 0.62 + vec3(0.03, 0.025, 0.015);
    float vig = smoothstep(1.2, 0.35, length(vUv - 0.5));
    gl_FragColor = vec4(col * mix(0.55, 1.0, vig), 1.0);
  }
`;

function Room({ photos, current }: { photos: string[]; current: React.MutableRefObject<string> }) {
  const textures = useTexture(photos.map((p) => `/img/${p}.webp`));
  const map = useMemo(() => Object.fromEntries(photos.map((p, i) => [p, textures[i]])), [photos, textures]);
  textures.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; });
  const { size, invalidate } = useThree();
  // draw only when something changes: a new room, or the page scrolling (for the slow drift)
  useEffect(() => {
    const on = () => invalidate();
    addEventListener('scroll', on, { passive: true });
    const iv = setInterval(() => { if (current.current !== state.current.to || state.current.k < 1) invalidate(); }, 100);
    return () => { removeEventListener('scroll', on); clearInterval(iv); };
  }, [invalidate, current]);
  const state = useRef({ from: current.current, to: current.current, k: 1 });
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uA: { value: null }, uB: { value: null }, uRes: { value: new THREE.Vector2(1, 1) },
      uSizeA: { value: new THREE.Vector2(1, 1) }, uSizeB: { value: new THREE.Vector2(1, 1) },
      uMix: { value: 1 }, uTime: { value: 0 }, uDrift: { value: 0 },
    },
  }), []);

  useFrame((st, dt) => {
    const s = state.current;
    if (current.current !== s.to) state.current = { from: s.to, to: current.current, k: 0 };
    const now = state.current;
    now.k = Math.min(1, now.k + Math.min(dt, 0.05) / 1.8);
    if (now.k < 1) invalidate();
    const a = map[now.from] ?? textures[0];
    const b = map[now.to] ?? textures[0];
    const u = mat.uniforms;
    u.uA.value = a;
    u.uB.value = b;
    const ia = a.image as HTMLImageElement, ib = b.image as HTMLImageElement;
    (u.uSizeA.value as THREE.Vector2).set(ia?.width || 1, ia?.height || 1);
    (u.uSizeB.value as THREE.Vector2).set(ib?.width || 1, ib?.height || 1);
    (u.uRes.value as THREE.Vector2).set(size.width, size.height);
    u.uMix.value = 1 - Math.pow(1 - now.k, 3);
    u.uTime.value = st.clock.elapsedTime;
    u.uDrift.value = scrollY / Math.max(1, document.body.scrollHeight - innerHeight);
  });

  return <mesh frustumCulled={false}><planeGeometry args={[2, 2]} /><primitive object={mat} attach="material" /></mesh>;
}

export default function Backdrop({ photos, current }: { photos: string[]; current: React.MutableRefObject<string> }) {
  const ok = useRef(true);
  useEffect(() => { ok.current = !matchMedia('(prefers-reduced-motion: reduce)').matches; }, []);
  return (
    <Canvas dpr={[1, 1.25]} gl={{ antialias: false, alpha: false, powerPreference: 'low-power' }} frameloop="demand">
      <Suspense fallback={null}><Room photos={photos} current={current} /></Suspense>
    </Canvas>
  );
}
