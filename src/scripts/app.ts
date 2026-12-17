import { initCraftStage } from './craft-stage';
import { initIntroCurtain } from './intro-curtain';
import { initWorkStage } from './work-stage';
import { initContactField, type ContactFieldHandle } from './contact-field';
import { initOssGraph, type OssGraphHandle } from './oss-graph';

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
let disclosureAnimating = 0;
let syncScrollLayout = () => {};
let promoteCursorLayer = () => {};
let contactField: ContactFieldHandle = { emitPulse: () => {} };
let ossGraph: OssGraphHandle = { emitMerge: () => {} };

function decodePrRowNumber(row: HTMLElement, reduced: MediaQueryList) {
  const numEl = row.querySelector<HTMLElement>('[data-pr-num]');
  const targetCode = row.dataset.prCode || numEl?.textContent || '';
  if (!numEl || !targetCode || reduced.matches) return;
  const prev = Number(row.dataset.decodeTimer || 0);
  if (prev) window.clearInterval(prev);
  let step = 0;
  const maxSteps = 4;
  const id = window.setInterval(() => {
    step++;
    if (step >= maxSteps) {
      window.clearInterval(id);
      delete row.dataset.decodeTimer;
      numEl.textContent = targetCode;
      return;
    }
    numEl.textContent = targetCode.replace(/\d/g, (d, idx) =>
      idx < step ? d : String(Math.floor(Math.random() * 10)),
    );
  }, 36);
  row.dataset.decodeTimer = String(id);
}

