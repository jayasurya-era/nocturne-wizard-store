import * as THREE from 'three';

interface DustParticle {
  x: number;
  y: number;
  z: number;
  speedY: number;
  driftPhase: number;
  driftAmp: number;
  scale: number;
  baseScale: number;
}

/**
 * Single-draw-call InstancedMesh system for ambient floating dust motes & warm embers.
 */
export class AmbientDustSystem {
  public readonly mesh: THREE.InstancedMesh;
  private readonly particles: DustParticle[] = [];
  private readonly dummy = new THREE.Object3D();
  private readonly count: number;

  constructor(count = 130, spanX = 18) {
    this.count = count;
    const geo = new THREE.OctahedronGeometry(0.022, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: '#FFD07A',
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.mesh = new THREE.InstancedMesh(geo, mat, count);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const p: DustParticle = {
        x: (Math.random() - 0.5) * spanX,
        y: -0.4 + Math.random() * 4.4,
        z: -2.4 + Math.random() * 4.2,
        speedY: 0.08 + Math.random() * 0.22,
        driftPhase: Math.random() * Math.PI * 2,
        driftAmp: 0.12 + Math.random() * 0.24,
        baseScale: 0.45 + Math.random() * 1.15,
        scale: 1,
      };
      this.particles.push(p);

      // Blend warm candle amber and soft parchment ivory
      color.set(i % 3 === 0 ? '#FFE7B3' : i % 3 === 1 ? '#FFB84D' : '#D9A441');
      this.mesh.setColorAt(i, color);
    }
    if (this.mesh.instanceColor) {
      this.mesh.instanceColor.needsUpdate = true;
    }
  }

  public update(elapsed: number, dt: number): void {
    for (let i = 0; i < this.count; i++) {
      const p = this.particles[i];
      p.y += p.speedY * dt;
      if (p.y > 4.2) {
        p.y = -0.3;
      }

      const x = p.x + Math.sin(elapsed * 0.65 + p.driftPhase) * p.driftAmp;
      const z = p.z + Math.cos(elapsed * 0.5 + p.driftPhase * 1.3) * (p.driftAmp * 0.5);
      const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 2.4 + p.driftPhase * 3.0);
      const s = p.baseScale * twinkle;

      this.dummy.position.set(x, p.y, z);
      this.dummy.rotation.set(elapsed * 0.6 + p.driftPhase, elapsed * 0.8, 0);
      this.dummy.scale.setScalar(s);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

interface BurstParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
}

/**
 * Reusable InstancedMesh golden sparkle burst triggered on "Add to Trunk".
 */
export class SparkleBurstSystem {
  public readonly mesh: THREE.InstancedMesh;
  private readonly pool: BurstParticle[] = [];
  private readonly dummy = new THREE.Object3D();
  private readonly maxCount = 90;

  constructor() {
    const geo = new THREE.OctahedronGeometry(0.036, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: '#FFD77A',
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, this.maxCount);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    for (let i = 0; i < this.maxCount; i++) {
      this.pool.push({
        active: false,
        x: 0,
        y: -100,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        scale: 0,
      });
      this.dummy.position.set(0, -100, 0);
      this.dummy.scale.setScalar(0);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  public trigger(origin: THREE.Vector3, count = 38): void {
    let spawned = 0;
    for (let i = 0; i < this.maxCount && spawned < count; i++) {
      const p = this.pool[i];
      if (!p.active) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.72;
        const speed = 0.75 + Math.random() * 1.95;

        p.active = true;
        p.x = origin.x + (Math.random() - 0.5) * 0.16;
        p.y = origin.y + (Math.random() - 0.5) * 0.16;
        p.z = origin.z + (Math.random() - 0.5) * 0.16;
        p.vx = Math.sin(phi) * Math.cos(theta) * speed;
        p.vy = Math.abs(Math.cos(phi)) * speed * 1.25 + 0.4;
        p.vz = Math.sin(phi) * Math.sin(theta) * speed;
        p.life = 0;
        p.maxLife = 0.75 + Math.random() * 0.65;
        p.scale = 0.65 + Math.random() * 1.15;
        spawned++;
      }
    }
  }

  public update(dt: number): void {
    let dirty = false;
    for (let i = 0; i < this.maxCount; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      dirty = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        this.dummy.position.set(0, -100, 0);
        this.dummy.scale.setScalar(0);
        this.dummy.updateMatrix();
        this.mesh.setMatrixAt(i, this.dummy.matrix);
        continue;
      }

      const t = p.life / p.maxLife;
      p.vy -= 1.35 * dt; // soft magical gravity
      p.vx *= 0.98;
      p.vz *= 0.98;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;

      const s = p.scale * (1 - t * t);
      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.rotation.set(p.life * 4.5, p.life * 6.0, 0);
      this.dummy.scale.setScalar(Math.max(0.001, s));
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    if (dirty) {
      this.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
