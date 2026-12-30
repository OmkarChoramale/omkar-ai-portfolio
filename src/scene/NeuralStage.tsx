import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SceneMode, ThemePreset } from '../data/portfolio';
import { createFuturisticCity } from './cityBuilder';

interface NeuralStageProps {
  theme: ThemePreset;
  sceneMode: SceneMode;
  scrollProgressRef: React.MutableRefObject<number>;
}

const CORE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vNoise;

  // Compact 3D sin-hash displacement for smooth organic liquid-metal core
  float wave(vec3 p, float t) {
    float a = sin(p.x * 2.4 + t * 0.9) * cos(p.y * 2.2 - t * 0.7);
    float b = sin(p.z * 2.8 + t * 0.65) * cos(p.x * 1.9 + p.z * 1.4 - t * 0.5);
    return (a + b) * 0.5;
  }

  void main() {
    float n = wave(position, uTime);
    float amp = 0.085 + sin(uScroll * 6.2831) * 0.03;
    vec3 displaced = position + normal * n * amp;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = -mvPos.xyz;
    vNoise = n;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_FRAGMENT = /* glsl */ `
  uniform vec3 uAccent;
  uniform vec3 uAccent2;
  uniform vec3 uAccent3;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vNoise;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.8);
    float scan = 0.5 + 0.5 * sin(vViewPos.y * 12.0 - uTime * 2.2);

    vec3 baseCol = vec3(0.02, 0.035, 0.065);
    vec3 rimCol = mix(uAccent, uAccent3, smoothstep(-0.5, 0.6, vNoise));
    rimCol = mix(rimCol, uAccent2, fresnel * 0.35 * (0.5 + 0.5 * sin(uTime * 0.7)));

    vec3 color = baseCol + rimCol * fresnel * 1.35 + uAccent * scan * 0.045;
    float alpha = 0.42 + fresnel * 0.56;
    gl_FragColor = vec4(color, alpha);
  }
`;

const PARTICLE_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vPhase;

  void main() {
    vPhase = aPhase;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float pulse = 0.72 + 0.28 * sin(uTime * 1.8 + aPhase * 12.0);
    gl_PointSize = aSize * uPixelRatio * pulse * (240.0 / max(-mvPos.z, 1.2));
    vAlpha = clamp(1.0 - (-mvPos.z / 28.0), 0.14, 0.92) * pulse;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  uniform vec3 uAccent;
  uniform vec3 uAccent2;
  uniform vec3 uAccent3;
  varying float vAlpha;
  varying float vPhase;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    vec3 col = vPhase > 0.82 ? uAccent2 : (vPhase > 0.48 ? uAccent3 : uAccent);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function NeuralStage({ theme, sceneMode, scrollProgressRef }: NeuralStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  const modeRef = useRef<SceneMode>(sceneMode);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    modeRef.current = sceneMode;
  }, [sceneMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05070b, 0.052);

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0.2, 8.2);

    const root = new THREE.Group();
    scene.add(root);

    // Advanced Futuristic Colorful Live 3D City
    const city = createFuturisticCity();
    city.group.visible = modeRef.current === 'city';
    scene.add(city.group);

    // Theme colors (smoothly lerped inside animation loop)
    const cAccent = new THREE.Color(themeRef.current.accentHex);
    const cAccent2 = new THREE.Color(themeRef.current.accent2Hex);
    const cAccent3 = new THREE.Color(themeRef.current.accent3Hex);

    // 1. Organic Fresnel AI Core
    const coreGroup = new THREE.Group();
    root.add(coreGroup);

    const coreGeo = new THREE.IcosahedronGeometry(1.48, 32);
    const coreUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uAccent: { value: cAccent.clone() },
      uAccent2: { value: cAccent2.clone() },
      uAccent3: { value: cAccent3.clone() },
    };
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX,
      fragmentShader: CORE_FRAGMENT,
      uniforms: coreUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    // Geodesic wireframe lattice
    const latticeGeo = new THREE.IcosahedronGeometry(1.88, 2);
    const wireGeo = new THREE.WireframeGeometry(latticeGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: cAccent.clone(),
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
    });
    const wireMesh = new THREE.LineSegments(wireGeo, wireMat);
    coreGroup.add(wireMesh);

    // Outer crystalline halo
    const outerGeo = new THREE.IcosahedronGeometry(2.38, 1);
    const outerWireGeo = new THREE.EdgesGeometry(outerGeo);
    const outerWireMat = new THREE.LineBasicMaterial({
      color: cAccent3.clone(),
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
    });
    const outerWire = new THREE.LineSegments(outerWireGeo, outerWireMat);
    coreGroup.add(outerWire);

    // Precision orbital telemetry rings
    const ring1Geo = new THREE.TorusGeometry(2.85, 0.012, 8, 160);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: cAccent.clone(),
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI * 0.42;
    coreGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(3.32, 0.009, 8, 160);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: cAccent2.clone(),
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(Math.PI * 0.28, Math.PI * 0.25, 0);
    coreGroup.add(ring2);

    const ring3Geo = new THREE.TorusGeometry(3.9, 0.007, 8, 160);
    const ring3Mat = new THREE.MeshBasicMaterial({
      color: cAccent3.clone(),
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
    });
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3.rotation.set(Math.PI * 0.56, -Math.PI * 0.18, 0);
    coreGroup.add(ring3);

    // Orbital beacon nodes
    const beaconGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const beaconMat = new THREE.MeshBasicMaterial({ color: cAccent2.clone() });
    const beacons: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(beaconGeo, beaconMat);
      coreGroup.add(m);
      beacons.push(m);
    }

    // 2. Perspective Horizon Grid (subtle spatial floor for mid-chapters)
    const gridHelper = new THREE.GridHelper(48, 36, cAccent.getHex(), 0x162238);
    gridHelper.position.set(0, -4.4, -2);
    const gridMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
    gridMats.forEach((gm) => {
      gm.transparent = true;
      gm.opacity = 0.18;
    });
    scene.add(gridHelper);

    // 3. Morphing 1,500-node Neural Particle Field (4 scroll formations)
    const COUNT = 1500;
    const posCurrent = new Float32Array(COUNT * 3);
    const fSphere = new Float32Array(COUNT * 3);
    const fTensor = new Float32Array(COUNT * 3);
    const fHelix = new Float32Array(COUNT * 3);
    const fGalaxy = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    const phases = new Float32Array(COUNT);

    // Deterministic pseudo-random helper
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      phases[i] = rand();
      sizes[i] = 0.11 + rand() * 0.24;

      // Formation 0: Neural Sphere Cloud
      const u = rand();
      const v = rand();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = 2.6 + rand() * 4.4;
      fSphere[i3] = r * Math.sin(phi) * Math.cos(theta);
      fSphere[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      fSphere[i3 + 2] = r * Math.cos(phi);

      // Formation 1: Multi-Layer Transformer Tensor Planes (4 stacked attention sheets)
      const layer = i % 4;
      const perLayer = Math.ceil(COUNT / 4);
      const idxInLayer = Math.floor(i / 4);
      const side = Math.ceil(Math.sqrt(perLayer));
      const gx = (idxInLayer % side) / (side - 1) - 0.5;
      const gz = Math.floor(idxInLayer / side) / (side - 1) - 0.5;
      fTensor[i3] = gx * 11.5;
      fTensor[i3 + 1] = (layer - 1.5) * 1.45 + Math.sin(gx * 5 + layer) * 0.18;
      fTensor[i3 + 2] = gz * 8.5 - 1.0;

      // Formation 2: Double-Helix Data Conduit (LLM & microservices pipeline)
      const tH = (i / COUNT) * Math.PI * 10 - Math.PI * 5;
      const strand = i % 2 === 0 ? 0 : Math.PI;
      const hr = 2.25 + (rand() - 0.5) * 0.7;
      fHelix[i3] = Math.cos(tH + strand) * hr + (rand() - 0.5) * 0.25;
      fHelix[i3 + 1] = (i / COUNT - 0.5) * 12.5;
      fHelix[i3 + 2] = Math.sin(tH + strand) * hr - 0.8;

      // Formation 3: Wide Orbital Constellation Galaxy
      const arm = i % 3;
      const gr = 1.6 + Math.pow(rand(), 0.72) * 9.5;
      const gAng = (arm * Math.PI * 2) / 3 + gr * 0.42 + (rand() - 0.5) * 0.85;
      fGalaxy[i3] = Math.cos(gAng) * gr;
      fGalaxy[i3 + 1] = (rand() - 0.5) * (2.6 / (0.4 + gr * 0.2));
      fGalaxy[i3 + 2] = Math.sin(gAng) * gr - 1.2;

      posCurrent[i3] = fSphere[i3];
      posCurrent[i3 + 1] = fSphere[i3 + 1];
      posCurrent[i3 + 2] = fSphere[i3 + 2];
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(posCurrent, 3));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    pGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const pUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uAccent: { value: cAccent.clone() },
      uAccent2: { value: cAccent2.clone() },
      uAccent3: { value: cAccent3.clone() },
    };

    const pMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      uniforms: pUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(pGeo, pMat);
    root.add(points);

    // Mouse tracking for subtle spatial parallax
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      mouse.ty = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // ResizeObserver for crisp responsive viewport
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const targetAccent = new THREE.Color();
    const targetAccent2 = new THREE.Color();
    const targetAccent3 = new THREE.Color();
    const clock = new THREE.Clock();
    let smoothScroll = 0;
    let rafId = 0;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = isReduced ? 0.5 : clock.getElapsedTime();
      const m = modeRef.current;
      const isCity = m === 'city';
      city.group.visible = isCity;
      root.visible = !isCity;

      if (isCity) {
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.setHex(0x070616);
          scene.fog.density = 0.017;
        }
        city.update(t, scrollProgressRef.current, mouse.x, mouse.y, cAccent, cAccent2, cAccent3);
        const targetCamX = mouse.x * 1.4;
        const targetCamY = 1.6 + scrollProgressRef.current * 4.2 + mouse.y * 0.85;
        const targetCamZ = 14.5 - scrollProgressRef.current * 2.5;
        camera.position.x += (targetCamX - camera.position.x) * 0.045;
        camera.position.y += (targetCamY - camera.position.y) * 0.045;
        camera.position.z += (targetCamZ - camera.position.z) * 0.045;
        camera.lookAt(mouse.x * 0.6, 1.4 + scrollProgressRef.current * 1.6, -24);
        renderer.render(scene, camera);
        return;
      }

      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(0x05070b);
        scene.fog.density = 0.052;
      }

      const targetProgress =
        m === 'sphere' ? 0.0 :
        m === 'tensor' ? 0.40 :
        m === 'helix' ? 0.68 :
        m === 'galaxy' ? 0.96 :
        scrollProgressRef.current;
      smoothScroll += (targetProgress - smoothScroll) * 0.065;
      mouse.x += (mouse.tx - mouse.x) * 0.045;
      mouse.y += (mouse.ty - mouse.y) * 0.045;

      // Smoothly transition theme colors in 3D shaders & wireframes
      targetAccent.set(themeRef.current.accentHex);
      targetAccent2.set(themeRef.current.accent2Hex);
      targetAccent3.set(themeRef.current.accent3Hex);
      cAccent.lerp(targetAccent, 0.06);
      cAccent2.lerp(targetAccent2, 0.06);
      cAccent3.lerp(targetAccent3, 0.06);

      coreUniforms.uTime.value = t;
      coreUniforms.uScroll.value = smoothScroll;
      coreUniforms.uAccent.value.copy(cAccent);
      coreUniforms.uAccent2.value.copy(cAccent2);
      coreUniforms.uAccent3.value.copy(cAccent3);

      pUniforms.uTime.value = t;
      pUniforms.uAccent.value.copy(cAccent);
      pUniforms.uAccent2.value.copy(cAccent2);
      pUniforms.uAccent3.value.copy(cAccent3);

      wireMat.color.copy(cAccent);
      outerWireMat.color.copy(cAccent3);
      ring1Mat.color.copy(cAccent);
      ring2Mat.color.copy(cAccent2);
      ring3Mat.color.copy(cAccent3);
      beaconMat.color.copy(cAccent2);

      // Morph particles between 4 scroll formations
      const wTensor = smoothstep(0.16, 0.34, smoothScroll) * (1 - smoothstep(0.46, 0.62, smoothScroll));
      const wHelix = smoothstep(0.46, 0.62, smoothScroll) * (1 - smoothstep(0.74, 0.88, smoothScroll));
      const wGalaxy = smoothstep(0.74, 0.9, smoothScroll);
      const wSphere = Math.max(0, 1 - wTensor - wHelix - wGalaxy);

      const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3;
        const drift = Math.sin(t * 0.55 + phases[i] * 18.0) * 0.08;
        arr[i3] =
          fSphere[i3] * wSphere +
          fTensor[i3] * wTensor +
          fHelix[i3] * wHelix +
          fGalaxy[i3] * wGalaxy;
        arr[i3 + 1] =
          fSphere[i3 + 1] * wSphere +
          fTensor[i3 + 1] * wTensor +
          fHelix[i3 + 1] * wHelix +
          fGalaxy[i3 + 1] * wGalaxy +
          drift;
        arr[i3 + 2] =
          fSphere[i3 + 2] * wSphere +
          fTensor[i3 + 2] * wTensor +
          fHelix[i3 + 2] * wHelix +
          fGalaxy[i3 + 2] * wGalaxy;
      }
      posAttr.needsUpdate = true;

      // Scroll-choreographed core position, scale & rotation (sits gently behind hero diorama)
      const isHero = 1 - smoothstep(0.0, 0.25, smoothScroll);
      const shiftX = Math.sin(smoothScroll * Math.PI * 2.0) * 2.25;
      coreGroup.position.x = (window.innerWidth > 900 ? 2.45 * isHero + shiftX * (1 - isHero) : 0);
      coreGroup.position.y = Math.sin(t * 0.5) * 0.16 + (smoothScroll - 0.5) * -0.9;
      const coreScale = 0.68 + isHero * 0.26 + wGalaxy * 0.15 - wTensor * 0.24 - wHelix * 0.22;
      coreGroup.scale.setScalar(Math.max(coreScale, 0.42));

      coreMesh.rotation.y = t * 0.16 + smoothScroll * Math.PI * 2.2;
      coreMesh.rotation.x = t * 0.09 + mouse.y * 0.22;
      wireMesh.rotation.y = -t * 0.12 - smoothScroll * 1.4;
      wireMesh.rotation.z = t * 0.07;
      outerWire.rotation.y = t * 0.07;
      outerWire.rotation.x = -t * 0.05;

      ring1.rotation.z = t * 0.24 + smoothScroll * 3.0;
      ring2.rotation.z = -t * 0.18 - smoothScroll * 2.2;
      ring3.rotation.y = t * 0.14;

      // Orbiting telemetry beacons
      for (let i = 0; i < beacons.length; i++) {
        const ang = t * (0.45 + (i % 3) * 0.14) + (i * Math.PI * 2) / beacons.length;
        const rad = i % 2 === 0 ? 2.85 : 3.32;
        beacons[i].position.set(
          Math.cos(ang) * rad,
          Math.sin(ang * 1.2) * (i % 2 === 0 ? 1.15 : 1.55),
          Math.sin(ang) * rad * 0.75
        );
      }

      // Gentle global particle rotation
      points.rotation.y = t * 0.045 + smoothScroll * 1.1 + mouse.x * 0.12;
      points.rotation.x = mouse.y * 0.08 + wTensor * 0.22 + wGalaxy * 0.48;

      // Horizon grid glides in during middle sections
      const gridAlpha = 0.06 + wTensor * 0.18 + wHelix * 0.1;
      gridMats.forEach((gm) => {
        gm.opacity = gridAlpha;
      });
      gridHelper.position.z = ((t * 0.8 + smoothScroll * 18) % 2.66) - 2.0;

      // Camera choreography
      const camZ = 8.4 - wHelix * 0.9 + wGalaxy * 1.6;
      const camY = 0.25 + wTensor * 1.65 + wGalaxy * 2.1 + mouse.y * 0.45;
      const camX = mouse.x * 0.65 - shiftX * 0.22;
      camera.position.x += (camX - camera.position.x) * 0.04;
      camera.position.y += (camY - camera.position.y) * 0.04;
      camera.position.z += (camZ - camera.position.z) * 0.04;
      camera.lookAt(0, (smoothScroll - 0.5) * -0.35, -0.5);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      ro.disconnect();
      coreGeo.dispose();
      coreMat.dispose();
      latticeGeo.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      outerGeo.dispose();
      outerWireGeo.dispose();
      outerWireMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      ring3Geo.dispose();
      ring3Mat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      city.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (webglFailed) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 72% 38%, rgba(var(--accent-rgb), 0.16), transparent 42%), radial-gradient(circle at 24% 78%, rgba(var(--accent3-rgb), 0.14), transparent 45%), #05070b',
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
    />
  );
}