function initScrollController() {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-link'));
  const mobileDock = document.querySelector<HTMLElement>('[data-mobile-dock]');
  const mobileLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.mobile-dock__link'));
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const nav = document.querySelector<HTMLElement>('.site-nav');
  const scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-scene]'));

  // Ruling-pen ink stroke along the header, rebuilt on resize, nib tilt driven by scroll velocity
  const readProgress = document.querySelector<HTMLElement>('.read-progress');
  const inkSvg = document.querySelector<SVGElement>('.read-ink');
  const inkStroke = document.querySelector<SVGPathElement>('.read-ink__stroke');
  let inkWidth = 0;
  let prevScroll = 0;
  let lastTilt = '';

  const buildInkStroke = (width: number) => {
    if (!inkSvg || !inkStroke || width < 40 || width === inkWidth) return;
    inkWidth = width;
    const mid = 6;
    const top: string[] = [];
    const bottom: string[] = [];
    for (let x = 0; x <= width; x += 4) {
      const u = x / width;
      const drift = Math.sin(x * 0.011 + 1.1) * 0.7 + Math.sin(x * 0.027 + 0.3) * 0.35;
      const pressure = 0.5 * Math.sin(u * Math.PI * 2.3 + 0.6) + 0.3 * Math.sin(x * 0.019 + 2.2);
      const pool = 1.5 * Math.exp(-x / 16);
      const lift = 0.42 + 0.58 * Math.min(1, (width - x) / 90);
      const half = Math.max(0.55, (0.95 + pressure * 0.55 + pool) * lift);
      const y = mid + drift;
      top.push(`${x},${(y - half).toFixed(2)}`);
      bottom.push(`${x},${(y + half).toFixed(2)}`);
    }
    inkSvg.setAttribute('viewBox', `0 0 ${width} 12`);
    inkStroke.setAttribute('d', `M${top.join('L')}L${bottom.reverse().join('L')}Z`);
  };

  // Scroll-drawn Git commit trunks with damped visual interpolation
  const gitLedgers = Array.from(document.querySelectorAll<HTMLElement>('[data-git-ledger]')).map((ledger) => ({
    ledger,
    rows: Array.from(ledger.querySelectorAll<HTMLElement>('[data-git-row]')),
    target: 0,
    current: 0,
    top: 0,
    left: 0,
    initialized: false,
    lastProgress: '',
  }));

  interface SceneState {
    targetScene: number;
    curScene: number;
    targetHero: number;
    curHero: number;
    targetContact: number;
    curContact: number;
    initialized: boolean;
    lastScene: string;
    lastHero: string;
    lastContact: string;
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const visibleScenes = new Set<HTMLElement>();
  const sceneStates = new WeakMap<HTMLElement, SceneState>();

  let frame = 0;
  let lastTick = 0;
  let dirtyRead = true;
  let headerInitialized = false;
  let snapFrame = 0;
  let mobileSnapFrame = 0;
  let hoveredIndex = -1;
  let lastActive = -1;
  let lastTarget = -1;
  let navWasVisible = false;
  let mobileWasVisible = false;
  let targetScrollProgress = 0;
  let curScrollProgress = 0;
  let targetHeaderProgress = 0;
  let curHeaderProgress = 0;
  let lastScrolled = '';
  let lastAtTop = '';
  let lastDockVisible: boolean | null = null;
  let ossVisible = true;
  let lastProgress = '';
  let lastHeaderProgress = '';
  let lastNavX = '';
  let lastNavWidth = '';
  let lastMobX = '';
  let lastMobWidth = '';

  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  const smoothstep = (t: number) => t * t * (3 - 2 * t);

  const setNavPill = (targetIndex: number, forceSnap = false) => {
    if (!nav) return;
    nav.dataset.hovering = String(hoveredIndex >= 0);
    const hasTarget = targetIndex >= 0 && Boolean(links[targetIndex]);
    if (!hasTarget) {
      if (navWasVisible) {
        nav.dataset.active = 'false';
        navWasVisible = false;
      }
      lastTarget = -1;
      return;
    }

    const targetLink = links[targetIndex];
    const navX = `${targetLink.offsetLeft}px`;
    const navWidth = `${targetLink.offsetWidth}px`;
    const needsSnap = forceSnap || !navWasVisible;

    if (needsSnap) {
      cancelAnimationFrame(snapFrame);
      nav.dataset.navSnap = 'true';
    }
    if (navX !== lastNavX) {
      nav.style.setProperty('--nav-x', navX);
      lastNavX = navX;
    }
    if (navWidth !== lastNavWidth) {
      nav.style.setProperty('--nav-width', navWidth);
      lastNavWidth = navWidth;
    }
    if (!navWasVisible) {
      nav.dataset.active = 'true';
      navWasVisible = true;
    }
    if (needsSnap) {
      snapFrame = requestAnimationFrame(() => {
        delete nav.dataset.navSnap;
        snapFrame = 0;
      });
    }
    lastTarget = targetIndex;
  };

  const getSceneState = (element: HTMLElement): SceneState => {
    let state = sceneStates.get(element);
    if (!state) {
      state = {
        targetScene: 0.5,
        curScene: 0.5,
        targetHero: 0,
        curHero: 0,
        targetContact: 0,
        curContact: 0,
        initialized: false,
        lastScene: '',
        lastHero: '',
        lastContact: '',
      };
      sceneStates.set(element, state);
    }
    return state;
  };

  const tick = (now: number) => {
    frame = 0;
    const dt = lastTick ? Math.max(0.001, Math.min((now - lastTick) / 1000, 0.05)) : 0.016;
    lastTick = now;
    const instant = reduced.matches;
    const ease = instant ? 1 : 1 - Math.exp(-13 * dt);

    // ── READ PHASE: only executes when scroll/resize/observer marked layout dirty ──
    if (dirtyRead) {
      dirtyRead = false;
      const scrollY = window.scrollY;
      const height = window.innerHeight;
      const max = document.documentElement.scrollHeight - height;
      targetScrollProgress = max > 0 ? clamp(scrollY / max) : 0;
      targetHeaderProgress = clamp(scrollY / 140);

      if (readProgress) {
        buildInkStroke(Math.round(readProgress.getBoundingClientRect().width));
      }

      let active = -1;
      for (let index = 0; index < sections.length; index++) {
        const section = sections[index];
        if (section && section.getBoundingClientRect().top <= height * 0.4) active = index;
      }
      if (targetScrollProgress > 0.99 && sections.length > 0) active = sections.length - 1;

      const targetIndex = hoveredIndex >= 0 ? hoveredIndex : active;
      const targetLink = targetIndex >= 0 ? links[targetIndex] : undefined;
      const measuredNavX = targetLink ? `${targetLink.offsetLeft}px` : '';
      const measuredNavWidth = targetLink ? `${targetLink.offsetWidth}px` : '';
      const mobileActiveLink = active >= 0 ? mobileLinks[active] : undefined;
      const mobileDockShown = Boolean(mobileActiveLink && mobileActiveLink.offsetWidth > 0);
      const measuredMobX = mobileDockShown && mobileActiveLink ? `${mobileActiveLink.offsetLeft}px` : '';
      const measuredMobWidth = mobileDockShown && mobileActiveLink ? `${mobileActiveLink.offsetWidth}px` : '';

      if (!instant && !document.hidden) {
        visibleScenes.forEach((element) => {
          const rect = element.getBoundingClientRect();
          const st = getSceneState(element);
          st.targetScene = clamp((height - rect.top) / (height + rect.height));
          if (element.dataset.scrollScene === 'hero') {
            st.targetHero = clamp(-rect.top / Math.max(1, rect.height));
          }
          if (element.dataset.scrollScene === 'contact') {
            st.targetContact = clamp((height - rect.top) / Math.max(1, Math.min(height, rect.height)));
          }
          if (!st.initialized) {
            st.curScene = st.targetScene;
            st.curHero = st.targetHero;
            st.curContact = st.targetContact;
            st.initialized = true;
          }
        });
      }

      if (!document.hidden && ossVisible) {
        gitLedgers.forEach((entry) => {
          const rect = entry.ledger.getBoundingClientRect();
          entry.left = rect.left;
          entry.top = rect.top;
          entry.target = instant
            ? 1
            : clamp((height * 0.82 - rect.top) / Math.max(220, rect.height * 0.78));
          if (!entry.initialized) {
            entry.current = entry.target;
            entry.initialized = true;
          }
        });
      }

      // Discrete state writes (after all reads finished!)
      if (header) {
        const scrolled = String(scrollY > 12);
        if (scrolled !== lastScrolled) {
          header.dataset.scrolled = scrolled;
          lastScrolled = scrolled;
        }
        const atTop = String(scrollY <= 1);
        if (atTop !== lastAtTop) {
          header.dataset.atTop = atTop;
          lastAtTop = atTop;
        }
      }

      if (active !== lastActive) {
        links.forEach((link, index) => {
          if (index === active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
        mobileLinks.forEach((link, index) => {
          if (index === active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
        lastActive = active;
      }

      if (mobileDock) {
        const dockVisible = scrollY > 120 || active >= 0;
        if (dockVisible !== lastDockVisible) {
          mobileDock.dataset.visible = String(dockVisible);
          mobileDock.inert = !dockVisible;
          lastDockVisible = dockVisible;
        }
        if (!mobileDockShown) {
          if (mobileWasVisible) {
            mobileDock.dataset.active = 'false';
            mobileWasVisible = false;
          }
        } else {
          const needsSnap = !mobileWasVisible;
          if (needsSnap) {
            cancelAnimationFrame(mobileSnapFrame);
            mobileDock.dataset.dockSnap = 'true';
          }
          if (measuredMobX !== lastMobX) {
            mobileDock.style.setProperty('--mob-x', measuredMobX);
            lastMobX = measuredMobX;
          }
          if (measuredMobWidth !== lastMobWidth) {
            mobileDock.style.setProperty('--mob-w', measuredMobWidth);
            lastMobWidth = measuredMobWidth;
          }
          if (!mobileWasVisible) {
            mobileDock.dataset.active = 'true';
            mobileWasVisible = true;
          }
          if (needsSnap) {
            mobileSnapFrame = requestAnimationFrame(() => {
              delete mobileDock.dataset.dockSnap;
              mobileSnapFrame = 0;
            });
          }
        }
      }

      if (nav) {
        nav.dataset.hovering = String(hoveredIndex >= 0);
        if (targetIndex < 0) {
          if (navWasVisible) {
            nav.dataset.active = 'false';
            navWasVisible = false;
          }
          lastTarget = -1;
        } else {
          const needsSnap = !navWasVisible;
          if (needsSnap) {
            cancelAnimationFrame(snapFrame);
            nav.dataset.navSnap = 'true';
          }
          if (measuredNavX !== lastNavX) {
            nav.style.setProperty('--nav-x', measuredNavX);
            lastNavX = measuredNavX;
          }
          if (measuredNavWidth !== lastNavWidth) {
            nav.style.setProperty('--nav-width', measuredNavWidth);
            lastNavWidth = measuredNavWidth;
          }
          if (!navWasVisible) {
            nav.dataset.active = 'true';
            navWasVisible = true;
          }
          if (needsSnap) {
            snapFrame = requestAnimationFrame(() => {
              delete nav.dataset.navSnap;
              snapFrame = 0;
            });
          }
          lastTarget = targetIndex;
        }
      }
    }

    // ── SMOOTH INTERPOLATION & WRITE PHASE (ZERO DOM READS) ──
    let stillMoving = false;
    const damp = (cur: number, target: number) => {
      const diff = target - cur;
      if (instant || Math.abs(diff) < 0.0006) return target;
      stillMoving = true;
      return cur + diff * ease;
    };

    if (!headerInitialized) {
      curScrollProgress = targetScrollProgress;
      curHeaderProgress = targetHeaderProgress;
      headerInitialized = true;
    } else {
      curScrollProgress = damp(curScrollProgress, targetScrollProgress);
      curHeaderProgress = damp(curHeaderProgress, targetHeaderProgress);
    }

    if (header) {
      const progress = curScrollProgress.toFixed(4);
      if (progress !== lastProgress) {
        header.style.setProperty('--scroll-progress', progress);
        lastProgress = progress;
      }
      const headerProgress = smoothstep(curHeaderProgress).toFixed(3);
      if (headerProgress !== lastHeaderProgress) {
        header.style.setProperty('--header-progress', headerProgress);
        lastHeaderProgress = headerProgress;
      }
    }

    if (header) {
      const velocity = dt > 0 ? (curScrollProgress - prevScroll) / dt : 0;
      prevScroll = curScrollProgress;
      const tilt = Math.max(-1, Math.min(1, velocity * 4)).toFixed(3);
      if (tilt !== lastTilt) {
        lastTilt = tilt;
        header.style.setProperty('--scroll-tilt', tilt);
      }
    }

    if (!instant && !document.hidden) {
      visibleScenes.forEach((element) => {
        const st = getSceneState(element);
        st.curScene = damp(st.curScene, st.targetScene);
        const sceneStr = st.curScene.toFixed(4);
        if (sceneStr !== st.lastScene) {
          element.style.setProperty('--scene-progress', sceneStr);
          st.lastScene = sceneStr;
        }
        if (element.dataset.scrollScene === 'hero') {
          st.curHero = damp(st.curHero, st.targetHero);
          const heroStr = st.curHero.toFixed(4);
          if (heroStr !== st.lastHero) {
            element.style.setProperty('--hero-exit', heroStr);
            st.lastHero = heroStr;
          }
        }
        if (element.dataset.scrollScene === 'contact') {
          st.curContact = damp(st.curContact, st.targetContact);
          const contactStr = st.curContact.toFixed(4);
          if (contactStr !== st.lastContact) {
            element.style.setProperty('--contact-progress', contactStr);
            st.lastContact = contactStr;
          }
        }
      });
    }

    if (!document.hidden) {
      gitLedgers.forEach((entry) => {
        entry.current = damp(entry.current, entry.target);
        const p = entry.current;
        const str = p.toFixed(3);
        if (str !== entry.lastProgress) {
          entry.ledger.style.setProperty('--ledger-progress', str);
          entry.lastProgress = str;
          if (!fine.matches) {
            entry.ledger.dataset.ledgerHover = String(p >= 0.14);
          }
          const count = entry.rows.length;
          entry.rows.forEach((row, idx) => {
            const threshold = (idx + 0.18) / Math.max(1, count);
            const nextLit = p >= threshold;
            const wasLit = row.dataset.lit === 'true';
            row.dataset.lit = String(nextLit);
            if (!fine.matches && !instant && nextLit && !wasLit) {
              ossGraph.emitMerge(entry.left + 18, entry.top + 160 + idx * 100, true);
              decodePrRowNumber(row, reduced);
            }
          });
        }
      });
    }

    if (stillMoving && !document.hidden) {
      frame = requestAnimationFrame(tick);
    } else {
      lastTick = 0;
    }
  };

  const schedule = () => {
    dirtyRead = true;
    if (!frame) {
      lastTick = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };
  syncScrollLayout = schedule;

  if (nav) {
    links.forEach((link, index) => {
      link.addEventListener('pointerenter', (event) => {
        if (!fine.matches || event.pointerType === 'touch') return;
        hoveredIndex = index;
        setNavPill(index);
      });
    });
    nav.addEventListener('pointerleave', () => {
      if (hoveredIndex < 0) return;
      hoveredIndex = -1;
      setNavPill(lastActive);
    });
  }

  const ossSection = document.getElementById('oss');
  if (ossSection) {
    new IntersectionObserver(([entry]) => {
      ossVisible = entry.isIntersecting;
      if (ossVisible) schedule();
    }, { rootMargin: '120px 0px' }).observe(ossSection);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const element = entry.target as HTMLElement;
      if (entry.isIntersecting) visibleScenes.add(element);
      else visibleScenes.delete(element);
    });
    schedule();
  }, { rootMargin: '80px 0px' });
  scenes.forEach((element) => observer.observe(element));

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', () => {
    if (lastTarget >= 0) setNavPill(lastTarget, true);
    schedule();
  });
  new ResizeObserver(() => {
    if (disclosureAnimating > 0) return;
    schedule();
  }).observe(document.body);
  document.fonts.ready.then(() => {
    if (lastTarget >= 0) setNavPill(lastTarget, true);
    schedule();
  });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!document.hidden) schedule();
  });
  reduced.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTick = 0;
    if (reduced.matches) {
      scenes.forEach((element) => {
        element.style.removeProperty('--scene-progress');
        element.style.removeProperty('--hero-exit');
        element.style.removeProperty('--contact-progress');
        sceneStates.delete(element);
      });
    }
    schedule();
  });
  tick(performance.now());
}

