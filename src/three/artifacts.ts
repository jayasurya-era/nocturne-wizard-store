import * as THREE from 'three';
import type { ArtifactId } from '../data/products';
import {
  createCandleHaloMaterial,
  createFresnelGlowMaterial,
  createMoltenGoldMaterial,
  createWingMaterial,
} from './shaders';
import {
  createBrushedBrassTexture,
  createElderWoodTexture,
  createGrimoireCoverTexture,
  createPagesTexture,
} from './textures';

export interface ArtifactHandle {
  id: ArtifactId;
  group: THREE.Group;
  /** World-offset position where sparkle bursts should spawn */
  burstOffset: THREE.Vector3;
  /** Pulse value 0..1 triggered on selection or Add-to-Trunk */
  pulse: number;
  update: (elapsed: number, dt: number, isActive: boolean) => void;
}

interface SharedMaterials {
  brass: THREE.MeshStandardMaterial;
  darkBrass: THREE.MeshStandardMaterial;
  elderWood: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  grimoireCover: THREE.MeshStandardMaterial;
  pages: THREE.MeshStandardMaterial;
  leatherDark: THREE.MeshStandardMaterial;
  cork: THREE.MeshStandardMaterial;
}

function createSharedMaterials(): SharedMaterials {
  const brassTex = createBrushedBrassTexture();
  const woodTex = createElderWoodTexture();
  const grimoireTex = createGrimoireCoverTexture();
  const pagesTex = createPagesTexture();

  const brass = new THREE.MeshStandardMaterial({
    color: '#E0AE4C',
    map: brassTex,
    bumpMap: brassTex,
    bumpScale: 0.015,
    metalness: 0.9,
    roughness: 0.24,
  });

  const darkBrass = new THREE.MeshStandardMaterial({
    color: '#9C7128',
    map: brassTex,
    metalness: 0.85,
    roughness: 0.38,
  });

  const elderWood = new THREE.MeshStandardMaterial({
    color: '#4A3324',
    map: woodTex,
    bumpMap: woodTex,
    bumpScale: 0.02,
    metalness: 0.08,
    roughness: 0.62,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: '#F5EBD6',
    metalness: 0.05,
    roughness: 0.08,
    transparent: true,
    opacity: 0.36,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const grimoireCover = new THREE.MeshStandardMaterial({
    color: '#D8C8AE',
    map: grimoireTex,
    emissive: new THREE.Color('#FFB84D'),
    emissiveMap: grimoireTex,
    emissiveIntensity: 0.26,
    metalness: 0.22,
    roughness: 0.56,
  });

  const pages = new THREE.MeshStandardMaterial({
    color: '#D9C8A6',
    map: pagesTex,
    roughness: 0.88,
    metalness: 0.02,
  });

  const leatherDark = new THREE.MeshStandardMaterial({
    color: '#1A1512',
    roughness: 0.72,
    metalness: 0.1,
  });

  const cork = new THREE.MeshStandardMaterial({
    color: '#8E6642',
    roughness: 0.9,
    metalness: 0.0,
  });

  return { brass, darkBrass, elderWood, glass, grimoireCover, pages, leatherDark, cork };
}

/** 1. The Elder Wand */
function buildElderWand(mats: SharedMaterials): ArtifactHandle {
  const root = new THREE.Group();
  const wand = new THREE.Group();

  // Tapered lathe profile with sculpted elderberry-like bulbous nodes
  const points: THREE.Vector2[] = [];
  const totalLen = 1.62;
  const segments = 64;
  const nodePositions = [0.06, 0.24, 0.44, 0.64, 0.82];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const y = (t - 0.5) * totalLen;
    // Base smooth taper from handle (thick) to tip (thin)
    let r = THREE.MathUtils.lerp(0.052, 0.015, Math.pow(t, 0.85));

    // Carve bulbous nodes along the shaft
    for (const np of nodePositions) {
      const dist = (t - np) / 0.042;
      r += Math.exp(-dist * dist * 2.2) * (0.026 * (1 - t * 0.45));
    }

    // Flared pommel base
    if (t < 0.03) {
      r *= Math.sin((t / 0.03) * (Math.PI / 2)) * 0.65 + 0.35;
    }
    points.push(new THREE.Vector2(Math.max(0.004, r), y));
  }

  const shaftGeo = new THREE.LatheGeometry(points, 24);
  const shaft = new THREE.Mesh(shaftGeo, mats.elderWood);
  wand.add(shaft);

  // Subtle brass ferrule rings between carved nodes
  const ringHeights = [-0.55, -0.25, 0.07, 0.38];
  ringHeights.forEach((rh, idx) => {
    const ringGeo = new THREE.TorusGeometry(0.045 - idx * 0.006, 0.007, 10, 24);
    const ring = new THREE.Mesh(ringGeo, mats.darkBrass);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = rh;
    wand.add(ring);
  });

  // Glowing amber core tip
  const tipMat = new THREE.MeshBasicMaterial({ color: '#FFE4A3' });
  const tipCore = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 16), tipMat);
  tipCore.position.y = totalLen * 0.5 + 0.008;
  wand.add(tipCore);

  const tipFresnelMat = createFresnelGlowMaterial('#FFB84D', 1.7, 2.0);
  const tipShell = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 20), tipFresnelMat);
  tipShell.position.y = totalLen * 0.5 + 0.008;
  wand.add(tipShell);

  const haloMat = createCandleHaloMaterial('#FFB84D', 0.56);
  const tipHalo = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), haloMat);
  tipHalo.position.set(0, totalLen * 0.5 + 0.01, 0.02);
  wand.add(tipHalo);

  // Elegant diagonal poise
  wand.rotation.z = -Math.PI * 0.24;
  wand.rotation.x = Math.PI * 0.08;
  root.add(wand);

  const handle: ArtifactHandle = {
    id: 'elder-wand',
    group: root,
    burstOffset: new THREE.Vector3(0.35, 0.45, 0),
    pulse: 0,
    update(elapsed, dt, isActive) {
      handle.pulse = Math.max(0, handle.pulse - dt * 1.4);
      root.rotation.y += dt * (isActive ? 0.52 : 0.28);
      root.position.y = Math.sin(elapsed * 1.55) * 0.06;
      tipFresnelMat.uniforms.uTime.value = elapsed;
      tipFresnelMat.uniforms.uPulse.value = handle.pulse;
      haloMat.uniforms.uTime.value = elapsed;
      haloMat.uniforms.uBoost.value = handle.pulse;
      // Slight billboarding nudge so halo stays bright from front
      tipHalo.rotation.y = -root.rotation.y;
    },
  };
  return handle;
}

