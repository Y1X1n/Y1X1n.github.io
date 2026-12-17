interface MergePacket {
  track: number;
  t: number;
  speed: number;
  isLive: boolean;
  boosted: boolean;
}

interface MergeRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  isLive: boolean;
}

export interface OssGraphHandle {
  emitMerge: (sourceClientX?: number, sourceClientY?: number, isLive?: boolean) => void;
}

const DASH_PATTERN = [4, 7];
const DASH_EMPTY: number[] = [];

interface Point2D {
  x: number;
  y: number;
}

function cubicPointOut(
  p0x: number, p0y: number,
  c1x: number, c1y: number,
  c2x: number, c2y: number,
  p1x: number, p1y: number,
  t: number,
  out: Point2D,
) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  out.x = uuu * p0x + 3 * uu * t * c1x + 3 * u * tt * c2x + ttt * p1x;
  out.y = uuu * p0y + 3 * uu * t * c1y + 3 * u * tt * c2y + ttt * p1y;
}

interface BranchCurve {
  y0: number;
  y1: number;
  xStart: number;
  xMerge: number;
  xEnd: number;
}

export function initOssGraph(): OssGraphHandle {
  const noop: OssGraphHandle = { emitMerge: () => {} };
  const section = document.querySelector<HTMLElement>('.oss-section');
  const canvas = section?.querySelector<HTMLCanvasElement>('[data-oss-graph]');
  const ctx = canvas?.getContext('2d');
  if (!section || !canvas || !ctx) return noop;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

  let width = 0;
  let height = 0;
  let dpr = 1;
  let visible = false;
  let frame = 0;
  let lastTime = 0;
  let spawnTimer = 0;
  let pointerX = 0.5;
  let pointerY = 0.5;
  let smoothPx = 0.5;
  let smoothPy = 0.5;
  let sectionRect: DOMRect | null = null;

  let lineRgb: [number, number, number] = [96, 104, 112];
  let accentRgb: [number, number, number] = [32, 78, 216];
  let liveRgb: [number, number, number] = [21, 128, 61];
  let trunkStyle = 'rgba(96,104,112,0.12)';
  let branchStyle = 'rgba(96,104,112,0.16)';
  let junctionStyle = 'rgba(32,78,216,0.22)';
  let packetStyles = {
    accentSoft: 'rgba(32,78,216,0.38)',
    accentBoost: 'rgba(32,78,216,0.65)',
    accentHead: 'rgba(32,78,216,0.65)',
    accentHeadBoost: 'rgba(32,78,216,0.92)',
    liveSoft: 'rgba(21,128,61,0.38)',
    liveBoost: 'rgba(21,128,61,0.65)',
    liveHead: 'rgba(21,128,61,0.65)',
    liveHeadBoost: 'rgba(21,128,61,0.92)',
  };

  let tracks: BranchCurve[] = [];
  const packets: MergePacket[] = [];
  const ripples: MergeRipple[] = [];

  let colorsDirty = false;
  let themeTarget = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
  let themeT = themeTarget;

  const applyColorsFor = (t: number) => {
    const mix = (a: number, b: number) => Math.round(a + (b - a) * t);
    lineRgb = [mix(96, 158), mix(104, 168), mix(112, 186)];
    accentRgb = [mix(32, 169), mix(78, 192), mix(216, 255)];
    liveRgb = [mix(21, 52), mix(128, 211), mix(61, 153)];
    trunkStyle = `rgba(${lineRgb[0]},${lineRgb[1]},${lineRgb[2]},0.12)`;
    branchStyle = `rgba(${lineRgb[0]},${lineRgb[1]},${lineRgb[2]},0.16)`;
    junctionStyle = `rgba(${accentRgb[0]},${accentRgb[1]},${accentRgb[2]},0.22)`;
    packetStyles = {
      accentSoft: `rgba(${accentRgb[0]},${accentRgb[1]},${accentRgb[2]},0.38)`,
      accentBoost: `rgba(${accentRgb[0]},${accentRgb[1]},${accentRgb[2]},0.65)`,
      accentHead: `rgba(${accentRgb[0]},${accentRgb[1]},${accentRgb[2]},0.65)`,
      accentHeadBoost: `rgba(${accentRgb[0]},${accentRgb[1]},${accentRgb[2]},0.92)`,
      liveSoft: `rgba(${liveRgb[0]},${liveRgb[1]},${liveRgb[2]},0.38)`,
      liveBoost: `rgba(${liveRgb[0]},${liveRgb[1]},${liveRgb[2]},0.65)`,
      liveHead: `rgba(${liveRgb[0]},${liveRgb[1]},${liveRgb[2]},0.65)`,
      liveHeadBoost: `rgba(${liveRgb[0]},${liveRgb[1]},${liveRgb[2]},0.92)`,
    };
    colorsDirty = false;
  };

  const readColors = () => {
    themeTarget = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    themeT = themeTarget;
    applyColorsFor(themeT);
  };

  const buildTracks = () => {
    const mainTop = Math.min(186, height * 0.2);
    const mainMid = height * 0.52;
    const mainBot = height * 0.84;
    if (width < 640) {
      tracks = [
        { xStart: -16, xMerge: width * 0.68, xEnd: width + 16, y0: mainTop + 34, y1: mainTop },
        { xStart: -16, xMerge: width * 0.52, xEnd: width + 16, y0: mainMid + 40, y1: mainMid },
        { xStart: -16, xMerge: width * 0.72, xEnd: width + 16, y0: mainBot - 36, y1: mainBot },
      ];
      return;
    }
    tracks = [
      { xStart: -20, xMerge: width * 0.62, xEnd: width + 20, y0: mainTop + 42, y1: mainTop },
      { xStart: -20, xMerge: width * 0.78, xEnd: width + 20, y0: mainTop - 34, y1: mainTop },
      { xStart: -20, xMerge: width * 0.44, xEnd: width + 20, y0: mainMid + 52, y1: mainMid },
      { xStart: -20, xMerge: width * 0.72, xEnd: width + 20, y0: mainMid - 44, y1: mainMid },
      { xStart: -20, xMerge: width * 0.56, xEnd: width + 20, y0: mainBot - 40, y1: mainBot },
    ];
  };

  const samplePt: Point2D = { x: 0, y: 0 };
  const headPt: Point2D = { x: 0, y: 0 };
  const trunkYs = [0, 0, 0];

  const pointOnTrackOut = (track: BranchCurve, t: number, parallaxY: number, out: Point2D) => {
    const span = track.xEnd - track.xStart;
    const x = track.xStart + span * t;
    const mergeNorm = (track.xMerge - track.xStart) / span;
    const curveStartNorm = Math.max(0.08, mergeNorm - 0.24);
    const y0 = track.y0 + parallaxY;
    const y1 = track.y1 + parallaxY * 0.5;
    if (t <= curveStartNorm) { out.x = x; out.y = y0; return; }
    if (t >= mergeNorm) { out.x = x; out.y = y1; return; }
    const localT = (t - curveStartNorm) / (mergeNorm - curveStartNorm);
    const x0 = track.xStart + span * curveStartNorm;
    const x1 = track.xMerge;
    const midX = (x0 + x1) * 0.5;
    cubicPointOut(x0, y0, midX, y0, midX, y1, x1, y1, localT, out);
  };

  const resize = () => {
    sectionRect = null;
    const rect = section.getBoundingClientRect();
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
    buildTracks();
    if (visible && !document.hidden) draw();
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    const parallaxY = (smoothPy - 0.5) * 14;
    const parallaxX = (smoothPx - 0.5) * 10;

    ctx.save();
    ctx.translate(parallaxX, 0);

    // Draw subtle upstream mainlines + curved feature merge branches
    trunkYs[0] = Math.min(186, height * 0.2) + parallaxY * 0.5;
    trunkYs[1] = height * 0.52 + parallaxY * 0.5;
    trunkYs[2] = height * 0.84 + parallaxY * 0.5;

    ctx.lineWidth = 1;
    ctx.strokeStyle = trunkStyle;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const ty = trunkYs[i];
      ctx.moveTo(-20, ty);
      ctx.lineTo(width + 20, ty);
    }
    ctx.stroke();

    ctx.setLineDash(DASH_PATTERN);
    ctx.strokeStyle = branchStyle;
    ctx.beginPath();
    for (const track of tracks) {
      const span = track.xEnd - track.xStart;
      const mergeNorm = (track.xMerge - track.xStart) / span;
      const curveStartNorm = Math.max(0.08, mergeNorm - 0.24);
      const x0 = track.xStart + span * curveStartNorm;
      const x1 = track.xMerge;
      const midX = (x0 + x1) * 0.5;
      const y0 = track.y0 + parallaxY;
      const y1 = track.y1 + parallaxY * 0.5;

      ctx.moveTo(track.xStart, y0);
      ctx.lineTo(x0, y0);
      ctx.bezierCurveTo(midX, y0, midX, y1, x1, y1);
    }
    ctx.stroke();
    ctx.setLineDash(DASH_EMPTY);

    // Batched merge junction nodes
    ctx.fillStyle = junctionStyle;
    ctx.beginPath();
    for (const track of tracks) {
      const mx = track.xMerge;
      const my = track.y1 + parallaxY * 0.5;
      ctx.moveTo(mx + 3.2, my);
      ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
    }
    ctx.fill();

    // Active traveling PR merge packets (zero per-frame array allocations)
    for (const packet of packets) {
      const track = tracks[packet.track];
      if (!track) continue;
      const tailLen = packet.boosted ? 0.085 : 0.055;
      const steps = 8;
      pointOnTrackOut(track, packet.t, parallaxY, headPt);

      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const sampleT = Math.max(0, packet.t - (tailLen * s) / steps);
        pointOnTrackOut(track, sampleT, parallaxY, samplePt);
        if (s === 0) ctx.moveTo(samplePt.x, samplePt.y);
        else ctx.lineTo(samplePt.x, samplePt.y);
      }
      ctx.strokeStyle = packet.isLive
        ? (packet.boosted ? packetStyles.liveBoost : packetStyles.liveSoft)
        : (packet.boosted ? packetStyles.accentBoost : packetStyles.accentSoft);
      ctx.lineWidth = packet.boosted ? 2.1 : 1.5;
      ctx.stroke();

      ctx.fillStyle = packet.isLive
        ? (packet.boosted ? packetStyles.liveHeadBoost : packetStyles.liveHead)
        : (packet.boosted ? packetStyles.accentHeadBoost : packetStyles.accentHead);
      ctx.beginPath();
      ctx.arc(headPt.x, headPt.y, packet.boosted ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Concentric merge confirmation ripples
    for (const ripple of ripples) {
      const rgb = ripple.isLive ? liveRgb : accentRgb;
      const alpha = Math.max(0, 1 - ripple.radius / ripple.maxRadius) * 0.42;
      ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  };

  const loop = (now: number) => {
    if (!visible || document.hidden || reduced.matches) {
      frame = 0;
      return;
    }
    const dt = Math.max(0.001, Math.min((now - lastTime) / 1000, 0.05));
    lastTime = now;

    if (Math.abs(themeTarget - themeT) > 0.002) {
      themeT += (themeTarget - themeT) * (1 - Math.exp(-15 * dt));
      if (Math.abs(themeTarget - themeT) <= 0.004) themeT = themeTarget;
      applyColorsFor(themeT);
    }

    const ease = 1 - Math.exp(-5 * dt);
    smoothPx += (pointerX - smoothPx) * ease;
    smoothPy += (pointerY - smoothPy) * ease;

    // Gentle ambient PR traffic
    spawnTimer += dt;
    if (spawnTimer >= 1.35 && packets.length < 7 && tracks.length) {
      spawnTimer = 0;
      packets.push({
        track: Math.floor(Math.random() * tracks.length),
        t: 0,
        speed: 0.22 + Math.random() * 0.1,
        isLive: Math.random() > 0.55,
        boosted: false,
      });
    }

    const parallaxY = (smoothPy - 0.5) * 14;
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      const track = tracks[p.track];
      if (!track) { packets.splice(i, 1); continue; }
      const span = track.xEnd - track.xStart;
      const mergeNorm = (track.xMerge - track.xStart) / span;
      const prevT = p.t;
      p.t += p.speed * dt;
      if (prevT < mergeNorm && p.t >= mergeNorm) {
        ripples.push({
          x: track.xMerge,
          y: track.y1 + parallaxY * 0.5,
          radius: 3,
          maxRadius: p.boosted ? 46 : 28,
          isLive: p.isLive,
        });
      }
      if (p.t >= 1.08) packets.splice(i, 1);
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].radius += 68 * dt;
      if (ripples[i].radius >= ripples[i].maxRadius) ripples.splice(i, 1);
    }

    draw();
    frame = requestAnimationFrame(loop);
  };

  const sync = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!visible || document.hidden) return;
    if (reduced.matches) {
      packets.length = 0;
      ripples.length = 0;
      draw();
      return;
    }
    if (!packets.length && tracks.length) {
      packets.push(
        { track: 0, t: 0.22, speed: 0.24, isLive: false, boosted: false },
        { track: 2, t: 0.62, speed: 0.22, isLive: true, boosted: false },
      );
    }
    lastTime = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const emitMerge = (sourceClientX?: number, sourceClientY?: number, isLive = true) => {
    if (reduced.matches || !visible || document.hidden || !tracks.length) return;
    const rect = section.getBoundingClientRect();
    let bestTrack = Math.floor(Math.random() * tracks.length);
    if (typeof sourceClientY === 'number') {
      const localY = sourceClientY - rect.top;
      let bestDist = Infinity;
      tracks.forEach((tr, idx) => {
        const d = Math.abs(tr.y0 - localY);
        if (d < bestDist) {
          bestDist = d;
          bestTrack = idx;
        }
      });
      if (typeof sourceClientX === 'number') {
        ripples.push({
          x: sourceClientX - rect.left,
          y: localY,
          radius: 4,
          maxRadius: 34,
          isLive,
        });
      }
    }
    packets.push({
      track: bestTrack,
      t: 0.04,
      speed: 0.56,
      isLive,
      boosted: true,
    });
    if (packets.length > 14) packets.shift();
    if (ripples.length > 10) ripples.shift();
  };

  section.addEventListener('pointermove', (event) => {
    if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
    if (!sectionRect) sectionRect = section.getBoundingClientRect();
    if (!sectionRect.width || !sectionRect.height) return;
    pointerX = Math.max(0, Math.min(1, (event.clientX - sectionRect.left) / sectionRect.width));
    pointerY = Math.max(0, Math.min(1, (event.clientY - sectionRect.top) / sectionRect.height));
  }, { passive: true });

  section.addEventListener('pointerleave', () => {
    sectionRect = null;
    pointerX = 0.5;
    pointerY = 0.5;
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && colorsDirty) readColors();
    sync();
  }, { rootMargin: '80px 0px' }).observe(section);

  new ResizeObserver(resize).observe(section);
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

  window.addEventListener('scroll', () => { sectionRect = null; }, { passive: true });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);

  readColors();
  resize();
  sync();

  return { emitMerge };
}