function initThemeToggle() {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');
  const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let fadeTimer = 0;
  let persistTimer = 0;

  const persistTheme = (theme: 'light' | 'dark') => {
    window.clearTimeout(persistTimer);
    persistTimer = window.setTimeout(() => {
      try { localStorage.setItem('theme', theme); } catch {}
    }, 200);
  };

  const apply = (theme: 'light' | 'dark', persist = true) => {
    document.documentElement.dataset.theme = theme;
    if (themeColorMeta) themeColorMeta.setAttribute('content', theme === 'dark' ? '#101319' : '#F6F5F0');
    if (persist) persistTheme(theme);
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      if (button.classList.contains('icon-btn')) {
        const action = theme === 'dark' ? '切换到浅色模式' : '切换到深色模式';
        button.setAttribute('aria-label', action);
        button.setAttribute('title', action);
      }
    });
  };
  apply(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light', false);

  // Synchronized 260ms color/surface crossfade (zero ViewTransition full-screen snapshots,
  // zero clip-path masks, zero box-shadow animations — stays 60-120fps on PC, mobile & rapid clicks).
  const switchTheme = () => {
    const next: 'light' | 'dark' = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!reduced.matches) {
      window.clearTimeout(fadeTimer);
      document.documentElement.dataset.themeFading = 'true';
      fadeTimer = window.setTimeout(() => {
        delete document.documentElement.dataset.themeFading;
        fadeTimer = 0;
      }, 300);
    }
    apply(next, true);
  };

  buttons.forEach((button) => button.addEventListener('click', switchTheme));
}

function initCopyButtons() {
  const toast = document.querySelector<HTMLElement>('[data-toast]');
  let toastTimer: number | undefined;
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
    const value = button.dataset.copy!;
    const label = button.querySelector<HTMLElement>('[data-copy-label]');
    const original = label?.textContent || '';
    let timer: number | undefined;
    let busy = false;
    button.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      let message: string;
      window.clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(value);
        message = `邮箱已复制：${value}`;
        delete button.dataset.copied;
        void button.offsetWidth;
        button.dataset.copied = 'true';
        if (label) label.textContent = '已复制';
        const r = button.getBoundingClientRect();
        contactField.emitPulse(r.left + r.width / 2, r.top + r.height / 2, 1.15);
        timer = window.setTimeout(() => {
          if (label) label.textContent = original;
          delete button.dataset.copied;
        }, 2200);
      } catch {
        delete button.dataset.copied;
        if (label) label.textContent = original;
        message = `无法访问剪贴板，请手动复制：${value}`;
      } finally {
        busy = false;
      }
      if (toast) {
        toast.textContent = message;
        toast.classList.add('is-visible');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 4000);
      }
    });
  });
}

function closeOnBackdrop(dialog: HTMLDialogElement, onBackdropClose?: () => void) {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      if (onBackdropClose) onBackdropClose();
      else dialog.close();
    }
  });
}

