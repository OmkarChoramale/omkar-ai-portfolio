import * as THREE from 'three';

export interface CityController {
  group: THREE.Group;
  update: (
    time: number,
    scroll: number,
    mouseX: number,
    mouseY: number,
    c1: THREE.Color,
    c2: THREE.Color,
    c3: THREE.Color
  ) => void;
  dispose: () => void;
}

const BUILDING_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vColor;

  void main() {
    vUv = uv;
    vNormal = normalize(mat3(modelMatrix) * normal);
    #ifdef USE_INSTANCING_COLOR
      vColor = instanceColor;
    #else
      vColor = vec3(0.13, 0.95, 0.82);
    #endif
    vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const BUILDING_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uFogColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vColor;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    // Roof face: sleek obsidian cap with glowing rim
    if (vNormal.y > 0.6) {
      float edge = max(abs(vUv.x - 0.5), abs(vUv.y - 0.5));
      float rim = smoothstep(0.42, 0.49, edge);
      vec3 roofCol = vec3(0.03, 0.04, 0.08) + vColor * rim * 1.15;
      float d = length(vWorldPos.xz);
      float fog = smoothstep(22.0, 74.0, d);
      gl_FragColor = vec4(mix(roofCol, uFogColor, fog), uOpacity);
      return;
    }

    // Side facades: crisp animated futuristic neon window matrix + vertical light strips
    float cols = 8.0;
    float rows = 28.0;
    vec2 grid = vec2(vUv.x * cols, vUv.y * rows);
    vec2 cell = floor(grid);
    vec2 f = fract(grid);

    float seed = hash(cell + floor(vWorldPos.x * 0.37) + floor(vWorldPos.z * 0.19));
    float lit = step(0.46, seed);
    float twinkle = 0.72 + 0.28 * sin(uTime * (0.6 + seed * 2.4) + seed * 40.0);

    float winX = smoothstep(0.14, 0.22, f.x) * (1.0 - smoothstep(0.78, 0.86, f.x));
    float winY = smoothstep(0.24, 0.34, f.y) * (1.0 - smoothstep(0.70, 0.82, f.y));
    float winMask = winX * winY * lit * twinkle;

    // Glowing architectural vertical edge neon strip
    float edgeStrip = smoothstep(0.45, 0.495, abs(vUv.x - 0.5)) * 1.25;
    // Glowing top crown band
    float crown = smoothstep(0.92, 0.985, vUv.y) * 1.4;
    // Moving horizontal data scan band
    float band = smoothstep(0.985, 1.0, sin(vUv.y * 14.0 - uTime * 1.6 + seed * 6.0));

    // Base dark metallic obsidian facade
    vec3 base = vec3(0.025, 0.032, 0.068);
    // Warm-cool gradient tint up the tower
    vec3 towerGlow = mix(vColor, vec3(1.0, 0.72, 0.32), smoothstep(0.65, 1.0, seed) * 0.65);

    vec3 col = base
      + towerGlow * winMask * 0.92
      + vColor * (edgeStrip * 0.55 + crown * 0.85 + band * 0.35);

    // Subtle distance fade into colorful horizon haze
    float dist = max(abs(vWorldPos.z + 18.0), length(vWorldPos.xz) * 0.72);
    float fog = smoothstep(26.0, 74.0, dist);
    col = mix(col, uFogColor, fog);

    gl_FragColor = vec4(col, uOpacity * (1.0 - fog * 0.4));
  }
