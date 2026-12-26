import * as THREE from 'three';
import { PRODUCTS, type ArtifactId } from '../data/products';
import { createAllArtifacts, type ArtifactHandle } from './artifacts';
import { AmbientDustSystem, SparkleBurstSystem } from './dustAndSparks';
import { createCandleHaloMaterial } from './shaders';
import { createObsidianFloorTexture, createSoftGlowTexture } from './textures';

export interface ShowroomCallbacks {
  onSelectArtifact: (id: ArtifactId) => void;
  onIndexChange: (index: number) => void;
}

const PEDESTAL_SPACING = 3.2;

export class NocturneShowroom {
  private readonly canvas: HTMLCanvasElement;
  private readonly callbacks: ShowroomCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly artifacts: ArtifactHandle[];
  private readonly hitTargets: THREE.Object3D[] = [];
  private readonly haloMaterials: THREE.ShaderMaterial[] = [];
  private readonly dust: AmbientDustSystem;
  private readonly sparkles: SparkleBurstSystem;
  private readonly candleLights: THREE.PointLight[] = [];
  private readonly floatingCandles: { group: THREE.Group; baseY: number; phase: number; halo: THREE.ShaderMaterial }[] = [];
  private runeCircle!: THREE.Mesh;
  private shockRing!: THREE.Mesh;
  private shockRingMat!: THREE.MeshBasicMaterial;
  private shockLife = 1.0;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly clock = new THREE.Clock();

  private activeIndex = 0;
  private inspecting = false;
  private introMode = true;
  private paused = false;
  private rafId = 0;
  private disposed = false;

  // Smooth camera targets
  private currentCamPos = new THREE.Vector3(0, 1.55, 6.2);
  private currentLookAt = new THREE.Vector3(0, 0.85, 0);
  private targetCamPos = new THREE.Vector3(0, 1.55, 6.2);
  private targetLookAt = new THREE.Vector3(0, 0.85, 0);

  // Subtle parallax & touch-drag swipe state
  private pointerParallaxX = 0;
  private pointerParallaxY = 0;
  private dragStartX = 0;
  private dragStartY = 0;
  private isDragging = false;
  private dragMoved = false;

  constructor(canvas: HTMLCanvasElement, callbacks: ShowroomCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    const isMobile = window.innerWidth <= 768;
    const dprCap = isMobile ? 1.25 : 1.5;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    this.renderer.setSize(this.canvas.clientWidth || window.innerWidth, this.canvas.clientHeight || window.innerHeight, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Shadow maps deliberately disabled for locked 60fps in mobile in-app browsers

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0B1210');
    this.scene.fog = new THREE.FogExp2('#0B1210', 0.068);

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(
      isMobile ? 46 : 40,
      w / h,
      0.1,
      45,
    );
    this.camera.position.copy(this.currentCamPos);

    this.setupLighting();
    this.buildArchitecture();
    this.buildFloatingCandles();
    this.buildArcaneRuneCircle();
    this.buildLumosShockRing();

    this.artifacts = createAllArtifacts();
    this.buildPedestalsAndMountArtifacts();

    this.dust = new AmbientDustSystem(isMobile ? 62 : 92, 20);
    this.scene.add(this.dust.mesh);

    this.sparkles = new SparkleBurstSystem();
    this.scene.add(this.sparkles.mesh);

    this.updateCameraTargets();
    this.bindEvents();
    this.animate();
  }

  private setupLighting(): void {
    // Cool-emerald zenith vs warm-walnut bounce hemisphere
    const hemi = new THREE.HemisphereLight('#9AB8AD', '#2A1D12', 0.65);
    this.scene.add(hemi);

    // Subtle key directional rim light from upper right (no shadow map)
    const rim = new THREE.DirectionalLight('#FFE4B5', 1.35);
    rim.position.set(4, 6, 5);
    this.scene.add(rim);

    // Cool subtle emerald backlight for Diagon Alley × Apple Store depth separation
    const back = new THREE.DirectionalLight('#2B584B', 0.85);
    back.position.set(-5, 3, -6);
    this.scene.add(back);
  }

  private buildArchitecture(): void {
    // Obsidian-emerald apothecary floor
    const floorTex = createObsidianFloorTexture();
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#131D19',
      map: floorTex,
      roughness: 0.34,
      metalness: 0.25,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 22), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.95;
    this.scene.add(floor);

    // Subtle dark walnut gallery back wall with arched alcoves
    const wallMat = new THREE.MeshStandardMaterial({
      color: '#121816',
      roughness: 0.85,
      metalness: 0.1,
    });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(36, 12), wallMat);
    backWall.position.set(0, 4.2, -3.2);
    this.scene.add(backWall);

