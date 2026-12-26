import * as THREE from 'three';
import type { ProductId } from '../data/products';
import { createAllArtifacts } from './artifacts';
import {
  createBrushedBrassTexture,
  createElderWoodTexture,
  createPagesTexture,
} from './textures';

/**
 * Offscreen procedural 3D studio snapshot baker.
 * Uses ONE temporary WebGLRenderer to bake crisp PNG dataURLs for all 16 products,
 * then immediately disposes and releases the WebGL context so ZERO extra live contexts remain.
 */

function createStudioMaterials() {
  const brassTex = createBrushedBrassTexture();
  const woodTex = createElderWoodTexture();
  const pagesTex = createPagesTexture();

  return {
    brass: new THREE.MeshStandardMaterial({
      color: '#E7B655',
      map: brassTex,
      bumpMap: brassTex,
      bumpScale: 0.018,
      metalness: 0.92,
      roughness: 0.22,
    }),
    darkBrass: new THREE.MeshStandardMaterial({
      color: '#A1742A',
      map: brassTex,
      metalness: 0.86,
      roughness: 0.34,
    }),
    wood: new THREE.MeshStandardMaterial({
      color: '#5C3C26',
      map: woodTex,
      roughness: 0.55,
      metalness: 0.08,
    }),
    emeraldVelvet: new THREE.MeshStandardMaterial({
      color: '#18543E',
      roughness: 0.82,
      metalness: 0.14,
    }),
    crimsonVelvet: new THREE.MeshStandardMaterial({
      color: '#6E201C',
      roughness: 0.82,
      metalness: 0.14,
    }),
    silkCloak: new THREE.MeshPhysicalMaterial({
      color: '#345464',
      metalness: 0.35,
      roughness: 0.25,
      clearcoat: 0.9,
      sheen: 0.8,
      sheenColor: new THREE.Color('#B5DCEB'),
      side: THREE.DoubleSide,
    }),
    obsidian: new THREE.MeshStandardMaterial({
      color: '#181817',
      metalness: 0.35,
      roughness: 0.22,
    }),
    pewter: new THREE.MeshStandardMaterial({
      color: '#2A2C2C',
      metalness: 0.72,
      roughness: 0.42,
    }),
    parchment: new THREE.MeshStandardMaterial({
      color: '#D7C098',
      map: pagesTex,
      roughness: 0.84,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
    waxRed: new THREE.MeshStandardMaterial({
      color: '#8C2720',
      roughness: 0.36,
      metalness: 0.12,
    }),
    candleWax: new THREE.MeshStandardMaterial({
      color: '#F2E5C9',
      roughness: 0.65,
      metalness: 0.02,
      emissive: new THREE.Color('#FFB84D'),
      emissiveIntensity: 0.08,
    }),
    flame: new THREE.MeshBasicMaterial({
      color: '#FFE08A',
    }),
    bronze: new THREE.MeshStandardMaterial({
      color: '#7A542C',
      map: brassTex,
      metalness: 0.72,
      roughness: 0.46,
    }),
    ivory: new THREE.MeshStandardMaterial({
      color: '#EADDC2',
      roughness: 0.35,
      metalness: 0.08,
    }),
  };
}

type StudioMats = ReturnType<typeof createStudioMaterials>;

function buildCatalogSculpture(id: ProductId, m: StudioMats): THREE.Group {
  const g = new THREE.Group();

  switch (id) {
    case 'marauders-map': {
      // Triple-folded parchment folio with angled wings & golden ink seal
      const center = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.88, 0.025), m.parchment);
      g.add(center);

      const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.024), m.parchment);
      leftWing.position.set(-0.48, 0, 0.18);
      leftWing.rotation.y = 0.62;
      g.add(leftWing);

      const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.024), m.parchment);
      rightWing.position.set(0.48, 0, 0.18);
      rightWing.rotation.y = -0.62;
      g.add(rightWing);

      // Brass trim strips & red wax seal
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 10, 28), m.brass);
      trim.position.set(0, 0.05, 0.022);
      g.add(trim);
      const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.095, 0.026, 20), m.waxRed);
      seal.rotation.x = Math.PI / 2;
      seal.position.set(0, 0.05, 0.025);
      g.add(seal);

      g.rotation.set(-0.22, 0.25, 0.08);
      break;
    }

    case 'emerald-scarf':
    case 'crimson-scarf': {
      const clothMat = id === 'emerald-scarf' ? m.emeraldVelvet : m.crimsonVelvet;
      const neck = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.13, 18, 40), clothMat);
      neck.rotation.x = Math.PI * 0.44;
      neck.position.y = 0.24;
      g.add(neck);

      // Gold collar band
      const band1 = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.018, 10, 36), m.brass);
      band1.rotation.x = Math.PI * 0.44;
      band1.position.y = 0.14;
      g.add(band1);

      // Draped front ends
      const tailGeo = new THREE.BoxGeometry(0.24, 0.72, 0.075);
      const leftTail = new THREE.Mesh(tailGeo, clothMat);
      leftTail.position.set(-0.14, -0.18, 0.34);
      leftTail.rotation.set(-0.18, 0.08, -0.09);
      g.add(leftTail);

      const rightTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.07), clothMat);
      rightTail.position.set(0.14, -0.12, 0.38);
      rightTail.rotation.set(-0.24, -0.1, 0.11);
      g.add(rightTail);

      // Bullion gold stripes & tassels
      const stripeGeo = new THREE.BoxGeometry(0.245, 0.042, 0.082);
      const s1 = new THREE.Mesh(stripeGeo, m.brass);
      s1.position.set(-0.16, -0.4, 0.38);
      s1.rotation.set(-0.18, 0.08, -0.09);
      g.add(s1);
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.04, 0.078), m.brass);
      s2.position.set(0.16, -0.28, 0.42);
      s2.rotation.set(-0.24, -0.1, 0.11);
      g.add(s2);

      g.rotation.y = -0.3;
      break;
    }

    case 'invisibility-cloak': {
      // Sculpted flowing silk drape cone with crescent brass clasp
      const pts = [
        new THREE.Vector2(0.08, 0.58),
        new THREE.Vector2(0.24, 0.44),
        new THREE.Vector2(0.36, 0.12),
        new THREE.Vector2(0.54, -0.32),
        new THREE.Vector2(0.68, -0.56),
      ];
      const cape = new THREE.Mesh(new THREE.LatheGeometry(pts, 28, -Math.PI * 0.85, Math.PI * 1.7), m.silkCloak);
      g.add(cape);

      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.68),
        m.silkCloak,
      );
      hood.position.y = 0.56;
      hood.rotation.x = 0.25;
      g.add(hood);

      const clasp = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 12, 28), m.brass);
      clasp.position.set(0, 0.44, 0.22);
      g.add(clasp);

      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), new THREE.MeshBasicMaterial({ color: '#CBEFFF' }));
      gem.position.set(0, 0.44, 0.24);
      g.add(gem);

      g.rotation.y = 0.24;
      break;
    }

    case 'wizard-chess': {
      // Beveled walnut/brass plinth + sculpted king & pawn silhouettes
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.1, 0.92), m.obsidian);
      board.position.y = -0.44;
      g.add(board);
      const boardRim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.045, 0.96), m.brass);
      boardRim.position.y = -0.47;
      g.add(boardRim);

      const kingPts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.22, 0.02),
        new THREE.Vector2(0.18, 0.14),
        new THREE.Vector2(0.11, 0.45),
        new THREE.Vector2(0.16, 0.56),
        new THREE.Vector2(0.09, 0.66),
        new THREE.Vector2(0.14, 0.78),
        new THREE.Vector2(0.01, 0.82),
      ];
      const king = new THREE.Mesh(new THREE.LatheGeometry(kingPts, 24), m.obsidian);
      king.position.set(-0.16, -0.39, 0.02);
      g.add(king);

      const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), m.brass);
      crown.position.set(-0.16, 0.49, 0.02);
      g.add(crown);

      const queenPts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.18, 0.02),
        new THREE.Vector2(0.13, 0.14),
        new THREE.Vector2(0.09, 0.4),
        new THREE.Vector2(0.13, 0.5),
        new THREE.Vector2(0.08, 0.62),
        new THREE.Vector2(0.01, 0.66),
      ];
      const queen = new THREE.Mesh(new THREE.LatheGeometry(queenPts, 24), m.ivory);
      queen.position.set(0.26, -0.39, 0.14);
      g.add(queen);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.014, 8, 24), m.brass);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0.26, 0.12, 0.14);
      g.add(collar);

      g.rotation.set(0.18, -0.36, 0);
      break;
    }

    case 'floating-candles': {
      const specs = [
        { x: -0.34, y: -0.08, h: 0.68, z: -0.1 },
        { x: 0, y: 0.12, h: 0.86, z: 0.08 },
        { x: 0.34, y: -0.16, h: 0.58, z: -0.06 },
      ];
      specs.forEach((s) => {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, s.h, 20), m.candleWax);
        body.position.set(s.x, s.y, s.z);
        g.add(body);

        const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.072, 0.09, 20), m.brass);
        holder.position.set(s.x, s.y - s.h * 0.5 - 0.02, s.z);
        g.add(holder);

        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.13, 12), m.flame);
        flame.position.set(s.x, s.y + s.h * 0.5 + 0.09, s.z);
        g.add(flame);
      });
      g.rotation.y = -0.22;
      break;
    }

    case 'wax-seal-kit': {
      // Turned wood stamp + brass die + glowing red wax medallion
      const handlePts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.12, 0.04),
        new THREE.Vector2(0.09, 0.24),
        new THREE.Vector2(0.15, 0.44),
        new THREE.Vector2(0.12, 0.58),
        new THREE.Vector2(0.01, 0.62),
      ];
      const handle = new THREE.Mesh(new THREE.LatheGeometry(handlePts, 24), m.wood);
      handle.position.set(-0.22, -0.14, 0.04);
      handle.rotation.z = -0.35;
      g.add(handle);

      const die = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.14, 28), m.brass);
      die.position.set(-0.18, -0.24, 0.04);
      die.rotation.z = -0.35;
      g.add(die);

      const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.31, 0.06, 28), m.waxRed);
      wax.position.set(0.22, -0.36, 0.16);
      wax.rotation.x = 0.58;
      g.add(wax);
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.015, 10, 28), m.brass);
      innerRing.position.copy(wax.position);
      innerRing.position.y += 0.025;
      innerRing.rotation.x = Math.PI / 2 + 0.58;
      g.add(innerRing);

      g.rotation.y = 0.22;
      break;
    }

    case 'racing-broom': {
      // Sculpted sleek broom on obsidian stand
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.048, 1.15, 18), m.wood);
      shaft.rotation.z = -Math.PI * 0.42;
      shaft.position.set(-0.08, 0.04, 0);
      g.add(shaft);

      const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.58, 22), m.bronze);
      bristles.rotation.z = -Math.PI * 0.42;
      bristles.position.set(0.56, 0.21, 0);
      g.add(bristles);

      const band = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 10, 24), m.brass);
      band.position.set(0.32, 0.145, 0);
      band.rotation.y = Math.PI / 2;
      band.rotation.x = 0.22;
      g.add(band);

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.28), m.obsidian);
      plinth.position.y = -0.44;
      g.add(plinth);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.45, 12), m.brass);
      post.position.set(-0.05, -0.2, 0);
      g.add(post);

      g.rotation.y = -0.35;
      break;
    }

    case 'potion-cauldron': {
      const potPts = [
        new THREE.Vector2(0.01, -0.42),
        new THREE.Vector2(0.34, -0.38),
        new THREE.Vector2(0.49, -0.14),
        new THREE.Vector2(0.46, 0.16),
        new THREE.Vector2(0.38, 0.28),
        new THREE.Vector2(0.44, 0.34),
        new THREE.Vector2(0.36, 0.36),
      ];
      const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 32), m.pewter);
      g.add(pot);

      // Glowing amber elixir inside rim
      const elixir = new THREE.Mesh(
        new THREE.CircleGeometry(0.36, 28),
        new THREE.MeshBasicMaterial({ color: '#FFB84D' }),
      );
      elixir.rotation.x = -Math.PI / 2;
      elixir.position.y = 0.31;
      g.add(elixir);

      // Brass rim & bail handle
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 12, 36), m.brass);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.32;
      g.add(rim);

      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.02, 10, 32, Math.PI), m.brass);
      handle.position.y = 0.28;
      handle.rotation.x = -0.28;
      g.add(handle);

      g.rotation.set(0.24, -0.28, 0);
      break;
    }

    case 'midnight-ticket': {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.62, 0.045), m.brass);
      g.add(plate);
      const inlay = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.5, 0.052), m.obsidian);
      g.add(inlay);
      const innerBorder = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.4, 0.058), m.brass);
      g.add(innerBorder);
      const center = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.34, 0.062), m.darkBrass);
      g.add(center);

      const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), m.flame);
      emblem.position.set(0, 0, 0.045);
      g.add(emblem);

      g.rotation.set(-0.18, -0.34, 0.12);
      break;
    }

    case 'sorting-hat-bust': {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, 0.05, 32), m.bronze);
      brim.position.y = -0.26;
      g.add(brim);

      const conePts = [
        new THREE.Vector2(0.32, -0.24),
        new THREE.Vector2(0.3, -0.02),
        new THREE.Vector2(0.22, 0.18),
        new THREE.Vector2(0.14, 0.38),
        new THREE.Vector2(0.06, 0.54),
        new THREE.Vector2(0.01, 0.58),
      ];
      const crown = new THREE.Mesh(new THREE.LatheGeometry(conePts, 28), m.bronze);
      crown.rotation.z = 0.22;
      crown.position.x = -0.06;
      g.add(crown);

      const fold = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.042, 12, 28), m.darkBrass);
      fold.rotation.x = Math.PI * 0.48;
      fold.position.y = -0.14;
      g.add(fold);

      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.14, 28), m.obsidian);
      plinth.position.y = -0.38;
      g.add(plinth);
      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.016, 10, 28), m.brass);
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = -0.44;
      g.add(baseRing);

      g.rotation.set(0.12, -0.32, 0);
      break;
    }

    default:
      break;
  }

  return g;
}