function initCaseDrawer() {
  const drawer = document.querySelector<HTMLDialogElement>('#case-drawer');
  if (!drawer) return;
  const title = drawer.querySelector<HTMLElement>('[data-drawer-title]')!;
  const body = drawer.querySelector<HTMLElement>('[data-drawer-body]')!;
  const repo = drawer.querySelector<HTMLAnchorElement>('[data-drawer-repo]')!;
  const command = document.querySelector<HTMLDialogElement>('#cmd-palette');
  const main = document.querySelector<HTMLElement>('main');
  const footer = document.querySelector<HTMLElement>('.site-footer');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let previousHash = '';
  let activeSlug = '';
  let returnFocus: HTMLElement | null = null;
  let bodyAnimations: Animation[] = [];
  let activeGhost: HTMLImageElement | null = null;
  let ghostAnim: Animation | null = null;
  let hiddenFlipImgs: HTMLImageElement[] = [];

  const clearBodyAnimations = () => {
    bodyAnimations.forEach((anim) => anim.cancel());
    bodyAnimations = [];
  };

  const clearGhost = () => {
    ghostAnim?.cancel();
    ghostAnim = null;
    hiddenFlipImgs.forEach((img) => img.style.removeProperty('opacity'));
    hiddenFlipImgs = [];
    if (activeGhost) {
      try { (activeGhost as HTMLElement & { hidePopover?: () => void }).hidePopover?.(); } catch {}
      activeGhost.remove();
      activeGhost = null;
    }
  };

  const findSourceImg = (slug: string): HTMLImageElement | null => {
    const img = document.querySelector<HTMLImageElement>(`.project-card[data-case-slug="${slug}"] .project-media img`);
    if (!img) return null;
    const rect = img.getBoundingClientRect();
    if (rect.width > 40 && rect.height > 40 && rect.bottom > 0 && rect.top < window.innerHeight) {
      return img;
    }
    return null;
  };

  const spawnTopLayerGhost = (src: string, fromRect: DOMRect): HTMLImageElement | null => {
    const ghost = document.createElement('img');
    if (typeof (ghost as HTMLElement & { showPopover?: () => void }).showPopover !== 'function') return null;
    ghost.src = src;
    ghost.className = 'flip-ghost';
    ghost.setAttribute('popover', 'manual');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.left = `${fromRect.left}px`;
    ghost.style.top = `${fromRect.top}px`;
    ghost.style.width = `${fromRect.width}px`;
    ghost.style.height = `${fromRect.height}px`;
    document.body.appendChild(ghost);
    try {
      (ghost as HTMLElement & { showPopover: () => void }).showPopover();
    } catch {
      ghost.remove();
      return null;
    }
    return ghost;
  };

  const openCase = (slug: string) => {
    const template = document.getElementById(`case-tpl-${slug}`) as HTMLTemplateElement | null;
    if (!template) return;
    clearGhost();
    const wasOpen = drawer.open;
    const srcImg = !wasOpen && !reduced.matches ? findSourceImg(slug) : null;
    const srcRect = srcImg ? srcImg.getBoundingClientRect() : null;

    if (!wasOpen) {
      previousHash = location.hash.startsWith('#case/') ? '' : location.hash;
      returnFocus = command?.open ? document.querySelector<HTMLElement>('[data-open-cmd]') : document.activeElement as HTMLElement;
      const viewportMid = window.scrollY + window.innerHeight * 0.5;
      if (main) main.style.setProperty('--drawer-origin-y', `${Math.max(0, viewportMid - main.offsetTop)}px`);
      if (footer) footer.style.setProperty('--drawer-origin-y', `${Math.max(0, viewportMid - footer.offsetTop)}px`);
    }
    command?.close();
    activeSlug = slug;
    title.textContent = template.dataset.title || slug;
    repo.href = template.dataset.repo!;
    body.replaceChildren(template.content.cloneNode(true));
    if (!wasOpen) {
      drawer.showModal();
      promoteCursorLayer();
    }
    drawer.scrollTop = 0;
    clearBodyAnimations();

    // True FLIP shared-element flight from showcase frame into drawer hero image
    const dstImg = body.querySelector<HTMLImageElement>('.drawer-visual img');
    let flipped = false;
    if (srcImg && srcRect && dstImg && !reduced.matches) {
      const drawerRect = drawer.getBoundingClientRect();
      const rawDst = dstImg.getBoundingClientRect();
      if (rawDst.width > 40 && rawDst.height > 40) {
        const relX = rawDst.left - drawerRect.left;
        const relY = rawDst.top - drawerRect.top;
        const isDesktop = window.innerWidth > 767;
        const finalLeft = isDesktop ? (window.innerWidth - drawer.offsetWidth) + relX : relX;
        const finalTop = isDesktop ? relY : (window.innerHeight - drawer.offsetHeight) + relY;
        const ghost = spawnTopLayerGhost(srcImg.currentSrc || srcImg.src, srcRect);
        if (ghost) {
          flipped = true;
          activeGhost = ghost;
          dstImg.style.opacity = '0';
          hiddenFlipImgs = [dstImg];
          const dx = finalLeft - srcRect.left;
          const dy = finalTop - srcRect.top;
          const sx = rawDst.width / srcRect.width;
          const sy = rawDst.height / srcRect.height;
          ghostAnim = ghost.animate([
            { transform: 'translate3d(0, 0, 0) scale(1, 1)', borderRadius: '4px' },
            { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`, borderRadius: '8px' },
          ], { duration: 430, easing: EASE_OUT });
          ghostAnim.onfinish = () => clearGhost();
        }
      }
    }

    if (!reduced.matches) {
      const blocks = Array.from(body.children).slice(0, 8);
      const baseDelay = wasOpen ? 0 : (flipped ? 110 : 60);
      bodyAnimations = blocks
        .filter((block) => !(flipped && block.classList.contains('drawer-visual')))
        .map((block, index) => block.animate(
          [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 300, delay: baseDelay + index * 38, easing: EASE_OUT, fill: 'backwards' },
        ));
    }
    history.replaceState(null, '', `#case/${slug}`);
  };

  const closeCaseWithFlip = () => {
    if (!drawer.open) return;
    clearGhost();
    const dstImg = body.querySelector<HTMLImageElement>('.drawer-visual img');
    const targetImg = !reduced.matches && activeSlug ? findSourceImg(activeSlug) : null;
    if (dstImg && targetImg) {
      const fromRect = dstImg.getBoundingClientRect();
      const toRect = targetImg.getBoundingClientRect();
      if (fromRect.width > 40 && fromRect.bottom > 0 && fromRect.top < window.innerHeight && toRect.width > 40) {
        const ghost = spawnTopLayerGhost(dstImg.currentSrc || dstImg.src, fromRect);
        if (ghost) {
          activeGhost = ghost;
          dstImg.style.opacity = '0';
          targetImg.style.opacity = '0';
          hiddenFlipImgs = [dstImg, targetImg];
          drawer.close();
          const dx = toRect.left - fromRect.left;
          const dy = toRect.top - fromRect.top;
          const sx = toRect.width / fromRect.width;
          const sy = toRect.height / fromRect.height;
          ghostAnim = ghost.animate([
            { transform: 'translate3d(0, 0, 0) scale(1, 1)', borderRadius: '8px' },
            { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`, borderRadius: '4px' },
          ], { duration: 360, easing: EASE_OUT });
          ghostAnim.onfinish = () => clearGhost();
          return;
        }
      }
    }
    drawer.close();
  };

  document.querySelectorAll<HTMLElement>('[data-open-case]').forEach((trigger) => {
    trigger.addEventListener('click', () => openCase(trigger.dataset.openCase!));
  });
  drawer.querySelector('[data-close-drawer]')?.addEventListener('click', closeCaseWithFlip);
  closeOnBackdrop(drawer, closeCaseWithFlip);
  drawer.addEventListener('cancel', (event) => {
    if (reduced.matches) return;
    event.preventDefault();
    closeCaseWithFlip();
  });
  drawer.addEventListener('close', () => {
    clearBodyAnimations();
    drawer.style.removeProperty('transform');
    drawer.style.removeProperty('transition');
    if (location.hash.startsWith('#case/')) history.replaceState(null, '', location.pathname + location.search + previousHash);
    if (!document.querySelector('dialog[open]') && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  });

  // Mobile bottom sheet swipe-down-to-dismiss gesture
  let sheetStartY = 0;
  let sheetStartX = 0;
  let sheetStartTime = 0;
  let sheetDy = 0;
  let sheetDragging = false;
  drawer.addEventListener('touchstart', (event) => {
    if (window.innerWidth > 767 || event.touches.length !== 1) return;
    const target = event.target as HTMLElement | null;
    const onHandle = Boolean(target?.closest('.drawer-grabber, .drawer-head'));
    if (!onHandle && drawer.scrollTop > 2) return;
    sheetStartY = event.touches[0].clientY;
    sheetStartX = event.touches[0].clientX;
    sheetStartTime = performance.now();
    sheetDy = 0;
    sheetDragging = false;
  }, { passive: true });
  drawer.addEventListener('touchmove', (event) => {
    if (window.innerWidth > 767 || !sheetStartTime || event.touches.length !== 1) return;
    const dy = event.touches[0].clientY - sheetStartY;
    const dx = Math.abs(event.touches[0].clientX - sheetStartX);
    if (!sheetDragging) {
      if (dy > 10 && dy > dx * 1.2 && drawer.scrollTop <= 2) {
        sheetDragging = true;
        drawer.style.transition = 'none';
      } else if (dy < -6 || dx > 12) {
        sheetStartTime = 0;
        return;
      }
    }
    if (sheetDragging && dy > 0) {
      sheetDy = dy;
      drawer.style.transform = `translateY(${dy}px)`;
    }
  }, { passive: true });
  const endSheetDrag = () => {
    if (!sheetStartTime) return;
    const elapsed = Math.max(1, performance.now() - sheetStartTime);
    const velocity = sheetDy / elapsed;
    const shouldClose = sheetDragging && (sheetDy > 96 || (sheetDy > 42 && velocity > 0.45));
    sheetStartTime = 0;
    if (sheetDragging) {
      sheetDragging = false;
      drawer.style.removeProperty('transition');
      if (shouldClose) {
        drawer.style.removeProperty('transform');
        closeCaseWithFlip();
      } else {
        drawer.style.removeProperty('transform');
      }
    }
    sheetDy = 0;
  };
  drawer.addEventListener('touchend', endSheetDrag, { passive: true });
  drawer.addEventListener('touchcancel', endSheetDrag, { passive: true });
  const fromHash = () => {
    if (location.hash.startsWith('#case/')) openCase(location.hash.slice(6));
    else if (drawer.open) drawer.close();
  };
  window.addEventListener('hashchange', fromHash);
  fromHash();
}

function initCommandPalette() {
  const dialog = document.querySelector<HTMLDialogElement>('#cmd-palette');
  if (!dialog) return;
  const input = dialog.querySelector<HTMLInputElement>('input')!;
  const list = dialog.querySelector<HTMLElement>('.cmd-list')!;
  const items = Array.from(dialog.querySelectorAll<HTMLElement>('[data-cmd-item]'));
  const empty = dialog.querySelector<HTMLElement>('[data-cmd-empty]')!;
  const announcement = dialog.querySelector<HTMLElement>('[data-cmd-current]')!;
  let active = 0;
  let snapFrame = 0;
  const visibleItems = () => items.filter((item) => !item.hidden);
  const positionHighlight = (target: HTMLElement | undefined, snap: boolean) => {
    if (!target || !dialog.open) {
      list.dataset.hasActive = 'false';
      return;
    }
    if (snap) {
      cancelAnimationFrame(snapFrame);
      list.dataset.cmdSnap = 'true';
    }
    list.style.setProperty('--cmd-y', `${target.offsetTop}px`);
    list.style.setProperty('--cmd-h', `${target.offsetHeight}px`);
    list.dataset.hasActive = 'true';
    if (snap) {
      snapFrame = requestAnimationFrame(() => {
        delete list.dataset.cmdSnap;
        snapFrame = 0;
      });
    }
  };
  const setActive = (index: number, snap = false) => {
    const visible = visibleItems();
    items.forEach((item) => item.removeAttribute('data-active'));
    active = visible.length ? (index + visible.length) % visible.length : -1;
    if (active >= 0) {
      const target = visible[active];
      target.dataset.active = 'true';
      target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      positionHighlight(target, snap);
      announcement.textContent = target.textContent?.trim() || '';
    } else {
      positionHighlight(undefined, true);
      announcement.textContent = '';
    }
  };
  const filter = () => {
    const query = input.value.trim().toLowerCase();
    items.forEach((item) => {
      item.hidden = !`${item.dataset.keywords} ${item.textContent}`.toLowerCase().includes(query);
    });
    empty.hidden = visibleItems().length > 0;
    setActive(0, true);
  };
  const open = () => {
    document.querySelector<HTMLDialogElement>('#case-drawer')?.close();
    if (!dialog.open) {
      dialog.showModal();
      promoteCursorLayer();
    }
    input.value = '';
    filter();
    input.focus();
  };
  document.querySelectorAll('[data-open-cmd]').forEach((button) => button.addEventListener('click', open));
  dialog.querySelector('[data-close-cmd]')?.addEventListener('click', () => dialog.close());
  window.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) dialog.close(); else open();
    }
  });
  input.addEventListener('input', filter);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(active + (event.key === 'ArrowDown' ? 1 : -1));
    } else if (event.key === 'Enter' && active >= 0) {
      event.preventDefault();
      visibleItems()[active]?.click();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
    }
  });
  items.forEach((item) => {
    item.addEventListener('click', () => dialog.close());
    item.addEventListener('pointerenter', () => setActive(visibleItems().indexOf(item)));
  });
  closeOnBackdrop(dialog);
}

function initReveals() {
  const elements = document.querySelectorAll<HTMLElement>('[data-reveal]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width: 767px)');
  if (reduced.matches) return;

  const reveal = (target: HTMLElement) => {
    if (!target.classList.contains('reveal-pending')) return;
    if (target.classList.contains('project-card')) {
      const img = target.querySelector<HTMLImageElement>('.project-media img');
      if (img && !img.complete) {
        img.loading = 'eager';
        let revealed = false;
        const done = () => {
          if (revealed) return;
          revealed = true;
          target.classList.remove('reveal-pending');
        };
        const fallback = window.setTimeout(done, 240);
        img.decode().then(() => { window.clearTimeout(fallback); done(); }).catch(() => { window.clearTimeout(fallback); done(); });
        return;
      }
    }
    target.classList.remove('reveal-pending');
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      reveal(entry.target as HTMLElement);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });

  elements.forEach((element) => {
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    const isStackedVertically = element.classList.contains('project-card')
      || (narrow.matches && element.classList.contains('cap-card'));
    if (!isStackedVertically) {
      const siblings = Array.from(element.parentElement!.children).filter((child) => child.hasAttribute('data-reveal'));
      element.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(element), 2) * 60}ms`);
    }
    element.classList.add('reveal-pending');
    observer.observe(element);
  });

  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      elements.forEach((element) => element.classList.remove('reveal-pending'));
      observer.disconnect();
    }
  });
  document.addEventListener('focusin', (event) => {
    if (event.target instanceof HTMLElement) event.target.closest<HTMLElement>('[data-reveal]')?.classList.remove('reveal-pending');
  });
}

function initOdometer() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const targets = document.querySelectorAll<HTMLElement>('[data-odometer]');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target as HTMLElement;
      requestAnimationFrame(() => el.classList.remove('odometer--pending'));
      observer.unobserve(el);
    });
  }, { threshold: 0.35 });

  targets.forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    el.classList.add('odometer--pending');
    observer.observe(el);
  });

  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      targets.forEach((el) => el.classList.remove('odometer--pending'));
      observer.disconnect();
    }
  });
}