/** Custom sculpted feathered wing geometry for the Golden Snitch */
function createSnitchWingGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.18, 0.16, 0.52, 0.26, 0.88, 0.18);
  shape.bezierCurveTo(0.76, 0.09, 0.68, 0.06, 0.58, 0.04);
  shape.bezierCurveTo(0.68, 0.0, 0.58, -0.05, 0.44, -0.06);
  shape.bezierCurveTo(0.49, -0.1, 0.36, -0.14, 0.22, -0.11);
  shape.bezierCurveTo(0.14, -0.09, 0.05, -0.05, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 18);
  // Normalize UVs roughly 0..1 across wing span
  const pos = geo.attributes.position;
  const uvs = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs.setXY(i, x / 0.88, (y + 0.16) / 0.44);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 2. Golden Snitch */
function buildGoldenSnitch(mats: SharedMaterials): ArtifactHandle {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();

  // Brushed metallic sphere
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.24, 36, 36), mats.brass);
  bodyGroup.add(sphere);

  // Subtle etched ring grooves
  const grooveConfigs = [
    { rx: Math.PI / 2, rz: 0, r: 0.242, tube: 0.009 },
    { rx: 0, rz: Math.PI / 2, r: 0.241, tube: 0.0065 },
    { rx: Math.PI * 0.25, rz: 0, r: 0.241, tube: 0.006 },
  ];
  grooveConfigs.forEach((cfg) => {
    const groove = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, cfg.tube, 8, 48), mats.darkBrass);
    groove.rotation.x = cfg.rx;
    groove.rotation.z = cfg.rz;
    bodyGroup.add(groove);
  });

  // Subtle warm Fresnel aura around the Snitch
  const auraMat = createFresnelGlowMaterial('#FFCF66', 0.85, 2.8);
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.29, 24, 24), auraMat);
  bodyGroup.add(aura);

  // Hinged translucent fluttering wings
  const wingGeo = createSnitchWingGeometry();
  const wingMat = createWingMaterial();

  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(-0.21, 0.05, -0.04);
  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.rotation.y = Math.PI;
  leftWing.rotation.z = -0.18;
  leftWingPivot.add(leftWing);
  bodyGroup.add(leftWingPivot);

  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(0.21, 0.05, -0.04);
  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.rotation.z = 0.18;
  rightWingPivot.add(rightWing);
  bodyGroup.add(rightWingPivot);

  // Small brass wing socket caps
  const socketGeo = new THREE.SphereGeometry(0.036, 12, 12);
  const ls = new THREE.Mesh(socketGeo, mats.darkBrass);
  ls.position.copy(leftWingPivot.position);
  bodyGroup.add(ls);
  const rs = new THREE.Mesh(socketGeo, mats.darkBrass);
  rs.position.copy(rightWingPivot.position);
  bodyGroup.add(rs);

  root.add(bodyGroup);

  const handle: ArtifactHandle = {
    id: 'golden-snitch',
    group: root,
    burstOffset: new THREE.Vector3(0, 0.12, 0),
    pulse: 0,
    update(elapsed, dt, isActive) {
      handle.pulse = Math.max(0, handle.pulse - dt * 1.4);
      const flapSpeed = isActive ? 34 : 24;
      const flap = Math.sin(elapsed * flapSpeed) * 0.42;
      leftWingPivot.rotation.y = flap;
      rightWingPivot.rotation.y = -flap;
      leftWingPivot.rotation.z = -Math.abs(flap) * 0.25;
      rightWingPivot.rotation.z = Math.abs(flap) * 0.25;

      // Delicate buoyant hover bob
      root.position.y = Math.sin(elapsed * 2.8) * 0.08 + 0.08;
      root.position.x = Math.sin(elapsed * 1.35) * 0.04;
      bodyGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.45 + elapsed * (isActive ? 0.35 : 0.16);
      bodyGroup.rotation.x = Math.cos(elapsed * 1.9) * 0.08;

      wingMat.uniforms.uTime.value = elapsed;
      auraMat.uniforms.uTime.value = elapsed;
      auraMat.uniforms.uPulse.value = handle.pulse;
    },
  };
  return handle;
}