    // Subtle brass molding rail running horizontally along the showroom
    const brassRailMat = new THREE.MeshStandardMaterial({
      color: '#B88934',
      metalness: 0.86,
      roughness: 0.32,
    });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(30, 0.035, 0.045), brassRailMat);
    rail.position.set(0, -0.4, -3.14);
    this.scene.add(rail);
  }

  private createArcaneRuneTexture(): THREE.CanvasTexture {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const cx = size / 2;
    const cy = size / 2;

    // Soft radial inner glow fading strictly to 0 before edge
    const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 235);
    g.addColorStop(0, 'rgba(255, 184, 77, 0.2)');
    g.addColorStop(0.55, 'rgba(217, 164, 65, 0.06)');
    g.addColorStop(1, 'rgba(217, 164, 65, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 198, 92, 0.78)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 196, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 168, 0, Math.PI * 2);
    ctx.stroke();

    // Inner sacred hexagram
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      for (let i = 0; i <= 3; i++) {
        const a = (i * Math.PI * 2) / 3 + s * (Math.PI / 3);
        const px = cx + Math.cos(a) * 164;
        const py = cy + Math.sin(a) * 164;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(255, 184, 77, 0.42)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Glyph ticks
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI * 2) / 36;
      const r1 = i % 3 === 0 ? 172 : 178;
      const r2 = 192;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 224, 148, 0.85)' : 'rgba(217, 164, 65, 0.45)';
      ctx.lineWidth = i % 3 === 0 ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildArcaneRuneCircle(): void {
    const tex = this.createArcaneRuneTexture();
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.runeCircle = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.7), mat);
    this.runeCircle.rotation.x = -Math.PI / 2;
    this.runeCircle.position.set(0, -0.925, 0);
    this.scene.add(this.runeCircle);
  }

  private buildLumosShockRing(): void {
    this.shockRingMat = new THREE.MeshBasicMaterial({
      color: '#FFE08A',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.shockRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.024, 10, 56), this.shockRingMat);
    this.shockRing.position.set(0, 0.92, 0);
    this.shockRing.visible = false;
    this.scene.add(this.shockRing);
  }

  private buildFloatingCandles(): void {
    const waxMat = new THREE.MeshStandardMaterial({
      color: '#F2E5C9',
      roughness: 0.65,
      emissive: new THREE.Color('#FFB84D'),
      emissiveIntensity: 0.14,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#D9A441',
      metalness: 0.9,
      roughness: 0.25,
    });
    const flameMat = new THREE.MeshBasicMaterial({ color: '#FFE8A8' });
    const isMobile = window.innerWidth <= 768;
    const candleCount = isMobile ? 7 : 10;

    for (let i = 0; i < candleCount; i++) {
      const g = new THREE.Group();
      const spreadX = (i / (candleCount - 1) - 0.5) * 16.5 + (Math.random() - 0.5) * 0.6;
      const baseY = 2.05 + Math.random() * 0.95;
      const z = -1.6 + Math.random() * 2.2;
      const h = 0.24 + Math.random() * 0.18;

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, h, 10), waxMat);
      g.add(body);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.024, 0.04, 10), brassMat);
      collar.position.y = -h * 0.5;
      g.add(collar);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.065, 8), flameMat);
      flame.position.y = h * 0.5 + 0.04;
      g.add(flame);

      const halo = createCandleHaloMaterial('#FFB84D', 0.52);
      const haloPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), halo);
      haloPlane.position.y = h * 0.5 + 0.04;
      g.add(haloPlane);

      g.position.set(spreadX, baseY, z);
      this.scene.add(g);
      this.floatingCandles.push({ group: g, baseY, phase: Math.random() * Math.PI * 2, halo });
    }
  }

  private buildPedestalsAndMountArtifacts(): void {
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: '#161311',
      roughness: 0.42,
      metalness: 0.28,
    });
    const brassTrimMat = new THREE.MeshStandardMaterial({
      color: '#D9A441',
      metalness: 0.9,
      roughness: 0.24,
    });
    const floorGlowTex = createSoftGlowTexture('rgb(255, 184, 77)');
    const floorGlowMat = new THREE.MeshBasicMaterial({
      map: floorGlowTex,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const totalWidth = (this.artifacts.length - 1) * PEDESTAL_SPACING;

    this.artifacts.forEach((artifact, i) => {
      const x = i * PEDESTAL_SPACING - totalWidth * 0.5;
      const station = new THREE.Group();
      station.position.set(x, 0, 0);

      // Pedestal base column
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.96, 32), pedestalMat);
      column.position.y = -0.47;
      station.add(column);

      // Lower & upper brass trim rings
      const botTrim = new THREE.Mesh(new THREE.TorusGeometry(0.495, 0.018, 10, 48), brassTrimMat);
      botTrim.rotation.x = Math.PI / 2;
      botTrim.position.y = -0.92;
      station.add(botTrim);

      const topTrim = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.022, 12, 48), brassTrimMat);
      topTrim.rotation.x = Math.PI / 2;
      topTrim.position.y = 0.01;
      station.add(topTrim);

      // Illuminated brass display plate
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.42, 0.04, 32), brassTrimMat);
      plate.position.y = 0.02;
      station.add(plate);

      // Soft warm floor halo decal beneath pedestal
      const floorPool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), floorGlowMat);
      floorPool.rotation.x = -Math.PI / 2;
      floorPool.position.y = -0.94;
      station.add(floorPool);

      // Flickering warm candle halo backdrop behind artifact
      const haloColor = PRODUCTS[i]?.haloColor ?? '#FFB84D';
      const haloMat = createCandleHaloMaterial(haloColor, 0.42);
      this.haloMaterials.push(haloMat);
      const haloPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.35), haloMat);
      haloPlane.position.set(0, 0.92, -0.95);
      station.add(haloPlane);

      // Local warm candlelight PointLight for each pedestal (short distance for performance)
      const light = new THREE.PointLight('#FFB84D', 4.6, 5.2, 1.8);
      light.position.set(0, 1.55, 1.05);
      station.add(light);
      this.candleLights.push(light);

      // Subtle architectural arch framing behind each station
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.024, 8, 42, Math.PI),
        brassTrimMat,
      );
      arch.position.set(0, 1.12, -1.65);
      station.add(arch);

      // Mount floating artifact wrapper
      const artifactHolder = new THREE.Group();
      artifactHolder.position.y = 0.92;
      artifactHolder.add(artifact.group);
      station.add(artifactHolder);

      // Generous invisible tap/click hitbox so mobile tapping feels effortless
      const hitbox = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.85, 2.1, 12),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitbox.position.y = 0.85;
      hitbox.userData.artifactId = artifact.id;
      hitbox.userData.index = i;
      station.add(hitbox);
      this.hitTargets.push(hitbox);

      this.scene.add(station);
    });
  }

  private getStationX(index: number): number {
    const totalWidth = (this.artifacts.length - 1) * PEDESTAL_SPACING;
    return index * PEDESTAL_SPACING - totalWidth * 0.5;
  }

  public setIntroMode(active: boolean): void {
    this.introMode = active;
    this.updateCameraTargets();
  }

  public focusIndex(index: number, openInspect = false): void {
    const clamped = Math.max(0, Math.min(this.artifacts.length - 1, index));
    const changed = clamped !== this.activeIndex;
    this.activeIndex = clamped;
    this.inspecting = openInspect;
    this.artifacts[clamped].pulse = Math.max(this.artifacts[clamped].pulse, 0.72);
    if (changed && !this.introMode) {
      this.triggerLumosBurst(clamped);
    }
    this.updateCameraTargets();
    this.callbacks.onIndexChange(clamped);
  }

  public triggerLumosBurst(index: number): void {
    const x = this.getStationX(index);
    this.shockRing.position.set(x, 0.92, 0.05);
    this.shockRing.scale.setScalar(0.35);
    this.shockRing.visible = true;
    this.shockLife = 0;
    this.sparkles.trigger(new THREE.Vector3(x, 0.92, 0.08), 26);
  }

  public setPaused(nextPaused: boolean): void {
    if (this.paused === nextPaused) return;
    this.paused = nextPaused;
    if (nextPaused) {
      if (this.rafId !== 0) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      return;
    }
    this.clock.getDelta(); // reset dt spike after resume
    if (!this.disposed && this.rafId === 0) {
      this.animate();
    }
  }

  public setInspecting(open: boolean): void {
    this.inspecting = open;
    this.updateCameraTargets();
  }

  public triggerAddToTrunkBurst(id: ArtifactId): void {
    const idx = this.artifacts.findIndex((a) => a.id === id);
    if (idx === -1) return;
    const handle = this.artifacts[idx];
    handle.pulse = 1.0;

    const worldPos = new THREE.Vector3(
      this.getStationX(idx) + handle.burstOffset.x,
      0.92 + handle.burstOffset.y,
      handle.burstOffset.z,
    );
    this.sparkles.trigger(worldPos, 42);
  }

  public getActiveIndex(): number {
    return this.activeIndex;
  }

  private updateCameraTargets(): void {
    const isMobile = window.innerWidth <= 768;
    const x = this.getStationX(this.activeIndex);

    if (this.introMode) {
      // Sweeping establishing shot across the candlelit vault
      this.targetCamPos.set(x * 0.25, 1.48, isMobile ? 6.8 : 6.1);
      this.targetLookAt.set(x * 0.15, 0.86, 0);
      return;
    }

    if (this.inspecting) {
      // Mobile 3D Centering Fix: keep full wings/edges inside frame on 390×844 when drawer is open
      const activeId = this.artifacts[this.activeIndex]?.id;
      const isWide = activeId === 'golden-snitch';
      const zDist = isMobile ? (isWide ? 4.65 : 4.05) : isWide ? 3.25 : 2.95;
      const yOffset = isMobile ? 0.44 : 0.92;
      this.targetCamPos.set(x, isMobile ? 1.18 : 1.08, zDist);
      this.targetLookAt.set(x, yOffset, 0);
    } else {
      // Gallery browse framing showing active artifact + glowing neighbours
      const zDist = isMobile ? 4.95 : 4.25;
      this.targetCamPos.set(x, 1.24, zDist);
      this.targetLookAt.set(x, 0.84, 0);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('wheel', this.handleWheel, { passive: true });
  }

  private handleResize = (): void => {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const isMobile = window.innerWidth <= 768;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = isMobile ? 46 : 40;
    this.camera.updateProjectionMatrix();
    this.updateCameraTargets();
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.introMode || this.paused) return;
    this.isDragging = true;
    this.dragMoved = false;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    // Soft camera parallax
    this.pointerParallaxX = (e.clientX / window.innerWidth - 0.5) * 0.24;
    this.pointerParallaxY = (e.clientY / window.innerHeight - 0.5) * 0.14;

    if (!this.isDragging || this.introMode || this.paused) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    if (Math.hypot(dx, dy) > 12) {
      this.dragMoved = true;
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.isDragging || this.introMode || this.paused) return;
    const dx = e.clientX - this.dragStartX;
    this.isDragging = false;

    // Horizontal swipe advances showroom pedestal cleanly
    if (Math.abs(dx) > 48) {
      const dir = dx < 0 ? 1 : -1;
      const next = Math.max(0, Math.min(this.artifacts.length - 1, this.activeIndex + dir));
      if (next !== this.activeIndex) {
        this.focusIndex(next, this.inspecting);
        if (this.inspecting) {
          this.callbacks.onSelectArtifact(this.artifacts[next].id);
        }
      }
      return;
    }

    // Tap / click raycast to inspect artifact directly
    if (!this.dragMoved) {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.hitTargets, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const id = hitObj.userData.artifactId as ArtifactId;
        const idx = hitObj.userData.index as number;
        this.focusIndex(idx, true);
        this.callbacks.onSelectArtifact(id);
      }
    }
  };

  private wheelCooldown = 0;
  private handleWheel = (e: WheelEvent): void => {
    if (this.introMode || this.paused) return;
    // Allow normal vertical page scrolling down into the full e-commerce store!
    if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) return;
    const now = performance.now();
    if (now < this.wheelCooldown) return;
    if (Math.abs(e.deltaX) > 22) {
      const dir = e.deltaX > 0 ? 1 : -1;
      const next = Math.max(0, Math.min(this.artifacts.length - 1, this.activeIndex + dir));
      if (next !== this.activeIndex) {
        this.focusIndex(next, this.inspecting);
        if (this.inspecting) {
          this.callbacks.onSelectArtifact(this.artifacts[next].id);
        }
        this.wheelCooldown = now + 380;
      }
    }
  };

  private animate = (): void => {
    if (this.disposed || this.paused) {
      this.rafId = 0;
      return;
    }
    this.rafId = requestAnimationFrame(this.animate);

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Gentle intro drift across the showroom
    if (this.introMode) {
      this.targetCamPos.x = Math.sin(elapsed * 0.22) * 2.4;
      this.targetLookAt.x = Math.sin(elapsed * 0.22) * 1.1;
    }

    // Smooth cinematic camera damping + subtle cursor parallax
    const smooth = 1 - Math.exp(-dt * 4.4);
    const goalX = this.targetCamPos.x + (this.introMode ? 0 : this.pointerParallaxX);
    const goalY = this.targetCamPos.y - (this.introMode ? 0 : this.pointerParallaxY);
    this.currentCamPos.x = THREE.MathUtils.lerp(this.currentCamPos.x, goalX, smooth);
    this.currentCamPos.y = THREE.MathUtils.lerp(this.currentCamPos.y, goalY, smooth);
    this.currentCamPos.z = THREE.MathUtils.lerp(this.currentCamPos.z, this.targetCamPos.z, smooth);

    this.currentLookAt.lerp(this.targetLookAt, smooth);
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    // Update all 5 procedural artifacts
    for (let i = 0; i < this.artifacts.length; i++) {
      this.artifacts[i].update(elapsed, dt, i === this.activeIndex);
    }

    // Organic candle flicker on PointLights and halo shaders
    for (let i = 0; i < this.candleLights.length; i++) {
      const flicker =
        4.35 +
        Math.sin(elapsed * 4.7 + i * 2.1) * 0.48 +
        Math.sin(elapsed * 11.3 + i * 1.7) * 0.22;
      const activeBoost = i === this.activeIndex ? 1.15 : 0.0;
      this.candleLights[i].intensity = flicker + activeBoost + this.artifacts[i].pulse * 2.8;
      this.haloMaterials[i].uniforms.uTime.value = elapsed;
      this.haloMaterials[i].uniforms.uBoost.value =
        (i === this.activeIndex ? 0.25 : 0) + this.artifacts[i].pulse;
    }

    this.dust.update(elapsed, dt);
    this.sparkles.update(dt);

    // Animate levitating hall candles
    for (let i = 0; i < this.floatingCandles.length; i++) {
      const c = this.floatingCandles[i];
      c.group.position.y = c.baseY + Math.sin(elapsed * 1.15 + c.phase) * 0.14;
      c.halo.uniforms.uTime.value = elapsed;
    }

    // Smoothly slide & rotate arcane rune circle beneath active pedestal
    const targetRuneX = this.getStationX(this.activeIndex);
    this.runeCircle.position.x = THREE.MathUtils.lerp(this.runeCircle.position.x, targetRuneX, smooth);
    this.runeCircle.rotation.z += dt * 0.22;

    // Update Lumos radial shockwave ring on artifact switch
    if (this.shockLife < 1.0) {
      this.shockLife = Math.min(1.0, this.shockLife + dt * 1.85);
      const ease = 1 - Math.pow(1 - this.shockLife, 3);
      this.shockRing.scale.setScalar(0.35 + ease * 2.55);
      this.shockRingMat.opacity = (1 - this.shockLife) * 0.78;
      if (this.shockLife >= 1.0) {
        this.shockRing.visible = false;
      }
    }

    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('wheel', this.handleWheel);
    this.dust.dispose();
    this.sparkles.dispose();
    this.renderer.dispose();
  }
}
