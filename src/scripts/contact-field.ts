interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
}

export interface ContactFieldHandle {
  emitPulse: (clientX: number, clientY: number, strength?: number) => void;
}

const BUCKET_COUNT = 6;
const BUCKET_WIDTHS = [1.0, 1.12, 1.26, 1.4, 1.56, 1.72];

export function initContactField(): ContactFieldHandle {
  const noop: ContactFieldHandle = { emitPulse: () => {} };
  const footer = document.querySelector<HTMLElement>('.site-footer');
  const canvas = footer?.querySelector<HTMLCanvasElement>('[data-contact-field]');
  const ctx = canvas?.getContext('2d');
  if (!footer || !canvas || !ctx) return noop;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cols = 0;
  let rows = 0;
  let offsetX = 0;
  let offsetY = 0;
  let spacing = 46;
  let welcomed = false;

  // Pre-computed palette lookup tables (zero string allocations per frame)
  const levelStyles: string[] = new Array(BUCKET_COUNT).fill('rgba(96,104,112,0.14)');
  let tipStyle = 'rgba(32,78,216,0.72)';

  // Pre-allocated flat segment buckets: [x0, y0, x1, y1, ...]
  const buckets: number[][] = Array.from({ length: BUCKET_COUNT }, () => []);
  const tips: number[] = [];

  let visible = false;
  let frame = 0;
  let lastTime = 0;
  let elapsed = 0;
  let footerRect: DOMRect | null = null;

  let pointerInside = false;
  let targetX = 0;
  let targetY = 0;
  let px = 0;
  let py = 0;
  let pointerEnergy = 0;

  const waves: Shockwave[] = [];

  let colorsDirty = false;
  let themeTarget = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
  let themeT = themeTarget;

  const applyColorsFor = (t: number) => {
    const mix = (a: number, b: number) => Math.round(a + (b - a) * t);
    const baseRgb: [number, number, number] = [mix(96, 158), mix(104, 168), mix(112, 186)];
    const accentRgb: [number, number, number] = [mix(32, 169), mix(78, 192), mix(216, 255)];
    for (let i = 0; i < BUCKET_COUNT; i++) {
      const k = i / (BUCKET_COUNT - 1);
      const r = Math.round(baseRgb[0] + (accentRgb[0] - baseRgb[0]) * k);
      const g = Math.round(baseRgb[1] + (accentRgb[1] - baseRgb[1]) * k);
      const b = Math.round(baseRgb[2] + (accentRgb[2] - baseRgb[2]) * k);
      const a = 0.14 + k * 0.64;
      levelStyles[i] = `rgba(${r},${g},${b},${a.toFixed(3)})`;
    }
    tipStyle = `rgba(${accentRgb[0]},${accentRgb[1]},${accentRgb[2]},0.76)`;
    colorsDirty = false;
  };

  const readColors = () => {
    themeTarget = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    themeT = themeTarget;
    applyColorsFor(themeT);
  };

  const resize = () => {
    footerRect = null;
    const rect = footer.getBoundingClientRect();
    const nextW = Math.max(1, Math.round(rect.width));
    const nextH = Math.max(1, Math.round(rect.height));
    const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (nextW === width && nextH === height && nextDpr === dpr) return;
    width = nextW;
    height = nextH;
    dpr = nextDpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    spacing = width < 600 ? 52 : 46;
    cols = Math.max(2, Math.floor(width / spacing));
    rows = Math.max(2, Math.floor(height / spacing));
    offsetX = (width - (cols - 1) * spacing) * 0.5;
    offsetY = (height - (rows - 1) * spacing) * 0.5;
    if (visible && !document.hidden) draw();
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    for (let b = 0; b < BUCKET_COUNT; b++) buckets[b].length = 0;
    tips.length = 0;

    const radius = 260;
    const radiusSq = radius * radius;
    const waveBand = 64;
    const waveCount = waves.length;
    const hasPointer = pointerEnergy > 0.005;
    const isReduced = reduced.matches;

    for (let r = 0; r < rows; r++) {
      const gy = offsetY + r * spacing;
      const edgeY = Math.min(1, Math.min(gy / 44, (height - gy) / 44));
      const cosGy = isReduced ? 0 : Math.cos(gy * 0.0095 - elapsed * 0.55) * 0.42;

      for (let c = 0; c < cols; c++) {
        const gx = offsetX + c * spacing;
        const edgeX = Math.min(1, Math.min(gx / 44, (width - gx) / 44));
        const edgeMask = Math.min(edgeX, edgeY);
        if (edgeMask <= 0.05) continue;

        let angle = isReduced ? -0.65 : Math.sin(gx * 0.0075 + elapsed * 0.72) * 0.48 + cosGy;
        let highlight = 0;
        let length = 7.5;

        if (hasPointer) {
          const dx = px - gx;
          const dy = py - gy;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq) {
            const dist = Math.sqrt(distSq);
            const norm = 1 - dist / radius;
            const m = norm * norm * pointerEnergy;
            const targetAngle = Math.atan2(dy, dx);
            let diff = targetAngle - angle;
            if (diff > Math.PI) diff -= Math.PI * 2;
            else if (diff < -Math.PI) diff += Math.PI * 2;
            angle += diff * Math.min(1, m * 1.15);
            if (m > highlight) highlight = m;
            length += m * 9.5;
          }
        }

        for (let w = 0; w < waveCount; w++) {
          const wave = waves[w];
          const dx = gx - wave.x;
          const dy = gy - wave.y;
          const maxR = wave.radius + waveBand;
          const minR = Math.max(0, wave.radius - waveBand);
          const distSq = dx * dx + dy * dy;
          if (distSq > maxR * maxR || distSq < minR * minR) continue;
          const dist = Math.sqrt(distSq);
          const deltaR = Math.abs(dist - wave.radius);
          if (deltaR < waveBand) {
            const fade = Math.max(0, 1 - wave.radius / wave.maxRadius);
            const crest = (1 - deltaR / waveBand) ** 2 * fade * wave.strength;
            const radialAngle = Math.atan2(dy, dx);
            let diff = radialAngle - angle;
            if (diff > Math.PI) diff -= Math.PI * 2;
            else if (diff < -Math.PI) diff += Math.PI * 2;
            angle += diff * Math.min(1, crest * 1.1);
            if (crest * 1.05 > highlight) highlight = crest * 1.05;
            length += crest * 9;
          }
        }

        const t = Math.min(1, highlight * (0.45 + edgeMask * 0.55));
        const bucketIdx = Math.min(BUCKET_COUNT - 1, Math.floor(t * BUCKET_COUNT));
        const half = length * 0.5;
        const dxHalf = Math.cos(angle) * half;
        const dyHalf = Math.sin(angle) * half;

        buckets[bucketIdx].push(gx - dxHalf, gy - dyHalf, gx + dxHalf, gy + dyHalf);
        if (t > 0.36) {
          tips.push(gx + dxHalf, gy + dyHalf, 1.4 + t * 0.8);
        }
      }
    }

    // Batched render: at most 6 stroke() calls + 1 fill() call for the entire footer
    for (let b = 0; b < BUCKET_COUNT; b++) {
      const segs = buckets[b];
      if (!segs.length) continue;
      ctx.strokeStyle = levelStyles[b];
      ctx.lineWidth = BUCKET_WIDTHS[b];
      ctx.beginPath();
      for (let i = 0; i < segs.length; i += 4) {
        ctx.moveTo(segs[i], segs[i + 1]);
        ctx.lineTo(segs[i + 2], segs[i + 3]);
      }
      ctx.stroke();
    }

    if (tips.length) {
      ctx.fillStyle = tipStyle;
      ctx.beginPath();
      for (let i = 0; i < tips.length; i += 3) {
        const tx = tips[i];
        const ty = tips[i + 1];
        const tr = tips[i + 2];
        ctx.moveTo(tx + tr, ty);
        ctx.arc(tx, ty, tr, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  };

  const loop = (now: number) => {
    if (!visible || document.hidden || reduced.matches) {
      frame = 0;
      return;
    }
    const dt = Math.max(0.001, Math.min((now - lastTime) / 1000, 0.05));
    lastTime = now;
    elapsed += dt;

    if (Math.abs(themeTarget - themeT) > 0.002) {
      themeT += (themeTarget - themeT) * (1 - Math.exp(-15 * dt));
      if (Math.abs(themeTarget - themeT) <= 0.004) themeT = themeTarget;
      applyColorsFor(themeT);
    }

    const pEase = 1 - Math.exp(-12 * dt);
    px += (targetX - px) * pEase;
    py += (targetY - py) * pEase;
    pointerEnergy += ((pointerInside ? 1 : 0) - pointerEnergy) * (1 - Math.exp(-7 * dt));

    for (let i = waves.length - 1; i >= 0; i--) {
      waves[i].radius += 560 * dt;
      if (waves[i].radius >= waves[i].maxRadius) waves.splice(i, 1);
    }

    draw();
    frame = requestAnimationFrame(loop);
  };

  const sync = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!visible || document.hidden) return;
    if (reduced.matches) {
      waves.length = 0;
      pointerEnergy = 0;
      draw();
      return;
    }
    lastTime = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const emitPulse = (clientX: number, clientY: number, strength = 1) => {
    if (reduced.matches || !visible || document.hidden) return;
    const rect = footer.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const maxRadius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) + 80;
    waves.push({ x, y, radius: 12, maxRadius, strength });
    if (waves.length > 4) waves.shift();
  };

  footer.addEventListener('pointerenter', (event) => {
    if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
    footerRect = footer.getBoundingClientRect();
    targetX = event.clientX - footerRect.left;
    targetY = event.clientY - footerRect.top;
    px = targetX;
    py = targetY;
    pointerInside = true;
  });

  footer.addEventListener('pointermove', (event) => {
    if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
    if (!footerRect) footerRect = footer.getBoundingClientRect();
    targetX = event.clientX - footerRect.left;
    targetY = event.clientY - footerRect.top;
    pointerInside = true;
  }, { passive: true });

  footer.addEventListener('pointerleave', () => {
    pointerInside = false;
    footerRect = null;
  });

  footer.addEventListener('pointerdown', (event) => {
    if (reduced.matches) return;
    emitPulse(event.clientX, event.clientY, 0.95);
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && colorsDirty) readColors();
    sync();
    if (visible && !welcomed && !reduced.matches) {
      welcomed = true;
      const arrow = footer.querySelector<HTMLElement>('.contact-arrow');
      if (arrow) {
        window.setTimeout(() => {
          if (!visible || document.hidden || reduced.matches) return;
          const r = arrow.getBoundingClientRect();
          emitPulse(r.left + r.width / 2, r.top + r.height / 2, 1.05);
        }, 360);
      }
    }
  }, { rootMargin: '60px 0px' }).observe(footer);

  new ResizeObserver(resize).observe(footer);
  new MutationObserver(() => {
    themeTarget = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    if (!visible || document.hidden) {
      colorsDirty = true;
      return;
    }
    if (reduced.matches) {
      themeT = themeTarget;
      applyColorsFor(themeT);
      draw();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  window.addEventListener('scroll', () => { footerRect = null; }, { passive: true });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);

  readColors();
  resize();
  sync();

  return { emitPulse };
}