/** 3. Time-Turner */
function buildTimeTurner(mats: SharedMaterials): ArtifactHandle {
  const root = new THREE.Group();

  // Outer fixed ornamental frame ring
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.026, 14, 64), mats.brass);
  root.add(outerRing);

  // Suspension bail at top
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 10, 24), mats.brass);
  bail.position.y = 0.52;
  root.add(bail);

  // Studs around outer ring
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), mats.darkBrass);
    stud.position.set(Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0.026);
    root.add(stud);
  }

  // Gimbal 1 (counter-rotating)
  const gimbal1 = new THREE.Group();
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.022, 14, 56), mats.brass);
  gimbal1.add(ring1);
  // Axis pins connecting outer to gimbal 1
  const pinGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.09, 8);
  const pinL = new THREE.Mesh(pinGeo, mats.darkBrass);
  pinL.rotation.z = Math.PI / 2;
  pinL.position.x = -0.415;
  gimbal1.add(pinL);
  const pinR = pinL.clone();
  pinR.position.x = 0.415;
  gimbal1.add(pinR);
  root.add(gimbal1);

  // Gimbal 2 (inner counter-rotating)
  const gimbal2 = new THREE.Group();
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 12, 48), mats.darkBrass);
  gimbal2.add(ring2);
  gimbal1.add(gimbal2);

  // Miniature glowing hourglass at center
  const hourglass = new THREE.Group();
  const bulbPts = [
    new THREE.Vector2(0.01, -0.17),
    new THREE.Vector2(0.088, -0.16),
    new THREE.Vector2(0.092, -0.1),
    new THREE.Vector2(0.022, -0.012),
    new THREE.Vector2(0.016, 0),
    new THREE.Vector2(0.022, 0.012),
    new THREE.Vector2(0.092, 0.1),
    new THREE.Vector2(0.088, 0.16),
    new THREE.Vector2(0.01, 0.17),
  ];
  const hgGlass = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 24), mats.glass);
  hourglass.add(hgGlass);

  // Brass hourglass caps
  const capGeo = new THREE.CylinderGeometry(0.096, 0.096, 0.024, 24);
  const topCap = new THREE.Mesh(capGeo, mats.brass);
  topCap.position.y = 0.172;
  hourglass.add(topCap);
  const botCap = new THREE.Mesh(capGeo, mats.brass);
  botCap.position.y = -0.172;
  hourglass.add(botCap);

  // Glowing golden sand cones
  const sandMat = new THREE.MeshBasicMaterial({ color: '#FFD26A' });
  const topSand = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.075, 16), sandMat);
  topSand.rotation.x = Math.PI;
  topSand.position.y = 0.082;
  hourglass.add(topSand);

  const botSand = new THREE.Mesh(new THREE.ConeGeometry(0.074, 0.082, 16), sandMat);
  botSand.position.y = -0.118;
  hourglass.add(botSand);

  // Falling shimmer stream
  const stream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0045, 0.0045, 0.14, 8),
    new THREE.MeshBasicMaterial({ color: '#FFF0B8', transparent: true, opacity: 0.9 }),
  );
  stream.position.y = -0.025;
  hourglass.add(stream);

  const auraMat = createFresnelGlowMaterial('#FFB84D', 1.15, 2.2);
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 20), auraMat);
  hourglass.add(aura);

  gimbal2.add(hourglass);

  const handle: ArtifactHandle = {
    id: 'time-turner',
    group: root,
    burstOffset: new THREE.Vector3(0, 0.08, 0),
    pulse: 0,
    update(elapsed, dt, isActive) {
      handle.pulse = Math.max(0, handle.pulse - dt * 1.4);
      const speedMult = isActive ? 1.45 : 1.0;
      root.position.y = Math.sin(elapsed * 1.4) * 0.06 + 0.04;
      root.rotation.y = Math.sin(elapsed * 0.45) * 0.35 + elapsed * 0.12;
      gimbal1.rotation.y += dt * 0.72 * speedMult;
      gimbal2.rotation.x -= dt * 1.12 * speedMult;
      hourglass.rotation.y -= dt * 0.5;

      // Subtle breathing sand transfer pulse
      const sandPulse = 0.85 + 0.15 * Math.sin(elapsed * 1.8);
      topSand.scale.set(sandPulse, sandPulse, sandPulse);
      const invSand = 1.0 - (sandPulse - 0.85) * 0.6;
      botSand.scale.set(invSand, invSand, invSand);

      auraMat.uniforms.uTime.value = elapsed;
      auraMat.uniforms.uPulse.value = handle.pulse;
    },
  };
  return handle;
}

