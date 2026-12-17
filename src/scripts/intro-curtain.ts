interface InkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  delay: number;
  life: number;
  age: number;
  seed: number;
  alpha: number;
  color: string;
}

interface NibDroplet {
  x: number;
  y: number;
  r: number;
  color: string;
  alpha: number;
}

const SESSION_KEY = '0803-intro-seen';

export function initIntroCurtain() {
  const root = document.documentElement;
  const intro = document.querySelector<HTMLElement>('[data-site-intro]');
  if (!intro) {
    root.classList.remove('intro-waiting');
    return;
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (root.classList.contains('no-intro') || reduced.matches) {
    root.classList.remove('intro-waiting');
    delete root.dataset.introLock;
    intro.remove();
    return;
  }

  const canvas = intro.querySelector<HTMLCanvasElement>('[data-intro-canvas]');
  const countEl = intro.querySelector<HTMLElement>('[data-intro-count]');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) {
    root.classList.remove('intro-waiting');
    delete root.dataset.introLock;
    intro.remove();
    return;
  }

  const seenBefore = (() => {
    try { return sessionStorage.getItem(SESSION_KEY) === '1'; } catch { return false; }
  })();
  try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}

  const sigCv = document.createElement('canvas');
  const sigCtx = sigCv.getContext('2d', { willReadFrequently: true });
  if (!sigCtx) {
    root.classList.remove('intro-waiting');
    delete root.dataset.introLock;
    intro.remove();
    return;
  }

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = 1;
  let rafId = 0;
  let phase: 'draw' | 'disperse' | 'done' = 'draw';
  let elapsed = 0;
  let lastNow = 0;
  let timeScale = seenBefore ? 1.6 : 1.0;
  let lifted = false;
  let cleanedUp = false;

  let sigMinX = 0;
  let sigMaxX = width;
  let sigBaselineY = height * 0.58;
  let colCentroidY = new Float32Array(1);
  let particles: InkParticle[] = [];
  const droplets: NibDroplet[] = [];
  let lastDropP = 0;
  let shockR = 0;
  let shockAlpha = 0;
  let safetyTimer = 0;

  const getPalette = () => {
    const dark = root.dataset.theme === 'dark';
    return dark
      ? {
        ink: '#F3F4EE',
        accent: '#A9C0FF',
        gridMinor: 'rgba(189,200,222,0.045)',
        gridMajor: 'rgba(189,200,222,0.09)',
        axis: 'rgba(169,192,255,0.16)',
        bracket: 'rgba(169,192,255,0.34)',
      }
      : {
        ink: '#151820',
        accent: '#204ED8',
        gridMinor: 'rgba(25,29,37,0.042)',
        gridMajor: 'rgba(25,29,37,0.085)',
        axis: 'rgba(32,78,216,0.14)',
        bracket: 'rgba(32,78,216,0.30)',
      };
  };

  const sizeCanvases = () => {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, width <= 640 ? 1.5 : 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sigCv.width = Math.round(width * dpr);
    sigCv.height = Math.round(height * dpr);
    sigCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const bakeSignature = () => {
    const pal = getPalette();
    sigCtx.clearRect(0, 0, width, height);

    // Responsive gallery-scale architectural ruling-pen typography (never clips on mobile!)
    const maxFontByW = width <= 640 ? width * 0.34 : width * 0.25;
    const fontSize = Math.round(Math.max(88, Math.min(maxFontByW, height * 0.36, 260)));

    sigCtx.save();
    sigCtx.translate(width * 0.5, height * 0.485);
    sigCtx.rotate(-0.042);
    sigCtx.font = `700 ${fontSize}px "Qwitcher Grypen", Georgia, serif`;
    sigCtx.textBaseline = 'middle';
    sigCtx.textAlign = 'left';

    const parts = [
      { text: 'Y1', color: pal.ink },
      { text: 'X', color: pal.accent },
      { text: '1n', color: pal.ink },
      { text: '.', color: pal.accent },
    ];
    const totalW = sigCtx.measureText('Y1X1n.').width;
    let cx = -totalW * 0.5;
    for (const part of parts) {
      sigCtx.fillStyle = part.color;
      sigCtx.fillText(part.text, cx, 0);
      cx += sigCtx.measureText(part.text).width;
    }
    sigCtx.restore();

    // Scan exact ink bounds & vertical stroke centroid per CSS-pixel column
    const raw = sigCtx.getImageData(0, 0, sigCv.width, sigCv.height).data;
    const iw = sigCv.width;
    const ih = sigCv.height;
    const rawCentroids = new Float32Array(width);
    let minX = width;
    let maxX = 0;
    let maxY = 0;
    let lastY = height * 0.485;

    for (let x = 0; x < width; x++) {
      const px = Math.min(iw - 1, Math.round(x * dpr));
      let sumY = 0;
      let cnt = 0;
      for (let y = 0; y < height; y += 2) {
        const py = Math.min(ih - 1, Math.round(y * dpr));
        if (raw[(py * iw + px) * 4 + 3] > 60) {
          sumY += y;
          cnt++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
      if (cnt > 0) lastY = sumY / cnt;
      rawCentroids[x] = lastY;
    }

    // Smooth vertical nib trajectory so the glowing ruling-pen tip glides gracefully
    colCentroidY = new Float32Array(width);
    const radius = 10;
    for (let x = 0; x < width; x++) {
      let s = 0;
      let n = 0;
      for (let k = Math.max(0, x - radius); k <= Math.min(width - 1, x + radius); k++) {
        s += rawCentroids[k];
        n++;
      }
      colCentroidY[x] = n ? s / n : height * 0.485;
    }

    sigMinX = Math.max(18, minX - 14);
    sigMaxX = Math.min(width - 18, maxX + 14);
    sigBaselineY = Math.min(height - 56, Math.max(height * 0.56, maxY + 4));
  };

  const drawDraftChrome = (alpha: number, progress: number) => {
    if (alpha <= 0.01) return;
    const pal = getPalette();
    ctx.save();

    // Subtle 28px / 112px drafting grid matching Hero blueprint
    const minor = 28;
    const major = 112;
    const ox = (width % major) * 0.5;
    const oy = (height % major) * 0.5;

    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1;
    ctx.strokeStyle = pal.gridMinor;
    ctx.beginPath();
    for (let x = ox; x < width; x += minor) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
    for (let y = oy; y < height; y += minor) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
    ctx.stroke();

    ctx.strokeStyle = pal.gridMajor;
    ctx.beginPath();
    for (let x = ox; x < width; x += major) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
    for (let y = oy; y < height; y += major) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
    ctx.stroke();

    // Crisp architectural viewfinder corner ticks
    const m = width <= 640 ? 18 : 28;
    const b = 11;
    ctx.strokeStyle = pal.bracket;
    ctx.beginPath();
    ctx.moveTo(m, m + b); ctx.lineTo(m, m); ctx.lineTo(m + b, m);
    ctx.moveTo(width - m - b, m); ctx.lineTo(width - m, m); ctx.lineTo(width - m, m + b);
    ctx.moveTo(m, height - m - b); ctx.lineTo(m, height - m); ctx.lineTo(m + b, height - m);
    ctx.moveTo(width - m - b, height - m); ctx.lineTo(width - m, height - m); ctx.lineTo(width - m, height - m - b);
    ctx.stroke();

    // Delicate baseline ruling-pen guide extending as the signature writes
    const lineStart = Math.max(m + 14, sigMinX - 24);
    const lineEnd = Math.min(width - m - 14, sigMaxX + 28);
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(lineStart, sigBaselineY + 14);
    ctx.lineTo(lineStart + (lineEnd - lineStart) * Math.min(1, progress * 1.3), sigBaselineY + 14);
    ctx.stroke();

    ctx.restore();
  };

  const drawCobaltFlourish = (
    targetCtx: CanvasRenderingContext2D,
    prog: number,
  ): { x: number; y: number } | null => {
    if (prog <= 0.004) return null;
    const pal = getPalette();
    const span = Math.max(80, sigMaxX - sigMinX);
    const x0 = sigMinX + span * 0.04;
    const x1 = Math.min(width - 20, sigMaxX + Math.min(22, span * 0.05));
    const y0 = sigBaselineY + 8;
    const y1 = sigBaselineY - 10;
    const cx1 = x0 + (x1 - x0) * 0.34;
    const cy1 = y0 - 16;
    const cx2 = x0 + (x1 - x0) * 0.74;
    const cy2 = y1 - 7;

    const evalPt = (t: number) => {
      const u = 1 - t;
      return {
        x: u * u * u * x0 + 3 * u * u * t * cx1 + 3 * u * t * t * cx2 + t * t * t * x1,
        y: u * u * u * y0 + 3 * u * u * t * cy1 + 3 * u * t * t * cy2 + t * t * t * y1,
        dx: 3 * u * u * (cx1 - x0) + 6 * u * t * (cx2 - cx1) + 3 * t * t * (x1 - cx2),
        dy: 3 * u * u * (cy1 - y0) + 6 * u * t * (cy2 - cy1) + 3 * t * t * (y1 - cy2),
      };
    };

    // Continuous tapered calligraphic ribbon polygon (zero dotted gaps at any DPI/viewport)
    const steps = Math.max(12, Math.round(68 * prog));
    const maxHalfW = width <= 640 ? 2.1 : 2.75;
    const upperX: number[] = [];
    const upperY: number[] = [];
    const lowerX: number[] = [];
    const lowerY: number[] = [];
    let tipX = x0;
    let tipY = y0;

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * prog;
      const pt = evalPt(t);
      const len = Math.hypot(pt.dx, pt.dy) || 1;
      const nx = -pt.dy / len;
      const ny = pt.dx / len;
      // Smooth fountain-pen swell that tapers cleanly into razor points at both ends
      const env = Math.sin(t * Math.PI);
      const halfW = Math.max(0.2, env * maxHalfW * (1 - t * 0.28));
      upperX.push(pt.x + nx * halfW);
      upperY.push(pt.y + ny * halfW);
      lowerX.push(pt.x - nx * halfW);
      lowerY.push(pt.y - ny * halfW);
      tipX = pt.x;
      tipY = pt.y;
    }

    targetCtx.save();
    targetCtx.fillStyle = pal.accent;
    targetCtx.beginPath();
    targetCtx.moveTo(upperX[0], upperY[0]);
    for (let i = 1; i <= steps; i++) targetCtx.lineTo(upperX[i], upperY[i]);
    for (let i = steps; i >= 0; i--) targetCtx.lineTo(lowerX[i], lowerY[i]);
    targetCtx.closePath();
    targetCtx.fill();
    targetCtx.restore();

    return { x: tipX, y: tipY };
  };

  const spawnInkMist = () => {
    const pal = getPalette();
    drawCobaltFlourish(sigCtx, 1);
    const raw = sigCtx.getImageData(0, 0, sigCv.width, sigCv.height).data;
    const iw = sigCv.width;
    const ih = sigCv.height;
    const stride = Math.round((width <= 640 ? 4.4 : 3.6) * dpr);
    const span = Math.max(1, sigMaxX - sigMinX);
    particles = [];

    for (let py = 0; py < ih; py += stride) {
      for (let px = 0; px < iw; px += stride) {
        const idx = (py * iw + px) * 4;
        const a = raw[idx + 3];
        if (a > 72) {
          const x = px / dpr;
          const y = py / dpr;
          const normX = Math.max(0, Math.min(1, (x - sigMinX) / span));
          const isBlue = Math.abs(raw[idx + 2] - raw[idx]) > 35;
          particles.push({
            x,
            y,
            vx: 50 + Math.random() * 68 + (1 - normX) * 22,
            vy: -28 - Math.random() * 52,
            size: isBlue ? (1.35 + Math.random() * 1.7) : (1.05 + Math.random() * 1.45),
            delay: normX * 0.30 + Math.random() * 0.16,
            life: 0.68 + Math.random() * 0.54,
            age: 0,
            seed: Math.random() * Math.PI * 2,
            alpha: Math.min(1, a / 215),
            color: isBlue ? pal.accent : pal.ink,
          });
        }
      }
    }
  };

  const accelerate = () => {
    if (phase === 'done') return;
    timeScale = Math.max(timeScale, 3.6);
  };

  const removeInputListeners = () => {
    window.removeEventListener('pointerdown', accelerate);
    window.removeEventListener('keydown', accelerate);
    window.removeEventListener('wheel', accelerate);
    window.removeEventListener('touchstart', accelerate);
  };

  const finishAndCleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    phase = 'done';
    cancelAnimationFrame(rafId);
    window.clearTimeout(safetyTimer);
    removeInputListeners();
    root.classList.remove('intro-waiting');
    delete root.dataset.introLock;
    if (!lifted) {
      lifted = true;
      window.dispatchEvent(new CustomEvent('0803:intro-lift'));
    }
    intro.remove();
  };

  const triggerLift = () => {
    if (lifted) return;
    lifted = true;
    phase = 'disperse';
    spawnInkMist();
    shockR = 18;
    shockAlpha = 0.52;
    intro.dataset.lifting = 'true';
    intro.style.pointerEvents = 'none';
    root.classList.remove('intro-waiting');
    delete root.dataset.introLock;
    window.dispatchEvent(new CustomEvent('0803:intro-lift'));
  };

  const drawDur = 1.42;
  const holdDur = 0.34;
  const liftAt = drawDur + holdDur;

  const tick = (now: number) => {
    if (cleanedUp) return;
    const rawDt = Math.max(0.001, Math.min((now - lastNow) / 1000, 0.05));
    const dt = rawDt * timeScale;
    lastNow = now;
    elapsed += dt;

    const pal = getPalette();
    ctx.clearRect(0, 0, width, height);

    if (phase === 'draw') {
      const p = Math.min(1, elapsed / drawDur);
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      if (countEl) countEl.textContent = String(Math.round(p * 100)).padStart(3, '0');

      const chromeAlpha = Math.min(1, elapsed / 0.24);
      drawDraftChrome(chromeAlpha, eased);

      // Angled -24deg wet-ink writing reveal matching italic calligraphy slant
      const slantDx = Math.min(68, width * 0.09);
      const sigWriteP = Math.min(1, p / 0.80);
      const sigEased = sigWriteP < 0.5
        ? 2 * sigWriteP * sigWriteP
        : 1 - Math.pow(-2 * sigWriteP + 2, 2) / 2;
      const leadX = sigMinX - 8 + (sigMaxX - sigMinX + slantDx + 18) * sigEased;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(leadX + slantDx, 0);
      ctx.lineTo(leadX - slantDx, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(sigCv, 0, 0, width, height);
      ctx.restore();

      for (let i = 0; i < droplets.length; i++) {
        const dr = droplets[i];
        ctx.fillStyle = dr.color;
        ctx.globalAlpha = dr.alpha;
        ctx.beginPath();
        ctx.arc(dr.x, dr.y, dr.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const flourishRaw = Math.max(0, Math.min(1, (p - 0.68) / 0.32));
      const flourishEased = 1 - Math.pow(1 - flourishRaw, 3);
      const flourishTip = drawCobaltFlourish(ctx, flourishEased);

      // Ruling-pen nib gleam: tracks actual letterform centroid while writing, then glides along the cobalt underline sweep
      if (sigWriteP < 0.96) {
        const nibX = Math.max(sigMinX, Math.min(sigMaxX, Math.round(leadX - slantDx * 0.35)));
        const nibY = colCentroidY[nibX] || height * 0.485;

        if (sigWriteP > 0.08 && sigWriteP - lastDropP > 0.11 && droplets.length < 12) {
          lastDropP = sigWriteP;
          const a = -0.6 + (Math.random() - 0.5) * 1.4;
          const d = 10 + Math.random() * 18;
          droplets.push({
            x: nibX + Math.cos(a) * d,
            y: nibY + Math.sin(a) * d,
            r: 0.8 + Math.random() * 1.15,
            color: sigWriteP > 0.34 && sigWriteP < 0.62 ? pal.accent : pal.ink,
            alpha: 0.38 + Math.random() * 0.30,
          });
        }

        const nibFade = sigWriteP > 0.86 ? (0.96 - sigWriteP) / 0.10 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, nibFade));
        ctx.shadowColor = pal.accent;
        ctx.shadowBlur = 14;
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.arc(nibX, nibY, 2.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (flourishTip && flourishRaw < 0.99) {
        const tipFade = flourishRaw > 0.82 ? (0.99 - flourishRaw) / 0.17 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, tipFade));
        ctx.shadowColor = pal.accent;
        ctx.shadowBlur = 12;
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.arc(flourishTip.x, flourishTip.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (elapsed >= liftAt) {
        triggerLift();
      }
      rafId = requestAnimationFrame(tick);
    } else if (phase === 'disperse') {
      const t = elapsed - liftAt;

      if (shockAlpha > 0.01) {
        shockR += 720 * dt;
        shockAlpha *= Math.exp(-5.8 * dt);
        ctx.save();
        ctx.strokeStyle = pal.accent;
        ctx.globalAlpha = shockAlpha;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.485, shockR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      let alive = 0;
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        if (t < pt.delay) {
          ctx.fillStyle = pt.color;
          ctx.globalAlpha = pt.alpha;
          ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
          alive++;
          continue;
        }
        pt.age += dt;
        const k = pt.age / pt.life;
        if (k >= 1) continue;
        alive++;
        const curlX = Math.sin(pt.y * 0.024 + pt.age * 4.8 + pt.seed) * 28;
        const curlY = Math.cos(pt.x * 0.02 - pt.age * 4.0 + pt.seed) * 20;
        pt.x += (pt.vx + curlX) * dt;
        pt.y += (pt.vy + curlY) * dt;
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = (1 - k) * (1 - k) * pt.alpha * 0.9;
        const s = pt.size * (1 - k * 0.22);
        ctx.fillRect(pt.x, pt.y, s, s);
      }
      ctx.globalAlpha = 1;

      if (alive > 0 && t < 1.55) {
        rafId = requestAnimationFrame(tick);
      } else {
        finishAndCleanup();
      }
    }
  };

  root.dataset.introLock = 'true';
  window.addEventListener('pointerdown', accelerate, { passive: true });
  window.addEventListener('keydown', accelerate, { passive: true });
  window.addEventListener('wheel', accelerate, { passive: true });
  window.addEventListener('touchstart', accelerate, { passive: true });
  reduced.addEventListener('change', () => { if (reduced.matches) finishAndCleanup(); });
  window.addEventListener('resize', () => {
    if (phase === 'draw') {
      sizeCanvases();
      bakeSignature();
    }
  }, { passive: true });

  // Hard fail-safe so a backgrounded tab or stalled font can never leave the curtain stuck
  safetyTimer = window.setTimeout(finishAndCleanup, 4800);

  const fontReady = document.fonts?.load
    ? Promise.race([
      document.fonts.load('700 120px "Qwitcher Grypen"', 'Y1X1n.').catch(() => {}),
      new Promise((resolve) => window.setTimeout(resolve, 420)),
    ])
    : Promise.resolve();

  fontReady.then(() => {
    if (cleanedUp) return;
    sizeCanvases();
    bakeSignature();
    lastNow = performance.now();
    rafId = requestAnimationFrame(tick);
  });
}
