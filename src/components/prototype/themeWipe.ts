// Shared theme controller + architectural square-portal View Transition.
// Light → Dark: a sharp dark square framed by persimmon corner brackets expands outward from the clicked toggle button
// across the viewport (echoing ThemeLens opening full-screen).
// Dark → Light: the dark square folds cleanly back into the clicked toggle button, revealing Light underneath.
// Reduced motion (or browsers without startViewTransition): instant theme switch, zero animation.

export type Theme = 'light' | 'dark';

const root = () => document.documentElement;

export const isDarkTheme = (): boolean => {
  const t = root().dataset.theme;
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

export const syncThemeUI = () => {
  const dark = isDarkTheme();
  const en = root().lang.toLowerCase().startsWith('en');
  const label = en
    ? (dark ? 'Switch to light theme' : 'Switch to dark theme')
    : (dark ? 'Mudar para tema claro' : 'Mudar para tema escuro');
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    if (btn.closest('[data-lens-copy]')) return;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.setAttribute('aria-pressed', String(dark));
  });
  const bg = dark ? '#0c0c0e' : '#fafaf9';
  document.querySelectorAll('meta[data-theme-color]').forEach((m) => m.setAttribute('content', bg));
};

let wiping = false;
let initialized = false;

const applyTheme = (next: Theme) => {
  root().dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch {}
  syncThemeUI();
};

const setPortalRect = (el: HTMLElement, rect: { left: number; top: number; width: number; height: number }) => {
  el.style.left = `${rect.left}px`;
  el.style.top = `${rect.top}px`;
  el.style.width = `${rect.width}px`;
  el.style.height = `${rect.height}px`;
};

const runPortalToggle = (trigger: HTMLElement) => {
  const next: Theme = isDarkTheme() ? 'light' : 'dark';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const startVT = (document as Document & { startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> } }).startViewTransition;
  if (reduce || !startVT || wiping) {
    applyTheme(next);
    return;
  }

  wiping = true;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const r = trigger.getBoundingClientRect();
  // Square/rect origin right on the clicked button (clamped inside viewport)
  const ox = Math.max(0, Math.min(vw - 24, r.left));
  const oy = Math.max(0, Math.min(vh - 24, r.top));
  const ow = Math.max(24, Math.min(vw - ox, r.width));
  const oh = Math.max(24, Math.min(vh - oy, r.height));
  const insetTop = oy;
  const insetRight = Math.max(0, vw - (ox + ow));
  const insetBottom = Math.max(0, vh - (oy + oh));
  const insetLeft = ox;

  const html = root();
  html.style.setProperty('--portal-inset', `${insetTop}px ${insetRight}px ${insetBottom}px ${insetLeft}px`);
  const mode = next === 'dark' ? 'expand' : 'fold';
  html.dataset.portalMode = mode;

  // Frame with the exact 4 persimmon corner brackets of ThemeLens, promoted into top-layer via view-transition-name
  const frame = document.createElement('div');
  frame.className = 'theme-portal-frame';
  frame.setAttribute('data-portal-frame', '');
  frame.setAttribute('aria-hidden', 'true');

  const btnRect = { left: ox, top: oy, width: ow, height: oh };
  const fullRect = { left: 0, top: 0, width: vw, height: vh };
  setPortalRect(frame, mode === 'expand' ? btnRect : fullRect);
  document.body.appendChild(frame);
  html.classList.add('theme-portal');

  const cleanup = () => {
    frame.remove();
    html.classList.remove('theme-portal');
    delete html.dataset.portalMode;
    html.style.removeProperty('--portal-inset');
    wiping = false;
  };

  try {
    const vt = startVT.call(document, async () => {
      applyTheme(next);
      setPortalRect(frame, mode === 'expand' ? fullRect : btnRect);
      // Short macrotask (never rAF, which Chromium freezes during VT updates) so WebGL cubes & React repaint before snapshot
      await new Promise<void>((resolve) => setTimeout(resolve, 24));
    });
    vt.finished.finally(cleanup);
  } catch {
    applyTheme(next);
    cleanup();
  }
};

export const initThemeToggles = () => {
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    if (btn.closest('[data-lens-copy]') || btn.dataset.themeBound) return;
    btn.dataset.themeBound = '1';
    btn.addEventListener('click', () => runPortalToggle(btn));
  });
  syncThemeUI();
  if (initialized) return;
  initialized = true;
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncThemeUI);
  new MutationObserver(syncThemeUI).observe(root(), { attributes: true, attributeFilter: ['data-theme'] });
};