/** 4. Felix Felicis (Liquid Luck Potion) */
function buildFelixFelicis(mats: SharedMaterials): ArtifactHandle {
  const root = new THREE.Group();

  // Teardrop apothecary glass vial
  const vialPoints = [
    new THREE.Vector2(0.008, -0.44),
    new THREE.Vector2(0.18, -0.42),
    new THREE.Vector2(0.29, -0.28),
    new THREE.Vector2(0.3, -0.1),
    new THREE.Vector2(0.21, 0.12),
    new THREE.Vector2(0.1, 0.28),
    new THREE.Vector2(0.095, 0.42),
    new THREE.Vector2(0.12, 0.45),
    new THREE.Vector2(0.115, 0.47),
  ];
  const vial = new THREE.Mesh(new THREE.LatheGeometry(vialPoints, 32), mats.glass);
  root.add(vial);

  // Inner swirling molten-gold liquid using custom GLSL shader
  const liquidPoints = [
    new THREE.Vector2(0.008, -0.41),
    new THREE.Vector2(0.165, -0.39),
    new THREE.Vector2(0.268, -0.26),
    new THREE.Vector2(0.275, -0.09),
    new THREE.Vector2(0.22, 0.045),
    new THREE.Vector2(0.008, 0.055),
  ];
  const liquidMat = createMoltenGoldMaterial();
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(liquidPoints, 32), liquidMat);
  root.add(liquid);

  // Natural cork stopper
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.17, 20), mats.cork);
  cork.position.y = 0.49;
  root.add(cork);

  // Brass neck collar & tiny charm tag ring
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.015, 10, 28), mats.brass);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.34;
  root.add(collar);

  // Outer warm golden Fresnel glow shell
  const auraMat = createFresnelGlowMaterial('#FFC857', 1.12, 2.3);
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 24), auraMat);
  aura.position.y = -0.15;
  root.add(aura);

  const haloMat = createCandleHaloMaterial('#FFB84D', 0.44);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), haloMat);
  halo.position.set(0, -0.14, -0.12);
  root.add(halo);

  const handle: ArtifactHandle = {
    id: 'felix-felicis',
    group: root,
    burstOffset: new THREE.Vector3(0, 0.1, 0),
    pulse: 0,
    update(elapsed, dt, isActive) {
      handle.pulse = Math.max(0, handle.pulse - dt * 1.4);
      root.position.y = Math.sin(elapsed * 1.65) * 0.065;
      root.rotation.y += dt * (isActive ? 0.5 : 0.25);
      root.rotation.z = Math.sin(elapsed * 0.9) * 0.04;

      liquidMat.uniforms.uTime.value = elapsed;
      liquidMat.uniforms.uPulse.value = handle.pulse;
      auraMat.uniforms.uTime.value = elapsed;
      auraMat.uniforms.uPulse.value = handle.pulse;
      haloMat.uniforms.uTime.value = elapsed;
      haloMat.uniforms.uBoost.value = handle.pulse;
      halo.rotation.y = -root.rotation.y;
    },
  };
  return handle;
}

