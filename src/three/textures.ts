import * as THREE from 'three';

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/** Procedural brushed brass / antique gold metallic bump & color variation */
export function createBrushedBrassTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size);

  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const y = Math.random() * size;
    const alpha = 0.04 + Math.random() * 0.12;
    ctx.strokeStyle = Math.random() > 0.45 ? `rgba(255,235,175,${alpha})` : `rgba(80,55,20,${alpha})`;
    ctx.lineWidth = 0.6 + Math.random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y + (Math.random() - 0.5) * 3);
    ctx.stroke();
  }

  // Etched seam grooves for Snitch & brass rims
  ctx.strokeStyle = 'rgba(40, 26, 8, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.5);
  ctx.lineTo(size, size * 0.5);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural dark walnut / elderwood grain texture */
export function createElderWoodTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size);

  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0, '#1f1611');
  grad.addColorStop(0.5, '#332318');
  grad.addColorStop(1, '#1a120d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const x = Math.random() * size;
    const w = 1 + Math.random() * 3;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(92, 62, 38, 0.18)' : 'rgba(10, 6, 4, 0.25)';
    ctx.fillRect(x, 0, w, size);
  }

  // Subtle carved runes / rings
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.14)';
  ctx.lineWidth = 1.5;
  for (let r = 24; r < size; r += 48) {
    ctx.beginPath();
    ctx.moveTo(0, r);
    ctx.lineTo(size, r);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural dark leather cover with embossed golden rune circle for the Midnight Grimoire */
export function createGrimoireCoverTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  // Midnight charcoal-brown leather base
  ctx.fillStyle = '#181412';
  ctx.fillRect(0, 0, size, size);

  // Fine pebble grain
  for (let i = 0; i < 2800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.7 + Math.random() * 1.4;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,220,160,0.03)' : 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, y, r, r);
  }

  // Ornate border frame
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 5;
  ctx.strokeRect(32, 32, size - 64, size - 64);

  ctx.strokeStyle = 'rgba(255, 184, 77, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, size - 96, size - 96);

  // Center luminous rune circle
  const cx = size * 0.5;
  const cy = size * 0.5;

  const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 155);
  glow.addColorStop(0, 'rgba(255, 184, 77, 0.25)');
  glow.addColorStop(0.55, 'rgba(217, 164, 65, 0.08)');
  glow.addColorStop(1, 'rgba(217, 164, 65, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 155, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#f2bf5e';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, 98, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.stroke();

  // Hexagram / star geometry inside rune circle
  for (let s = 0; s < 2; s++) {
    ctx.beginPath();
    for (let i = 0; i <= 3; i++) {
      const a = (i * (Math.PI * 2)) / 3 + s * (Math.PI / 3) - Math.PI / 2;
      const px = cx + Math.cos(a) * 96;
      const py = cy + Math.sin(a) * 96;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(255, 200, 96, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Tiny glyph ticks around ring
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI * 2) / 24;
    const x1 = cx + Math.cos(a) * 102;
    const y1 = cy + Math.sin(a) * 102;
    const x2 = cx + Math.cos(a) * 114;
    const y2 = cy + Math.sin(a) * 114;
    ctx.strokeStyle = i % 2 === 0 ? '#ffd27a' : 'rgba(217,164,65,0.6)';
    ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Center diamond sigil
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 18);
  ctx.lineTo(cx + 12, cy);
  ctx.lineTo(cx, cy + 18);
  ctx.lineTo(cx - 12, cy);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural aged parchment edge texture for book pages */
export function createPagesTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = createCanvas(size);
  ctx.fillStyle = '#cbb792';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(60, 42, 22, 0.22)' : 'rgba(255, 245, 220, 0.14)';
    ctx.fillRect(0, y, size, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural dark obsidian-emerald stone texture for the showroom floor */
export function createObsidianFloorTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  ctx.fillStyle = '#0c1311';
  ctx.fillRect(0, 0, size, size);

  // Subtle emerald-gold veining
  for (let v = 0; v < 26; v++) {
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 10; s++) {
      x += (Math.random() - 0.5) * 90;
      y += (Math.random() - 0.5) * 90;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      v % 4 === 0 ? 'rgba(217, 164, 65, 0.045)' : 'rgba(28, 52, 44, 0.18)';
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.stroke();
  }

  // Faint architectural tile grid
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.05)';
  ctx.lineWidth = 1;
  for (let p = 0; p < size; p += 128) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft radial glow texture for floor shadow pools and candle decals — fades to 0% before edge */
export function createSoftGlowTexture(innerHex: string, outerRgba = 'rgba(0,0,0,0)'): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = createCanvas(size);
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size * 0.46);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.4, innerHex.replace(')', ', 0.28)').replace('rgb', 'rgba'));
  grad.addColorStop(0.82, innerHex.replace(')', ', 0.04)').replace('rgb', 'rgba'));
  grad.addColorStop(1, outerRgba);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