`;

const HIGHWAY_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const HIGHWAY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uAccent;
  uniform vec3 uAccent2;
  uniform vec3 uAccent3;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 p = vWorldPos.xz;
    // Perspective neon grid streets (WebGL1/2 safe, zero derivative extension needed)
    vec2 uvGrid = abs(fract(vec2(p.x * 0.34, p.y * 0.24 - uTime * 0.85) - 0.5) - 0.5);
    float lineX = 1.0 - smoothstep(0.015, 0.055, uvGrid.x);
    float lineY = 1.0 - smoothstep(0.015, 0.055, uvGrid.y);
    float gridLine = max(lineX, lineY);

    // Glowing central cyber-highway strips
    float lane1 = smoothstep(0.32, 0.04, abs(abs(p.x) - 1.1));
    float lane2 = smoothstep(0.28, 0.04, abs(abs(p.x) - 3.6));
    float centerPulse = smoothstep(0.22, 0.02, abs(p.x)) * (0.55 + 0.45 * sin(p.y * 0.65 - uTime * 4.2));

    // Sweeping colorful horizon pulse wave
    float wave = smoothstep(0.95, 1.0, sin(p.y * 0.14 - uTime * 1.4));

    float dist = length(p * vec2(0.8, 0.52));
    float fade = 1.0 - smoothstep(10.0, 52.0, dist);

    vec3 gridCol = mix(uAccent3, uAccent, smoothstep(-14.0, 14.0, p.x));
    vec3 col = gridCol * gridLine * 0.35
      + uAccent * lane1 * 0.85
      + uAccent2 * lane2 * 0.65
      + vec3(1.0, 0.32, 0.68) * centerPulse * 0.65
      + uAccent * wave * 0.35;

    float alpha = clamp((gridLine * 0.32 + lane1 * 0.5 + lane2 * 0.42 + centerPulse * 0.45 + wave * 0.25) * fade, 0.0, 0.92);
    gl_FragColor = vec4(col, alpha * uOpacity);
  }
`;

const PALETTE_HEX = [
  0x22f3d1, // Electric Cyan
  0xff44aa, // Hot Neon Magenta
  0xffb648, // Solar Amber Gold
  0x7c6cff, // Ultraviolet Indigo
  0x3ba8ff, // Cyber Sky Blue
  0x4ade80, // Neo Mint Emerald
];

