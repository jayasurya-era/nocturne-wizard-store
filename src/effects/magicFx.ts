/**
 * Lightweight 2D Canvas Magic FX engine:
 * - Global shimmering golden wand-spark trail (mouse & touch)
 * - Portal Intro Reveal expanding rune shockwave + stardust burst
 * - Flying Golden Orb Bezier arc for "Add to Trunk"
 * - Celebratory Owl Post sparkle & feather shower
 */

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'dot' | 'feather';
  rot: number;
  vrot: number;
}

interface ShockRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  lineWidth: number;
}

interface FlyingOrb {
  sx: number;
  sy: number;
  cx: number;
  cy: number;
  ex: number;
  ey: number;
  t: number;
  duration: number;
  onArrive?: () => void;
}

export class MagicFXEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private sparks: Spark[] = [];
  private rings: ShockRing[] = [];
  private orbs: FlyingOrb[] = [];
  private rafId = 0;
  private lastTime = 0;
  private lastTrailTime = 0;
  private dpr = 1;
  private isMobile = false;
  private maxSparks = 35;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'magic-fx-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d')!;

    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibility);
  }

  private handleVisibility = (): void => {
    if (document.hidden && this.rafId !== 0) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    } else if (!document.hidden && (this.sparks.length > 0 || this.rings.length > 0 || this.orbs.length > 0)) {
      this.ensureLoop();
    }
  };

  private resize = (): void => {
    this.isMobile = window.innerWidth <= 768;
    this.maxSparks = this.isMobile ? 18 : 35;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.25 : 1.5);
    this.canvas.width = Math.floor(window.innerWidth * this.dpr);
    this.canvas.height = Math.floor(window.innerHeight * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (document.hidden) return;
    const now = performance.now();
    if (now - this.lastTrailTime < (this.isMobile ? 48 : 36)) return;
    this.lastTrailTime = now;

    // Gentle golden wand-spark trail
    this.spawnSpark(
      e.clientX + (Math.random() - 0.5) * 6,
      e.clientY + (Math.random() - 0.5) * 6,
      (Math.random() - 0.5) * 0.45,
      -0.35 - Math.random() * 0.65,
      0.48 + Math.random() * 0.35,
      1.6 + Math.random() * 2.2,
      Math.random() > 0.35 ? '#FFB84D' : '#FFF0BE',
      'dot',
    );
    this.ensureLoop();
  };

  private spawnSpark(
    x: number,
    y: number,
    vx: number,
    vy: number,
    maxLife: number,
    size: number,
    color: string,
    kind: 'dot' | 'feather',
  ): void {
    const cap = kind === 'feather' ? this.maxSparks + 16 : this.maxSparks;
    if (this.sparks.length >= cap) {
      this.sparks.shift();
    }
    this.sparks.push({
      x,
      y,
      vx,
      vy,
      life: 0,
      maxLife,
      size,
      color,
      kind,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 3.5,
    });
  }

  /** Expanding glowing rune ring + radial golden dust burst (Intro reveal / Warp) */
  public triggerPortalBurst(x = window.innerWidth * 0.5, y = window.innerHeight * 0.5): void {
    this.rings.push({
      x,
      y,
      r: 16,
      maxR: Math.max(window.innerWidth, window.innerHeight) * 0.55,
      life: 0,
      maxLife: 0.78,
      lineWidth: 2.5,
    });
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2 + Math.random() * 0.2;
      const speed = 1.8 + Math.random() * 5.2;
      this.spawnSpark(
        x,
        y,
        Math.cos(a) * speed,
        Math.sin(a) * speed,
        0.65 + Math.random() * 0.55,
        2 + Math.random() * 2.8,
        i % 3 === 0 ? '#FFF2C6' : '#FFB84D',
        'dot',
      );
    }
    this.ensureLoop();
  }

  /** Flying golden orb arcing from source button into the Trunk icon */
  public launchFlyingOrb(fromEl: HTMLElement, toEl: HTMLElement, onArrive?: () => void): void {
    const fr = fromEl.getBoundingClientRect();
    const tr = toEl.getBoundingClientRect();
    const sx = fr.left + fr.width * 0.5;
    const sy = fr.top + fr.height * 0.5;
    const ex = tr.left + tr.width * 0.5;
    const ey = tr.top + tr.height * 0.5;
    const cx = (sx + ex) * 0.5 - 40;
    const cy = Math.min(sy, ey) - Math.max(90, Math.abs(sy - ey) * 0.28);

    this.orbs.push({ sx, sy, cx, cy, ex, ey, t: 0, duration: 0.54, onArrive });
    this.ensureLoop();
  }

  /** Celebratory golden sparkle & feather shower for Owl Post checkout */
  public triggerOwlShower(): void {
    const w = window.innerWidth;
    const count = this.isMobile ? 26 : 42;
    for (let i = 0; i < count; i++) {
      const isFeather = i % 3 === 0;
      this.spawnSpark(
        Math.random() * w,
        -20 - Math.random() * 140,
        (Math.random() - 0.5) * 1.4,
        1.1 + Math.random() * 2.1,
        2.0 + Math.random() * 1.6,
        isFeather ? 8 + Math.random() * 5 : 2 + Math.random() * 2.6,
        isFeather ? '#F5EBD6' : i % 2 === 0 ? '#FFB84D' : '#FFE7A3',
        isFeather ? 'feather' : 'dot',
      );
    }
    this.ensureLoop();
  }

  /** Subtle impact burst at specific screen coordinates */
  public triggerImpactSpark(x: number, y: number, count = 18): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * 2.8;
      this.spawnSpark(
        x,
        y,
        Math.cos(a) * spd,
        Math.sin(a) * spd,
        0.45 + Math.random() * 0.35,
        1.6 + Math.random() * 2.2,
        i % 2 === 0 ? '#FFE8A8' : '#FFB84D',
        'dot',
      );
    }
    this.ensureLoop();
  }

  private ensureLoop(): void {
    if (this.rafId !== 0) return;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  private tick = (now: number): void => {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    const w = window.innerWidth;
    const h = window.innerHeight;
    this.ctx.clearRect(0, 0, w, h);

    // 1. Update & draw expanding shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i];
      ring.life += dt;
      if (ring.life >= ring.maxLife) {
        this.rings.splice(i, 1);
        continue;
      }
      const p = ring.life / ring.maxLife;
      const ease = 1 - Math.pow(1 - p, 3);
      ring.r = 16 + ease * ring.maxR;
      const alpha = (1 - p) * 0.72;

      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      this.ctx.strokeStyle = `rgba(255, 198, 92, ${alpha})`;
      this.ctx.lineWidth = ring.lineWidth * (1 - p * 0.6);
      this.ctx.stroke();

      // Inner rune ring echo
      this.ctx.beginPath();
      this.ctx.arc(ring.x, ring.y, ring.r * 0.82, 0, Math.PI * 2);
      this.ctx.setLineDash([8, 12]);
      this.ctx.strokeStyle = `rgba(245, 235, 214, ${alpha * 0.45})`;
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
      this.ctx.restore();
    }

    // 2. Update & draw flying Bezier orbs
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i];
      orb.t += dt / orb.duration;
      const u = Math.min(1, orb.t);
      const inv = 1 - u;
      const x = inv * inv * orb.sx + 2 * inv * u * orb.cx + u * u * orb.ex;
      const y = inv * inv * orb.sy + 2 * inv * u * orb.cy + u * u * orb.ey;

      // Leave glowing trail sparks along arc
      this.spawnSpark(x, y, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0.32, 2.2, '#FFE08A', 'dot');

      const grad = this.ctx.createRadialGradient(x, y, 1, x, y, 16);
      grad.addColorStop(0, 'rgba(255, 248, 210, 0.98)');
      grad.addColorStop(0.4, 'rgba(255, 184, 77, 0.65)');
      grad.addColorStop(1, 'rgba(255, 184, 77, 0)');
      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 16, 0, Math.PI * 2);
      this.ctx.fill();

      if (orb.t >= 1) {
        this.orbs.splice(i, 1);
        this.triggerImpactSpark(orb.ex, orb.ey, 20);
        orb.onArrive?.();
      }
    }

    // 3. Update & draw sparks / feathers
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      const p = s.life / s.maxLife;
      const alpha = s.kind === 'feather' ? (1 - p * p) * 0.85 : (1 - p) * 0.9;

      s.x += s.vx * (dt * 60);
      s.y += s.vy * (dt * 60);
      if (s.kind === 'feather') {
        s.vx += Math.sin(s.life * 4 + s.rot) * 0.04;
        s.rot += s.vrot * dt;
      } else {
        s.vx *= 0.96;
        s.vy *= 0.96;
      }

      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, alpha);
      this.ctx.translate(s.x, s.y);
      if (s.kind === 'feather') {
        this.ctx.rotate(s.rot);
        this.ctx.fillStyle = s.color;
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, s.size, s.size * 0.28, 0, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        this.ctx.fillStyle = s.color;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, s.size * (1 - p * 0.4), 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();
    }

    if (this.sparks.length > 0 || this.rings.length > 0 || this.orbs.length > 0) {
      this.rafId = requestAnimationFrame(this.tick);
    } else {
      this.rafId = 0;
    }
  };
}