function initPointerFeedback() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets = document.querySelectorAll<HTMLElement>('.hero__actions .btn--primary, .contact-arrow, .project-media, .cap-card');
  if (!targets.length) return;

  interface PointerTarget {
    reset: () => void;
    invalidateBounds: () => void;
  }

  let activeTarget: PointerTarget | null = null;
  const resetActive = () => {
    activeTarget?.reset();
    activeTarget = null;
  };

  targets.forEach((element) => {
    let bounds: DOMRect | null = null;
    let frame = 0;
    let x = 0;
    let y = 0;
    const handle: PointerTarget = {
      invalidateBounds: () => { bounds = null; },
      reset: () => {
        cancelAnimationFrame(frame);
        frame = 0;
        bounds = null;
        delete element.dataset.pointerActive;
        element.style.removeProperty('--pointer-x');
        element.style.removeProperty('--pointer-y');
        if (activeTarget === handle) activeTarget = null;
      },
    };
    element.addEventListener('pointerenter', (event) => {
      if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
      if (activeTarget && activeTarget !== handle) activeTarget.reset();
      activeTarget = handle;
      bounds = element.getBoundingClientRect();
      element.dataset.pointerActive = 'true';
    });
    element.addEventListener('pointermove', (event) => {
      if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
      if (activeTarget && activeTarget !== handle) activeTarget.reset();
      activeTarget = handle;
      if (!bounds) bounds = element.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      element.dataset.pointerActive = 'true';
      x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
      y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
      if (frame) return;
      frame = requestAnimationFrame(() => {
        element.style.setProperty('--pointer-x', x.toFixed(3));
        element.style.setProperty('--pointer-y', y.toFixed(3));
        frame = 0;
      });
    });
    element.addEventListener('pointerleave', handle.reset);
    element.addEventListener('pointercancel', handle.reset);
  });

  window.addEventListener('scroll', () => activeTarget?.invalidateBounds(), { passive: true });
  window.addEventListener('resize', resetActive);
  window.addEventListener('blur', resetActive);
  document.addEventListener('visibilitychange', resetActive);
  reduced.addEventListener('change', resetActive);
  fine.addEventListener('change', resetActive);
}

