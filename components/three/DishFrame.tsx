'use client';

import { useTexture } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';

// The real photograph of each dish, full frame. Moving the mouse shifts the dish against its
// background a little, as if leaning in over the table (depth taken from the photo's own
// light and shadow). Changing dish, the next photo rises in behind a soft, uneven edge with a
// warm sweep of light, like a plate coming under the pass lamp.
const vertex = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const fragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uA; uniform sampler2D uB;
  uniform vec2 uRes; uniform vec2 uSizeA; uniform vec2 uSizeB;
  uniform float uMix; uniform vec2 uPointer; uniform float uTime;
  varying vec2 vUv;
  vec2 cover(vec2 uv, vec2 img, float zoom){
    float rs = uRes.x / uRes.y, ri = img.x / img.y;
    vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
    return (uv - 0.5) * s / zoom + 0.5;
  }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  vec3 sampleDepth(sampler2D t, vec2 uv, float k){
    // brighter parts (the food, catching the light) move a touch more than the table
    float lum = dot(texture2D(t, uv).rgb, vec3(0.299, 0.587, 0.114));
    return texture2D(t, uv + uPointer * (0.006 + lum * 0.012) * k).rgb;
  }
  void main(){
    float n = noise(vUv * 4.0 + uTime * 0.03) * 0.5 + noise(vUv * 11.0) * 0.5;
    float front = uMix * 1.5 - 0.25;
    float edge = smoothstep(front - 0.15, front + 0.02, (1.0 - vUv.y) * 0.85 + n * 0.3);
    vec3 a = sampleDepth(uA, cover(vUv, uSizeA, 1.04 + uMix * 0.05), 1.0);
    vec3 b = sampleDepth(uB, cover(vUv, uSizeB, 1.12 - uMix * 0.08), 1.0);
    vec3 col = mix(b, a, edge);
    // a warm light sweeping just ahead of the edge
    float sweep = exp(-pow(((1.0 - vUv.y) * 0.85 + n * 0.3 - front) * 9.0, 2.0)) * (1.0 - uMix) * uMix * 4.0;
    col += vec3(1.0, 0.82, 0.55) * sweep * 0.35;
    float vig = smoothstep(1.15, 0.35, length((vUv - 0.5) * vec2(1.0, 1.1)));
    gl_FragColor = vec4(col * mix(0.86, 1.04, vig), 1.0);
  }
`;

function Frame({ photos, index }: { photos: string[]; index: number }) {
  const textures = useTexture(photos.map((p) => `/img/${p}.webp`));
  textures.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; });
  const { size } = useThree();
  const state = useRef({ from: index, to: index, k: 1 });
  const pointer = useRef(new THREE.Vector2());
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uA: { value: null }, uB: { value: null }, uRes: { value: new THREE.Vector2(1, 1) },
      uSizeA: { value: new THREE.Vector2(1, 1) }, uSizeB: { value: new THREE.Vector2(1, 1) },
      uMix: { value: 1 }, uPointer: { value: new THREE.Vector2() }, uTime: { value: 0 },
    },
  }), []);

  useFrame((st, dt) => {
    if (index !== state.current.to) state.current = { from: state.current.to, to: index, k: 0 };
    const s = state.current;
    s.k = Math.min(1, s.k + dt / 1.3);
    const a = textures[s.from], b = textures[s.to];
    const u = mat.uniforms;
    u.uA.value = a; u.uB.value = b;
    const ia = a.image as HTMLImageElement, ib = b.image as HTMLImageElement;
    (u.uSizeA.value as THREE.Vector2).set(ia?.width || 1, ia?.height || 1);
    (u.uSizeB.value as THREE.Vector2).set(ib?.width || 1, ib?.height || 1);
    (u.uRes.value as THREE.Vector2).set(size.width, size.height);
    u.uMix.value = 1 - Math.pow(1 - s.k, 3);
    pointer.current.lerp(st.pointer, Math.min(1, dt * 4));
    (u.uPointer.value as THREE.Vector2).copy(pointer.current);
    u.uTime.value = st.clock.elapsedTime;
  });

  return <mesh frustumCulled={false}><planeGeometry args={[2, 2]} /><primitive object={mat} attach="material" /></mesh>;
}

export default function DishFrame({ photos, index, active }: { photos: string[]; index: number; active: boolean }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.75]} gl={{ antialias: false, alpha: false }} eventSource={typeof document !== 'undefined' ? document.body : undefined} eventPrefix="client">
      <Suspense fallback={null}><Frame photos={photos} index={index} /></Suspense>
    </Canvas>
  );
}
