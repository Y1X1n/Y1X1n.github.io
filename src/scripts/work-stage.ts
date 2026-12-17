// Precision Inspection Bench for #work (01 / Selected Work):
// 1. 120fps Blueprint Optical Loupe (1.85x) + Drafting Crosshair + Live X/Y Telemetry
// 2. Interactive 3-Step Signal Pipeline (hover sweep, individual stage lock, touch scroll reveal)
// Zero layout reads inside pointermove; seamless handoff with the Blueprint Cobalt Circle Cursor.

export function initWorkStage() {
  const section = document.querySelector<HTMLElement>('#work');
  if (!section) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;

  const LOUPE_ZOOM = 1.85;
  const LOUPE_HALF = 63; // half of 126px loupe diameter

  // ── 1. Optical Inspection Loupe & Blueprint Crosshair on each .project-media ──
  const mediaPlates = Array.from(section.querySelectorAll<HTMLElement>('[data-project-media]'));
  const activeCleanups: Array<() => void> = [];

  mediaPlates.forEach((media) => {
    const img = media.querySelector<HTMLImageElement>('img');
    const loupe = media.querySelector<HTMLElement>('[data-loupe]');
    const lens = media.querySelector<HTMLElement>('[data-loupe-lens]');
    const coordsEl = media.querySelector<HTMLElement>('[data-media-coords]');
    if (!img || !loupe || !lens) return;

    let mediaRect: DOMRect | null = null;
    let imgRect: DOMRect | null = null;
    let hovering = false;
    let loupeVisible = false;
    let rafId = 0;
    let lastTick = 0;
    let boundSrc = '';
    let lastCoordText = '';

    // Smoothed pointer position in media-local CSS pixels
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    const invalidateRects = () => {
      mediaRect = null;
      imgRect = null;
    };

    const syncLoupeImage = () => {
      const src = img.currentSrc || img.src;
      if (src && src !== boundSrc) {
        boundSrc = src;
        lens.style.backgroundImage = `url("${src}")`;
      }
    };

    const setLoupeVisible = (next: boolean) => {
      if (loupeVisible === next) return;
      loupeVisible = next;
      if (next) {
        media.dataset.loupeOn = 'true';
        root.dataset.loupeActive = 'true';
      } else {
        delete media.dataset.loupeOn;
        if (!section.querySelector('[data-loupe-on="true"]')) {
          delete root.dataset.loupeActive;
        }
      }
    };

    const stopInspection = () => {
      hovering = false;
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastTick = 0;
      invalidateRects();
      delete media.dataset.inspecting;
      setLoupeVisible(false);
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!hovering || reduced.matches || !fine.matches) {
        stopInspection();
        return;
      }
      if (!mediaRect || !imgRect) {
        mediaRect = media.getBoundingClientRect();
        imgRect = img.getBoundingClientRect();
      }
      if (!mediaRect.width || !imgRect.width) return;

      const dt = lastTick ? Math.max(0.001, Math.min((now - lastTick) / 1000, 0.05)) : 0.016;
      lastTick = now;
      const alpha = 1 - Math.exp(-26 * dt);
      curX += (targetX - curX) * alpha;
      curY += (targetY - curY) * alpha;

      media.style.setProperty('--mx-x', `${curX.toFixed(1)}px`);
      media.style.setProperty('--mx-y', `${curY.toFixed(1)}px`);

      // Compute position relative to the actual screenshot bounds
      const relImgX = curX - (imgRect.left - mediaRect.left);
      const relImgY = curY - (imgRect.top - mediaRect.top);
      const inImg =
        relImgX >= -4 &&
        relImgX <= imgRect.width + 4 &&
        relImgY >= -4 &&
        relImgY <= imgRect.height + 4;

      setLoupeVisible(inImg);

      if (inImg) {
        const clampedX = Math.max(0, Math.min(imgRect.width, relImgX));
        const clampedY = Math.max(0, Math.min(imgRect.height, relImgY));
        media.style.setProperty('--loupe-x', `${curX.toFixed(1)}px`);
        media.style.setProperty('--loupe-y', `${curY.toFixed(1)}px`);

        const bw = imgRect.width * LOUPE_ZOOM;
        const bh = imgRect.height * LOUPE_ZOOM;
        const bgX = LOUPE_HALF - clampedX * LOUPE_ZOOM;
        const bgY = LOUPE_HALF - clampedY * LOUPE_ZOOM;
        lens.style.backgroundSize = `${bw.toFixed(1)}px ${bh.toFixed(1)}px`;
        lens.style.backgroundPosition = `${bgX.toFixed(1)}px ${bgY.toFixed(1)}px`;
      }

      if (coordsEl) {
        const nx = Math.max(0, Math.min(999, Math.round((curX / mediaRect.width) * 999)));
        const ny = Math.max(0, Math.min(999, Math.round((curY / mediaRect.height) * 999)));
        const nextText = `X ${String(nx).padStart(3, '0')} · Y ${String(ny).padStart(3, '0')}`;
        if (nextText !== lastCoordText) {
          coordsEl.textContent = nextText;
          lastCoordText = nextText;
        }
      }

      if (Math.abs(targetX - curX) > 0.25 || Math.abs(targetY - curY) > 0.25) {
        rafId = requestAnimationFrame(tick);
      } else {
        lastTick = 0;
      }
    };

    const scheduleTick = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    media.addEventListener('pointerenter', (event) => {
      if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
      syncLoupeImage();
      mediaRect = media.getBoundingClientRect();
      imgRect = img.getBoundingClientRect();
      targetX = event.clientX - mediaRect.left;
      targetY = event.clientY - mediaRect.top;
      curX = targetX;
      curY = targetY;
      hovering = true;
      media.dataset.inspecting = 'true';
      scheduleTick();
    });

    media.addEventListener('pointermove', (event) => {
      if (!hovering || !fine.matches || reduced.matches || event.pointerType === 'touch') return;
      if (!mediaRect) mediaRect = media.getBoundingClientRect();
      targetX = event.clientX - mediaRect.left;
      targetY = event.clientY - mediaRect.top;
      scheduleTick();
    }, { passive: true });

    media.addEventListener('pointerleave', stopInspection);
    // Cleanly release optical loupe before opening the Case Study FLIP drawer
    media.addEventListener('click', stopInspection);
    activeCleanups.push(stopInspection);

    window.addEventListener('scroll', invalidateRects, { passive: true });
    window.addEventListener('resize', invalidateRects, { passive: true });
  });

  const clearAllLoupes = () => activeCleanups.forEach((fn) => fn());
  window.addEventListener('blur', clearAllLoupes);
  reduced.addEventListener('change', () => { if (reduced.matches) clearAllLoupes(); });
  fine.addEventListener('change', () => { if (!fine.matches) clearAllLoupes(); });

  // ── 2. Interactive 3-Step Signal Pipeline on each .project-card ──
  const cards = Array.from(section.querySelectorAll<HTMLElement>('.project-card'));

  cards.forEach((card) => {
    const flow = card.querySelector<HTMLElement>('[data-project-flow]');
    if (!flow) return;
    const steps = Array.from(flow.querySelectorAll<HTMLElement>('[data-flow-step]'));
    if (!steps.length) return;

    let sweepTimer = 0;
    let activeStep = -1;
    let pinnedStep = -1;
    let cardHovered = false;

    const renderSteps = (upto: number) => {
      steps.forEach((step, idx) => {
        if (idx <= upto) step.dataset.stepLit = 'true';
        else delete step.dataset.stepLit;
      });
    };

    const stopSweep = () => {
      if (sweepTimer) {
        window.clearInterval(sweepTimer);
        sweepTimer = 0;
      }
    };

    const startSweep = () => {
      if (reduced.matches) return;
      stopSweep();
      activeStep = 0;
      renderSteps(activeStep);
      sweepTimer = window.setInterval(() => {
        if (document.hidden || pinnedStep >= 0) return;
        activeStep = (activeStep + 1) % steps.length;
        renderSteps(activeStep);
      }, 920);
    };

    card.addEventListener('pointerenter', (event) => {
      if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
      cardHovered = true;
      if (pinnedStep < 0) startSweep();
    });

    card.addEventListener('pointerleave', () => {
      cardHovered = false;
      pinnedStep = -1;
      stopSweep();
      renderSteps(-1);
    });

    steps.forEach((step, idx) => {
      step.addEventListener('pointerenter', (event) => {
        if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
        pinnedStep = idx;
        stopSweep();
        renderSteps(idx);
      });
    });

    flow.addEventListener('pointerleave', () => {
      pinnedStep = -1;
      if (cardHovered && fine.matches && !reduced.matches) {
        startSweep();
      }
    });

    // Mobile / Touch ambient one-shot pipeline cascade when card enters focus
    if (!fine.matches && !reduced.matches) {
      let played = false;
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || played) return;
          played = true;
          io.disconnect();
          let stepIdx = 0;
          renderSteps(0);
          const id = window.setInterval(() => {
            stepIdx++;
            if (stepIdx >= steps.length) {
              window.clearInterval(id);
              return;
            }
            renderSteps(stepIdx);
          }, 520);
        });
      }, { threshold: 0.45 });
      io.observe(card);
    }
  });
}