function initBlueprintCursor() {
  const cursor = document.querySelector<HTMLElement & { showPopover?: () => void; hidePopover?: () => void }>('[data-cursor]');
  if (!cursor) return;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const supportsPopover = typeof cursor.showPopover === 'function';

  let visible = false;
  let popoverShown = false;
  let state: 'default' | 'pointer' | 'draw' | 'text' = 'default';
  let lastEventTarget: EventTarget | null = null;

  const ensureTopLayer = (repromote = false) => {
    if (!supportsPopover) return;
    try {
      if (repromote && popoverShown) {
        cursor.hidePopover?.();
        popoverShown = false;
      }
      if (!popoverShown) {
        cursor.showPopover?.();
        popoverShown = true;
      }
    } catch {}
  };

  promoteCursorLayer = () => {
    if (!visible) return;
    if (supportsPopover) {
      ensureTopLayer(true);
    } else {
      delete document.documentElement.dataset.customCursor;
    }
  };

  const setState = (next: 'default' | 'pointer' | 'draw' | 'text') => {
    if (state === next) return;
    state = next;
    cursor.dataset.state = next;
  };

  const hide = (restoreNative = false) => {
    visible = false;
    lastEventTarget = null;
    cursor.dataset.visible = 'false';
    if (cursor.dataset.pressed) delete cursor.dataset.pressed;
    if (restoreNative) delete document.documentElement.dataset.customCursor;
  };

  const updateState = (target: EventTarget | null) => {
    if (!(target instanceof Element)) {
      setState('default');
      return;
    }
    if (target.closest('input, textarea, [contenteditable="true"]')) {
      setState('text');
      return;
    }
    if (target.closest('[data-fd-well]')) {
      setState('draw');
      return;
    }
    if (target.closest('a, button, summary, [role="button"], label')) {
      setState('pointer');
      return;
    }
    setState('default');
  };

  window.addEventListener('pointermove', (event) => {
    if (!fine.matches || event.pointerType === 'touch') return;
    if (!supportsPopover && document.querySelector('dialog[open]')) {
      hide(true);
      return;
    }
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    if (!visible) {
      visible = true;
      document.documentElement.dataset.customCursor = 'true';
      ensureTopLayer(false);
      cursor.dataset.visible = 'true';
    }
    if (event.target !== lastEventTarget) {
      lastEventTarget = event.target;
      updateState(event.target);
    }
  }, { passive: true });

  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') {
      hide(true);
      return;
    }
    if (!fine.matches || !visible) return;
    cursor.dataset.pressed = 'true';
    lastEventTarget = event.target;
    updateState(event.target);
  }, { passive: true });

  window.addEventListener('pointerup', (event) => {
    if (cursor.dataset.pressed) delete cursor.dataset.pressed;
    if (!fine.matches || !visible) return;
    lastEventTarget = event.target;
    updateState(event.target);
  }, { passive: true });

  document.addEventListener('pointerleave', () => hide(false));
  window.addEventListener('blur', () => hide(false));
  fine.addEventListener('change', () => { if (!fine.matches) hide(true); });
}

function initContactArrowMotion() {
  const link = document.querySelector<HTMLAnchorElement>('.contact-arrow');
  const footerZone = document.querySelector<HTMLElement>('.footer-contact');
  if (!link) return;
  const mailGlyph = link.querySelector<SVGElement>('.contact-glyph--mail')!;
  const planeGlyph = link.querySelector<SVGElement>('.contact-glyph--plane')!;
  const trailGlyph = link.querySelector<SVGElement>('.contact-glyph--trail')!;
  const satellite = link.querySelector<HTMLElement>('.contact-arrow__satellite')!;
  const pulse = link.querySelector<HTMLElement>('.contact-arrow__pulse')!;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  let inView = false;
  let engaged = false;
  let introduced = false;
  let introTimer = 0;
  let compassFrame = 0;
  let animations: Animation[] = [];

  const clearIntroTimer = () => {
    if (!introTimer) return;
    window.clearTimeout(introTimer);
    introTimer = 0;
  };
  const stop = () => {
    clearIntroTimer();
    animations.forEach((animation) => {
      animation.onfinish = null;
      animation.cancel();
    });
    animations = [];
  };

  const launch = (landAsPlane: boolean) => {
    if (!inView || document.hidden || reduced.matches || animations.length) return;
    const rect = link.getBoundingClientRect();
    contactField.emitPulse(rect.left + rect.width / 2, rect.top + rect.height / 2, 1.25);
    const duration = 1080;

    // 1. Envelope folds away cleanly on launch; glides back in if returning to rest
    const mailKeyframes: Keyframe[] = landAsPlane
      ? [
        { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: 0, easing: EASE_OUT },
        { transform: 'scale(.76) rotate(-10deg) translate(-4px, 4px)', opacity: 0, offset: .2 },
        { transform: 'scale(.76) rotate(-10deg)', opacity: 0, offset: 1 },
      ]
      : [
        { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: 0, easing: EASE_OUT },
        { transform: 'scale(.76) rotate(-10deg) translate(-4px, 4px)', opacity: 0, offset: .2 },
        { transform: 'translate(-100%, 100%) scale(.8)', opacity: 0, offset: .6, easing: EASE_OUT },
        { transform: 'translate(2px, -2px) scale(1.04)', opacity: 1, offset: .86, easing: 'ease-out' },
        { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: 1 },
      ];

    // 2. Paper airplane unfolds from envelope, accelerates diagonally out top-right, then fresh plane lands if hovered
    const planeKeyframes: Keyframe[] = landAsPlane
      ? [
        { transform: 'translate(-12%, 12%) scale(.62) rotate(-12deg)', opacity: 0, offset: 0 },
        { transform: 'translate(-6%, 6%) scale(.92) rotate(-4deg)', opacity: 1, offset: .18, easing: 'cubic-bezier(.55,0,1,1)' },
        { transform: 'translate(150%, -150%) scale(.74) rotate(8deg)', opacity: 0, offset: .52 },
        { transform: 'translate(-115%, 115%) scale(.78) rotate(-8deg)', opacity: 0, offset: .55, easing: EASE_OUT },
        { transform: 'translate(3px, -3px) scale(1.05) rotate(2deg)', opacity: 1, offset: .84, easing: 'ease-out' },
        { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1, offset: 1 },
      ]
      : [
        { transform: 'translate(-12%, 12%) scale(.62) rotate(-12deg)', opacity: 0, offset: 0 },
        { transform: 'translate(-6%, 6%) scale(.96) rotate(-4deg)', opacity: 1, offset: .2, easing: 'cubic-bezier(.55,0,1,1)' },
        { transform: 'translate(150%, -150%) scale(.74) rotate(8deg)', opacity: 0, offset: .56 },
        { transform: 'translate(-18%, 18%) scale(.76) rotate(-10deg)', opacity: 0, offset: 1 },
      ];

    // 3. Brief dashed contrail swept behind the departing paper airplane
    const trailAnim = trailGlyph.animate([
      { transform: 'translate(-16%, 16%) scale(.7)', opacity: 0, offset: 0 },
      { transform: 'translate(-6%, 6%) scale(.95)', opacity: 0, offset: .18 },
      { transform: 'translate(6%, -6%) scale(1.05)', opacity: .72, offset: .34, easing: EASE_OUT },
      { transform: 'translate(42%, -42%) scale(1.1)', opacity: 0, offset: .56 },
      { transform: 'translate(42%, -42%) scale(1.1)', opacity: 0, offset: 1 },
    ], { duration, easing: 'linear' });

    const mailAnim = mailGlyph.animate(mailKeyframes, { duration, easing: 'linear' });
    const planeAnim = planeGlyph.animate(planeKeyframes, { duration, easing: 'linear' });
    const satSpin = satellite.animate([
      { transform: 'rotate(-45deg)' },
      { transform: 'rotate(315deg)' },
    ], { duration, easing: EASE_OUT });
    const satFade = satellite.animate([
      { opacity: 0, offset: 0 },
      { opacity: 1, offset: .14 },
      { opacity: 1, offset: .76 },
      { opacity: 0, offset: 1 },
    ], { duration, easing: 'ease-out' });
    const ringPulse = pulse.animate([
      { transform: 'scale(.92)', opacity: 0, offset: 0 },
      { transform: 'scale(.92)', opacity: 0, offset: .18 },
      { transform: 'scale(1)', opacity: .55, offset: .36, easing: EASE_OUT },
      { transform: 'scale(1.36)', opacity: 0, offset: 1 },
    ], { duration, easing: 'linear' });

    animations = [mailAnim, planeAnim, trailAnim, satSpin, satFade, ringPulse];
    planeAnim.onfinish = () => {
      stop();
      if (engaged) link.dataset.engaged = 'true';
      else delete link.dataset.engaged;
    };
  };

  // Compass magnetic field across the footer contact zone
  if (footerZone) {
    let lastClientX = 0;
    let lastClientY = 0;
    const updateCompass = () => {
      compassFrame = 0;
      if (!fine.matches || reduced.matches || document.hidden) return;
      const rect = link.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = lastClientX - cx;
      const dy = lastClientY - cy;
      const dist = Math.hypot(dx, dy);
      const pull = Math.max(0, 1 - dist / 420);
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      link.style.setProperty('--compass-angle', `${angleDeg.toFixed(1)}deg`);
      if (!link.dataset.pointerActive) {
        const pullX = (dx / Math.max(80, dist)) * pull * 1.1;
        const pullY = (dy / Math.max(80, dist)) * pull * 1.1;
        link.style.setProperty('--pointer-x', pullX.toFixed(3));
        link.style.setProperty('--pointer-y', pullY.toFixed(3));
      }
    };
    footerZone.addEventListener('pointermove', (event) => {
      if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      if (!compassFrame) compassFrame = requestAnimationFrame(updateCompass);
    }, { passive: true });
    footerZone.addEventListener('pointerleave', () => {
      cancelAnimationFrame(compassFrame);
      compassFrame = 0;
      link.style.removeProperty('--compass-angle');
      if (!link.dataset.pointerActive) {
        link.style.removeProperty('--pointer-x');
        link.style.removeProperty('--pointer-y');
      }
    });
  }

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!inView) {
      engaged = false;
      delete link.dataset.engaged;
      stop();
      return;
    }
    if (!introduced && entry.intersectionRatio >= 0.65 && !reduced.matches) {
      introduced = true;
      clearIntroTimer();
      introTimer = window.setTimeout(() => {
        introTimer = 0;
        launch(engaged);
      }, 420);
    }
  }, { threshold: [0, 0.65] }).observe(link);

  link.addEventListener('pointerenter', (event) => {
    if (!fine.matches || event.pointerType === 'touch') return;
    engaged = true;
    link.dataset.engaged = 'true';
    launch(true);
  });
  link.addEventListener('pointerleave', () => {
    engaged = false;
    if (!animations.length) delete link.dataset.engaged;
  });
  link.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') launch(false);
  });
  link.addEventListener('focus', () => {
    if (!link.matches(':focus-visible')) return;
    engaged = true;
    link.dataset.engaged = 'true';
    launch(true);
  });
  link.addEventListener('blur', () => {
    engaged = false;
    if (!animations.length) delete link.dataset.engaged;
  });
  link.addEventListener('pointercancel', () => {
    engaged = false;
    delete link.dataset.engaged;
    stop();
  });
  window.addEventListener('blur', () => {
    engaged = false;
    delete link.dataset.engaged;
    stop();
  });
  reduced.addEventListener('change', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
}