export function createFuturisticCity(): CityController {
  const group = new THREE.Group();
  group.position.set(0, -1.6, 0);

  // Deterministic RNG so skyline stays architectural and crisp
  let seed = 88421;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // 1. Procedural Skyscrapers (InstancedMesh with custom animated neon window shader)
  const B_COUNT = 220;
  const bGeo = new THREE.BoxGeometry(1, 1, 1);
  const bUniforms = {
    uTime: { value: 0 },
    uFogColor: { value: new THREE.Color(0x0b0820) },
    uOpacity: { value: 1.0 },
  };
  const bMat = new THREE.ShaderMaterial({
    vertexShader: BUILDING_VERT,
    fragmentShader: BUILDING_FRAG,
    uniforms: bUniforms,
    transparent: true,
    depthWrite: true,
  });

  const buildings = new THREE.InstancedMesh(bGeo, bMat, B_COUNT);
  const bData: { x: number; z: number; w: number; h: number; d: number; speed: number }[] = [];
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < B_COUNT; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    // Keep wide dramatic fly-through avenue open down the center (|x| >= 6.8)
    const lane = Math.pow(rand(), 0.78);
    const x = side * (6.8 + lane * 30.0);
    const z = -66 + rand() * 88;
    const w = 1.6 + rand() * 2.8;
    const d = 1.6 + rand() * 2.8;
    const distFromCenter = Math.abs(x);
    const h = 4.2 + rand() * (13.0 + distFromCenter * 0.48);
    bData.push({ x, z, w, h, d, speed: 1.0 });

    dummy.position.set(x, h * 0.5 - 4.2, z);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    buildings.setMatrixAt(i, dummy.matrix);

    color.setHex(PALETTE_HEX[Math.floor(rand() * PALETTE_HEX.length)]);
    buildings.setColorAt(i, color);
  }
  buildings.instanceMatrix.needsUpdate = true;
  if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true;
  group.add(buildings);

  // 2. Rooftop Neon Spires / Glowing Beacons
  const S_COUNT = 80;
  const sGeo = new THREE.BoxGeometry(0.14, 1, 0.14);
  const sMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
  });
  const spires = new THREE.InstancedMesh(sGeo, sMat, S_COUNT);
  const spireIdx: number[] = [];
  for (let i = 0; i < S_COUNT; i++) {
    const bi = i * 2;
    spireIdx.push(bi);
    color.setHex(PALETTE_HEX[i % PALETTE_HEX.length]);
    spires.setColorAt(i, color);
  }
  if (spires.instanceColor) spires.instanceColor.needsUpdate = true;
  group.add(spires);

  // 3. Glowing Reflective Cyber-Highway Floor
  const hGeo = new THREE.PlaneGeometry(110, 120, 1, 1);
  const hUniforms = {
    uTime: { value: 0 },
    uAccent: { value: new THREE.Color(0x22f3d1) },
    uAccent2: { value: new THREE.Color(0xffb648) },
    uAccent3: { value: new THREE.Color(0xff44aa) },
    uOpacity: { value: 1.0 },
  };
  const hMat = new THREE.ShaderMaterial({
    vertexShader: HIGHWAY_VERT,
    fragmentShader: HIGHWAY_FRAG,
    uniforms: hUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const highway = new THREE.Mesh(hGeo, hMat);
  highway.rotation.x = -Math.PI * 0.5;
  highway.position.set(0, -4.18, -14);
  group.add(highway);

  // 4. Moving Flying Traffic Speeders + Colorful Light Trails
  const T_COUNT = 130;
  const tGeo = new THREE.BoxGeometry(0.14, 0.08, 2.2);
  const tMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
  });
  const traffic = new THREE.InstancedMesh(tGeo, tMat, T_COUNT);
  const tData: { x: number; y: number; z: number; v: number; len: number }[] = [];
  for (let i = 0; i < T_COUNT; i++) {
    const dir = rand() > 0.5 ? 1 : -1;
    const x = (rand() - 0.5) * 44;
    const y = -2.2 + rand() * 14.5;
    const z = -66 + rand() * 88;
    const v = dir * (9.5 + rand() * 14.0);
    const len = 0.8 + rand() * 1.9;
    tData.push({ x, y, z, v, len });
    color.setHex(dir > 0 ? PALETTE_HEX[(i * 2) % PALETTE_HEX.length] : [0xff44aa, 0xffb648, 0x3ba8ff][i % 3]);
    traffic.setColorAt(i, color);
  }
  if (traffic.instanceColor) traffic.instanceColor.needsUpdate = true;
  group.add(traffic);

  // 5. Giant Futuristic Orbital Sky-Gates / Holographic Rings framing the horizon
  const skyRingGroup = new THREE.Group();
  skyRingGroup.position.set(0, 6.8, -36);
  group.add(skyRingGroup);

  const ringGeos: THREE.TorusGeometry[] = [];
  const ringMats: THREE.MeshBasicMaterial[] = [];
  const ringSpecs = [
    { r: 12.5, t: 0.14, c: 0x22f3d1, op: 0.58 },
    { r: 15.2, t: 0.11, c: 0xff44aa, op: 0.45 },
    { r: 18.4, t: 0.08, c: 0xffb648, op: 0.36 },
  ];
  const skyRings = ringSpecs.map((spec, idx) => {
    const rg = new THREE.TorusGeometry(spec.r, spec.t, 10, 140);
    const rm = new THREE.MeshBasicMaterial({
      color: spec.c,
      transparent: true,
      opacity: spec.op,
      blending: THREE.AdditiveBlending,
    });
    ringGeos.push(rg);
    ringMats.push(rm);
    const m = new THREE.Mesh(rg, rm);
    m.position.z = -idx * 2.5;
    skyRingGroup.add(m);
    return m;
  });

  // 6. Floating Colorful City Data Embers / Neon Rain
  const E_COUNT = 520;
  const ePos = new Float32Array(E_COUNT * 3);
  const eCol = new Float32Array(E_COUNT * 3);
  const eSpeed = new Float32Array(E_COUNT);
  for (let i = 0; i < E_COUNT; i++) {
    ePos[i * 3] = (rand() - 0.5) * 60;
    ePos[i * 3 + 1] = -3.8 + rand() * 20;
    ePos[i * 3 + 2] = -60 + rand() * 82;
    eSpeed[i] = 0.8 + rand() * 2.4;
    color.setHex(PALETTE_HEX[i % PALETTE_HEX.length]);
    eCol[i * 3] = color.r;
    eCol[i * 3 + 1] = color.g;
    eCol[i * 3 + 2] = color.b;
  }
  const eGeo = new THREE.BufferGeometry();
  eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
  eGeo.setAttribute('color', new THREE.BufferAttribute(eCol, 3));
  const eMat = new THREE.PointsMaterial({
    size: 0.22,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const embers = new THREE.Points(eGeo, eMat);
  group.add(embers);

  let prevTime = 0;
  const update = (
    time: number,
    scroll: number,
    mouseX: number,
    mouseY: number,
    c1: THREE.Color,
    c2: THREE.Color,
    c3: THREE.Color
  ) => {
    const dt = Math.min(0.05, Math.max(0.001, time - prevTime));
    prevTime = time;

    const flySpeed = 4.6 + scroll * 5.2;

    bUniforms.uTime.value = time;
    bUniforms.uFogColor.value.set(0x070616).lerp(c3, 0.14);

    hUniforms.uTime.value = time;
    hUniforms.uAccent.value.copy(c1);
    hUniforms.uAccent2.value.copy(c2);
    hUniforms.uAccent3.value.copy(c3);

    // Move skyscrapers endlessly toward the viewer (smooth loop)
    for (let i = 0; i < B_COUNT; i++) {
      const b = bData[i];
      b.z += flySpeed * dt;
      if (b.z > 22) b.z -= 88;
      dummy.position.set(b.x, b.h * 0.5 - 4.2, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      buildings.setMatrixAt(i, dummy.matrix);
    }
    buildings.instanceMatrix.needsUpdate = true;

    // Rooftop spires follow their parent tower
    for (let i = 0; i < S_COUNT; i++) {
      const b = bData[spireIdx[i]];
      const sh = 1.6 + (i % 4) * 0.9;
      dummy.position.set(b.x, b.h - 4.2 + sh * 0.5, b.z);
      dummy.scale.set(1, sh, 1);
      dummy.updateMatrix();
      spires.setMatrixAt(i, dummy.matrix);
    }
    spires.instanceMatrix.needsUpdate = true;

    // Aerial traffic lanes zipping continuously
    for (let i = 0; i < T_COUNT; i++) {
      const tr = tData[i];
      tr.z += tr.v * dt;
      if (tr.z > 24) tr.z -= 88;
      if (tr.z < -64) tr.z += 88;
      dummy.position.set(tr.x, tr.y, tr.z);
      dummy.scale.set(1, 1, tr.len);
      dummy.updateMatrix();
      traffic.setMatrixAt(i, dummy.matrix);
    }
    traffic.instanceMatrix.needsUpdate = true;

    // Rotate distant holographic sky gates & tint softly with theme
    skyRings[0].rotation.z = time * 0.14;
    skyRings[1].rotation.z = -time * 0.09;
    skyRings[1].rotation.x = Math.sin(time * 0.3) * 0.18;
    skyRings[2].rotation.z = time * 0.06;
    ringMats[0].color.copy(c1);
    ringMats[1].color.set(0xff44aa).lerp(c3, 0.35);
    ringMats[2].color.copy(c2);

    // Floating data embers drift upward & toward viewer
    const eAttr = eGeo.getAttribute('position') as THREE.BufferAttribute;
    const arr = eAttr.array as Float32Array;
    for (let i = 0; i < E_COUNT; i++) {
      const i3 = i * 3;
      arr[i3 + 1] += eSpeed[i] * dt * 0.45;
      arr[i3 + 2] += flySpeed * dt * 0.72;
      if (arr[i3 + 1] > 16) arr[i3 + 1] = -3.6;
      if (arr[i3 + 2] > 22) arr[i3 + 2] -= 82;
    }
    eAttr.needsUpdate = true;

    // Gentle aerial banking with scroll height & mouse parallax
    group.position.y = -1.7 + scroll * 1.4 - mouseY * 0.45;
    group.position.x = -mouseX * 1.35;
    group.rotation.z = -mouseX * 0.032;
  };

  const dispose = () => {
    bGeo.dispose();
    bMat.dispose();
    sGeo.dispose();
    sMat.dispose();
    hGeo.dispose();
    hMat.dispose();
    tGeo.dispose();
    tMat.dispose();
    ringGeos.forEach((g) => g.dispose());
    ringMats.forEach((m) => m.dispose());
    eGeo.dispose();
    eMat.dispose();
  };

  return { group, update, dispose };
}