function waitIdleSlice(): Promise<void> {
  return new Promise((resolve) => {
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void })
      .requestIdleCallback;
    if (ric) {
      ric(() => resolve(), { timeout: 60 });
    } else {
      window.setTimeout(resolve, 12);
    }
  });
}

export async function bakeProductThumbnails(productIds: ProductId[]): Promise<Map<ProductId, string>> {
  const results = new Map<ProductId, string>();
  let renderer: THREE.WebGLRenderer | null = null;

  try {
    const width = 360;
    const height = 300;
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 20);
    camera.position.set(0, 0.3, 2.75);
    camera.lookAt(0, 0.02, 0);

    const scene = new THREE.Scene();

    // Luxury warm-amber × cool-emerald studio lighting
    scene.add(new THREE.HemisphereLight('#A8C8BC', '#382514', 0.9));
    const key = new THREE.DirectionalLight('#FFE5B8', 2.4);
    key.position.set(2.8, 3.8, 3.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight('#FFB84D', 1.5);
    rim.position.set(-2.6, 1.4, -2.2);
    scene.add(rim);

    const coolBack = new THREE.DirectionalLight('#478A73', 1.15);
    coolBack.position.set(0, 2.2, -3.5);
    scene.add(coolBack);

    const heroHandles = createAllArtifacts();
    const heroMap = new Map(heroHandles.map((h) => [h.id, h]));
    const studioMats = createStudioMaterials();

    for (let i = 0; i < productIds.length; i++) {
      const id = productIds[i];
      // Yield between batches so UI/scrolling never blocks during startup baking
      if (i > 0 && i % 3 === 0) {
        await waitIdleSlice();
      }
      let subject: THREE.Group;
      const hero = heroMap.get(id as Parameters<typeof heroMap.get>[0]);

      if (hero) {
        // Pose hero artifact nicely for snapshot
        hero.update(1.1, 0.016, true);
        subject = hero.group;
        if (id === 'elder-wand') {
          subject.rotation.y = 0.25;
          camera.position.set(0, 0.18, 2.65);
        } else if (id === 'golden-snitch') {
          subject.position.set(0, 0.0, 0);
          subject.rotation.y = 0.15;
          camera.position.set(0, 0.22, 2.55);
        } else if (id === 'time-turner') {
          camera.position.set(0, 0.15, 2.35);
        } else if (id === 'felix-felicis') {
          camera.position.set(0, 0.15, 2.35);
        } else {
          camera.position.set(0, 0.16, 2.45);
        }
      } else {
        subject = buildCatalogSculpture(id, studioMats);
        camera.position.set(0, 0.24, 2.7);
      }

      camera.lookAt(0, 0.02, 0);
      scene.add(subject);
      renderer.render(scene, camera);
      results.set(id, renderer.domElement.toDataURL('image/png'));
      scene.remove(subject);
    }

    // Release temporary GPU context immediately (strict zero extra live WebGL contexts!)
    renderer.dispose();
    renderer.forceContextLoss();
    renderer = null;
  } catch {
    if (renderer) {
      try {
        renderer.dispose();
      } catch {
        // ignore
      }
    }
  }

  return results;
}