function initCapabilityMotion() {
  const grid = document.querySelector<HTMLElement>('.cap-grid');
  const bus = document.querySelector<HTMLElement>('[data-cap-bus]');
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-capability]'));
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const narrow = window.matchMedia('(max-width: 767px)');
  let hovered: HTMLElement | null = null;
  let focused: HTMLElement | null = null;
  let pinned: HTMLElement | null = null;
  let inView = false;
  let frame = 0;
  const update = () => {
    frame = 0;
    let active: HTMLElement | undefined;
    if (inView && !document.hidden) {
      const visible = cards.map((card) => ({ card, rect: card.getBoundingClientRect() }))
        .filter(({ rect }) => rect.bottom > 120 && rect.top < window.innerHeight * 0.9);
      active = visible.find(({ card }) => card === hovered || card === focused || card === pinned)?.card;
      if (!active && narrow.matches) {
        active = visible.sort((a, b) => Math.abs(a.rect.top + a.rect.height / 2 - window.innerHeight * 0.55)
          - Math.abs(b.rect.top + b.rect.height / 2 - window.innerHeight * 0.55))[0]?.card;
      } else if (!active && visible.length) {
        const rect = grid.getBoundingClientRect();
        const progress = (window.innerHeight * 0.75 - rect.top) / Math.min(rect.height, window.innerHeight * 0.75);
        active = cards[Math.max(0, Math.min(cards.length - 1, Math.floor(progress * cards.length)))];
      }
    }
    let activeIdx = -1;
    cards.forEach((card, idx) => {
      const isCurrent = card === active;
      card.toggleAttribute('data-active', isCurrent);
      if (isCurrent) activeIdx = idx;
    });
    if (bus) {
      bus.dataset.active = String(activeIdx >= 0);
      if (activeIdx >= 0) bus.style.setProperty('--cap-index', String(activeIdx));
    }
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  cards.forEach((card) => {
    card.addEventListener('pointerenter', (event) => {
      if (!fine.matches || event.pointerType === 'touch') return;
      hovered = card;
      pinned = null;
      schedule();
    });
    card.addEventListener('pointerleave', () => {
      if (hovered === card) hovered = null;
      schedule();
    });
    card.addEventListener('click', () => {
      pinned = card;
      schedule();
    });
    card.addEventListener('focusin', () => {
      focused = card;
      schedule();
    });
    card.addEventListener('focusout', (event) => {
      if (focused === card && !card.contains(event.relatedTarget as Node | null)) {
        focused = null;
        schedule();
      }
    });
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!inView) { hovered = null; pinned = null; }
    schedule();
  }).observe(grid);
  window.addEventListener('scroll', () => {
    if (inView) schedule();
  }, { passive: true });
  window.addEventListener('resize', schedule);
  fine.addEventListener('change', () => { hovered = null; schedule(); });
  document.addEventListener('visibilitychange', () => {
    hovered = null;
    cancelAnimationFrame(frame);
    frame = 0;
    update();
  });
}