/** 5. Midnight Grimoire (Spellbook) */
function buildMidnightGrimoire(mats: SharedMaterials): ArtifactHandle {
  const root = new THREE.Group();
  const book = new THREE.Group();

  const width = 0.68;
  const height = 0.9;
  const depth = 0.18;

  // Inner parchment page block
  const pagesMesh = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.05, height - 0.05, depth - 0.04),
    mats.pages,
  );
  pagesMesh.position.x = 0.015;
  book.add(pagesMesh);

  // Front cover with embossed golden rune circle
  const coverGeo = new THREE.BoxGeometry(width, height, 0.028);
  const frontCover = new THREE.Mesh(coverGeo, [
    mats.leatherDark,
    mats.leatherDark,
    mats.leatherDark,
    mats.leatherDark,
    mats.grimoireCover,
    mats.leatherDark,
  ]);
  frontCover.position.z = depth * 0.5 - 0.014;
  book.add(frontCover);

  // Back cover
  const backCover = new THREE.Mesh(coverGeo, mats.leatherDark);
  backCover.position.z = -depth * 0.5 + 0.014;
  book.add(backCover);

  // Spine
  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(0.046, height, depth),
    mats.leatherDark,
  );
  spine.position.x = -width * 0.5 + 0.01;
  book.add(spine);

  // Raised brass spine ribs
  for (let i = -1; i <= 1; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.028, depth + 0.008), mats.brass);
    rib.position.set(-width * 0.5 + 0.01, i * 0.24, 0);
    book.add(rib);
  }

  // Ornate brass corner trims (front & back)
  const cornerGeo = new THREE.BoxGeometry(0.11, 0.11, 0.036);
  const cornerCoords: [number, number][] = [
    [width * 0.5 - 0.04, height * 0.5 - 0.04],
    [width * 0.5 - 0.04, -height * 0.5 + 0.04],
    [-width * 0.5 + 0.055, height * 0.5 - 0.04],
    [-width * 0.5 + 0.055, -height * 0.5 + 0.04],
  ];
  cornerCoords.forEach(([cx, cy]) => {
    const cf = new THREE.Mesh(cornerGeo, mats.brass);
    cf.position.set(cx, cy, depth * 0.5 - 0.012);
    book.add(cf);
    const cb = cf.clone();
    cb.position.z = -depth * 0.5 + 0.012;
    book.add(cb);
  });

  // Floating luminous rune ring hovering gently in front of the cover
  const runeRingMat = new THREE.MeshBasicMaterial({
    color: '#FFB84D',
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const runeRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.007, 8, 48), runeRingMat);
  runeRing.position.z = depth * 0.5 + 0.055;
  book.add(runeRing);

  // Subtle ribbon bookmark trailing below
  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.24, 0.008),
    new THREE.MeshStandardMaterial({ color: '#8E2F26', roughness: 0.7 }),
  );
  ribbon.position.set(0.12, -height * 0.5 - 0.07, 0);
  ribbon.rotation.z = 0.08;
  book.add(ribbon);

  // Rising gold sparks from the Grimoire (InstancedMesh)
  const sparkCount = 18;
  const sparkGeo = new THREE.OctahedronGeometry(0.016, 0);
  const sparkMat = new THREE.MeshBasicMaterial({
    color: '#FFD07A',
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sparks = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount);
  const sparkData = Array.from({ length: sparkCount }, () => ({
    angle: Math.random() * Math.PI * 2,
    radius: 0.14 + Math.random() * 0.34,
    phase: Math.random(),
    speed: 0.24 + Math.random() * 0.28,
  }));
  const dummy = new THREE.Object3D();

  // Tilted levitation angle
  book.rotation.x = -0.22;
  book.rotation.y = -0.28;
  root.add(book);
  root.add(sparks);

  const handle: ArtifactHandle = {
    id: 'midnight-grimoire',
    group: root,
    burstOffset: new THREE.Vector3(0, 0.2, 0.12),
    pulse: 0,
    update(elapsed, dt, isActive) {
      handle.pulse = Math.max(0, handle.pulse - dt * 1.4);
      root.position.y = Math.sin(elapsed * 1.35) * 0.07 + 0.02;
      book.rotation.y = -0.28 + Math.sin(elapsed * 0.65) * (isActive ? 0.42 : 0.26);
      runeRing.rotation.z += dt * 0.55;
      runeRingMat.opacity = 0.45 + 0.2 * Math.sin(elapsed * 2.5) + handle.pulse * 0.35;

      for (let i = 0; i < sparkCount; i++) {
        const s = sparkData[i];
        s.phase = (s.phase + s.speed * dt) % 1;
        const a = s.angle + elapsed * 0.4;
        const x = Math.cos(a) * s.radius;
        const z = Math.sin(a) * s.radius * 0.55;
        const y = -0.15 + s.phase * 1.15;
        const sc = Math.sin(s.phase * Math.PI) * (0.7 + handle.pulse * 0.8);
        dummy.position.set(x, y, z);
        dummy.rotation.set(elapsed * 2, elapsed * 3, 0);
        dummy.scale.setScalar(Math.max(0.001, sc));
        dummy.updateMatrix();
        sparks.setMatrixAt(i, dummy.matrix);
      }
      sparks.instanceMatrix.needsUpdate = true;
    },
  };
  return handle;
}

export function createAllArtifacts(): ArtifactHandle[] {
  const mats = createSharedMaterials();
  return [
    buildElderWand(mats),
    buildGoldenSnitch(mats),
    buildTimeTurner(mats),
    buildFelixFelicis(mats),
    buildMidnightGrimoire(mats),
  ];
}