function initDisclosureMotion() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll<HTMLDetailsElement>('.pr-more, .project-decision').forEach((details) => {
    const summary = details.querySelector<HTMLElement>('summary')!;
    const content = details.querySelector<HTMLElement>('.pr-more__content, .project-decision__content')!;
    let animation: Animation | null = null;
    let contentAnims: Animation[] = [];
    let expanded = details.open;
    const clearContentAnims = () => {
      contentAnims.forEach((anim) => anim.cancel());
      contentAnims = [];
    };
    const finish = () => {
      const wasAnimating = animation !== null;
      animation?.cancel();
      clearContentAnims();
      animation = null;
      details.open = expanded;
      details.style.removeProperty('height');
      details.style.removeProperty('overflow');
      delete details.dataset.expanded;
      content.inert = false;
      summary.removeAttribute('aria-expanded');
      if (wasAnimating) {
        disclosureAnimating = Math.max(0, disclosureAnimating - 1);
        syncScrollLayout();
      }
    };
    summary.addEventListener('click', (event) => {
      if (reduced.matches) return;
      event.preventDefault();
      const start = details.getBoundingClientRect().height;
      const wasAnimating = animation !== null;
      expanded = !expanded;
      animation?.cancel();
      clearContentAnims();
      animation = null;
      details.open = true;
      details.style.removeProperty('height');
      const fullHeight = summary.offsetHeight + content.offsetHeight;
      const collapsedHeight = summary.offsetHeight;
      const end = expanded ? fullHeight : collapsedHeight;
      const totalSpan = Math.max(1, fullHeight - collapsedHeight);
      const ratio = Math.min(1, Math.max(0.35, Math.abs(end - start) / totalSpan));
      const duration = Math.round((expanded ? 340 : 240) * ratio);

      details.style.height = `${start}px`;
      details.style.overflow = 'clip';
      details.dataset.expanded = String(expanded);
      summary.setAttribute('aria-expanded', String(expanded));
      content.inert = !expanded;
      if (!wasAnimating) disclosureAnimating++;

      animation = details.animate([{ height: `${start}px` }, { height: `${end}px` }], {
        duration,
        easing: EASE_OUT,
      });
      if (expanded) {
        const rows = Array.from(content.querySelectorAll<HTMLElement>('.pr-row'));
        if (rows.length) {
          contentAnims = rows.map((row, index) => row.animate(
            [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
            { duration: 280, delay: index * 42, easing: EASE_OUT, fill: 'backwards' },
          ));
          const trunkFill = content.querySelector<HTMLElement>('.git-trunk--more .git-trunk__fill');
          if (trunkFill) {
            contentAnims.push(trunkFill.animate(
              [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }],
              { duration: Math.max(duration, rows.length * 50 + 180), easing: EASE_OUT },
            ));
          }
          const sumRect = summary.getBoundingClientRect();
          ossGraph.emitMerge(sumRect.left + 22, sumRect.bottom + 24, true);
        } else {
          contentAnims = [content.animate(
            [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }],
            { duration: Math.min(280, duration), easing: EASE_OUT },
          )];
        }
      }
      animation.onfinish = finish;
    });
    details.addEventListener('toggle', () => { if (!animation) expanded = details.open; });
    reduced.addEventListener('change', () => { if (animation) finish(); });
    window.addEventListener('resize', () => { if (animation) finish(); });
  });
}

function initAnchorArrival() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let clearTimer = 0;
  let waitTimer = 0;
  let activeSection: HTMLElement | null = null;
  let onScrollEnd: (() => void) | null = null;

  const cleanup = () => {
    window.clearTimeout(waitTimer);
    waitTimer = 0;
    if (onScrollEnd) {
      window.removeEventListener('scrollend', onScrollEnd);
      onScrollEnd = null;
    }
  };

  const pulse = (section: HTMLElement) => {
    cleanup();
    window.clearTimeout(clearTimer);
    if (activeSection && activeSection !== section) activeSection.classList.remove('is-arrived');
    section.classList.remove('is-arrived');
    void section.offsetWidth;
    section.classList.add('is-arrived');
    activeSection = section;
    clearTimer = window.setTimeout(() => {
      section.classList.remove('is-arrived');
      if (activeSection === section) activeSection = null;
    }, 580);
  };

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', () => {
      if (reduced.matches) return;
      const id = anchor.hash.slice(1);
      if (!id || id === 'top' || id === 'main') return;
      const section = document.getElementById(id);
      if (!section || (!section.classList.contains('section') && !section.classList.contains('site-footer'))) return;
      cleanup();
      const distance = Math.abs(section.getBoundingClientRect().top - 96);
      if (distance < 40) {
        pulse(section);
        return;
      }
      onScrollEnd = () => pulse(section);
      window.addEventListener('scrollend', onScrollEnd, { once: true });
      waitTimer = window.setTimeout(() => pulse(section), 'onscrollend' in window ? 900 : 520);
    });
  });
}

function initOssInteractions() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

  // 1. Sliding highlight plate + PR number decode + merge packet broadcast
  document.querySelectorAll<HTMLElement>('[data-pr-list]').forEach((list) => {
    const rows = Array.from(list.querySelectorAll<HTMLElement>('.pr-row'));
    let active = false;
    let snapFrame = 0;

    rows.forEach((row) => {
      const activateRow = (emit: boolean) => {
        if (!active) {
          cancelAnimationFrame(snapFrame);
          list.dataset.rowSnap = 'true';
        }
        list.style.setProperty('--row-y', `${row.offsetTop}px`);
        list.style.setProperty('--row-h', `${row.offsetHeight}px`);
        list.dataset.hasHover = 'true';
        if (!active) {
          active = true;
          snapFrame = requestAnimationFrame(() => {
            delete list.dataset.rowSnap;
            snapFrame = 0;
          });
        }
        decodePrRowNumber(row, reduced);
        if (emit) {
          const r = row.getBoundingClientRect();
          ossGraph.emitMerge(r.left + 22, r.top + 28, true);
        }
      };

      row.addEventListener('pointerenter', (event) => {
        if (!fine.matches || event.pointerType === 'touch') return;
        activateRow(true);
      });
      row.addEventListener('pointerdown', (event) => {
        if (event.pointerType !== 'touch') return;
        const r = row.getBoundingClientRect();
        ossGraph.emitMerge(r.left + 18, r.top + 24, true);
      });
      row.addEventListener('focus', () => {
        if (row.matches(':focus-visible')) activateRow(false);
      });
    });

    list.addEventListener('pointerleave', () => {
      active = false;
      delete list.dataset.hasHover;
    });
    list.addEventListener('focusout', (event) => {
      if (!list.contains(event.relatedTarget as Node | null)) {
        active = false;
        delete list.dataset.hasHover;
      }
    });
  });

  // 2. Repo card top-border specular sheen + live merge icon trigger (rAF-throttled)
  document.querySelectorAll<HTMLElement>('[data-git-ledger]').forEach((ledger) => {
    let rect: DOMRect | null = null;
    let sheenFrame = 0;
    let pendingPct = 50;
    ledger.addEventListener('pointerenter', (event) => {
      if (!fine.matches || event.pointerType === 'touch') return;
      rect = ledger.getBoundingClientRect();
      ledger.dataset.ledgerHover = 'true';
      ossGraph.emitMerge(rect.left + 26, rect.top + 38, false);
    });
    ledger.addEventListener('pointermove', (event) => {
      if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
      if (!rect) rect = ledger.getBoundingClientRect();
      if (!rect.width) return;
      pendingPct = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
      if (!sheenFrame) {
        sheenFrame = requestAnimationFrame(() => {
          sheenFrame = 0;
          ledger.style.setProperty('--ledger-x', `${pendingPct.toFixed(1)}%`);
        });
      }
    }, { passive: true });
    ledger.addEventListener('pointerleave', () => {
      cancelAnimationFrame(sheenFrame);
      sheenFrame = 0;
      rect = null;
      delete ledger.dataset.ledgerHover;
    });
    window.addEventListener('scroll', () => { rect = null; }, { passive: true });
  });

  // 3. Stat block hover merge pulse
  const stat = document.querySelector<HTMLElement>('[data-oss-stat]');
  stat?.addEventListener('pointerenter', (event) => {
    if (!fine.matches || event.pointerType === 'touch') return;
    const r = stat.getBoundingClientRect();
    ossGraph.emitMerge(r.left + r.width * 0.4, r.top + r.height * 0.4, true);
  });
}

initIntroCurtain();
initScrollController();
initThemeToggle();
initCopyButtons();
initCaseDrawer();
initCommandPalette();
initCraftStage();
initWorkStage();
contactField = initContactField();
ossGraph = initOssGraph();
initOssInteractions();
initReveals();
initOdometer();
initPointerFeedback();
initBlueprintCursor();
initContactArrowMotion();
initCapabilityMotion();
initDisclosureMotion();
initAnchorArrival();
