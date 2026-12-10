// PROTOTYPE (G, 2026-12-10, a test for Arthur): the veil over the Soma picture in the home's projects, React
// Bits' Dither Veil (default, ?fx=dither) or Halftone Reveal (?fx=halftone). Only the chosen one is downloaded.
// - As the components were made: the mouse moving over the preview reveals the real screen around the cursor, the
//   reveal trails a little behind it, and the veil closes again when the mouse leaves.
// - The two are told apart at a glance: Dither Veil prints the screen in fine persimmon square pixels (ordered
//   dither) with a thin rim on the reveal; Halftone Reveal prints it as a two-ink newspaper halftone, round dots on a
//   45° screen in the page's ink, persimmon on the text, slightly off register. Both in the site's colours.
// - Keyboard focus on anything in the Soma row (its button) lifts the veil: the screen shows whole and sharp.
// - The page loads it only with a mouse and without reduced motion (client:media): on touch and with reduced motion
//   the preview is just the image. Without WebGL (Dither Veil) or WebGL2 (Halftone Reveal) it does nothing.
// - It only moves under the mouse (the cursor's window steps aside over it: data-lens-off on the picture).
import { useEffect, useRef, useState, type ComponentType } from 'react';

type Kind = 'dither' | 'halftone';
type Palette = { ink: string; accent: string; rim: string; paper: string; dark: boolean };

const INTRO_MS = { dither: 1200, halftone: 150 }; // Dither Veil prints itself in over ~1.1 s; Halftone's intro is off

const pickKind = (): Kind => (new URLSearchParams(location.search).get('fx') === 'halftone' ? 'halftone' : 'dither');
const canRun = (kind: Kind) => {
  try {
    const c = document.createElement('canvas');
    return !!(kind === 'halftone' ? c.getContext('webgl2') : c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

export default function SomaCoverFx({ src }: { src: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<Kind | null>(null);
  const [Fx, setFx] = useState<ComponentType<Record<string, unknown>> | null>(null);
  const [palette, setPalette] = useState<Palette | null>(null);
  const [ready, setReady] = useState(false); // the effect has printed the screen: the veil may show
  const [lifted, setLifted] = useState(false); // keyboard focus: the real image
  const [gone, setGone] = useState(false); // leaving for a project's page

  // which effect, whether it can run, and its code
  useEffect(() => {
    const k = pickKind();
    if (!canRun(k)) return;
    setKind(k);
    let alive = true;
    (k === 'halftone' ? import('./HalftoneReveal') : import('./DitherVeil')).then((m) => {
      if (alive) setFx(() => m.default as unknown as ComponentType<Record<string, unknown>>);
    });
    return () => { alive = false; };
  }, []);

  // the site's palette, following the theme
  useEffect(() => {
    const read = () => {
      const cs = getComputedStyle(ref.current ?? document.documentElement);
      const v = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
      const dark = matchMedia('(prefers-color-scheme: dark)').matches
        ? document.documentElement.dataset.theme !== 'light'
        : document.documentElement.dataset.theme === 'dark';
      setPalette({
        ink: v('--p-fg', dark ? '#f4f4f5' : '#18181b'),
        accent: v('--p-accent', '#ff5c34'),
        rim: v('--p-link', '#c03a14'),
        paper: dark ? v('--p-surface', '#151518') : v('--p-bg', '#fafaf9'),
        dark,
      });
    };
    read();
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    scheme.addEventListener('change', read);
    const theme = new MutationObserver(read);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { scheme.removeEventListener('change', read); theme.disconnect(); };
  }, []);

  // the veil shows once the screen is printed (image loaded, intro over) and on screen for a couple of frames
  useEffect(() => {
    const box = ref.current;
    if (!Fx || !kind || !box) return undefined;
    let alive = true, raf = 0, loaded = false, timer = 0, inView = false;
    const img = new Image();
    const check = () => {
      if (!alive || !loaded || !inView || raf) return;
      raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => { raf = 0; if (alive) setReady(true); }); });
    };
    img.onload = () => { timer = window.setTimeout(() => { loaded = true; check(); }, INTRO_MS[kind]); };
    img.src = src;
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; check(); });
    io.observe(box);
    return () => { alive = false; io.disconnect(); cancelAnimationFrame(raf); clearTimeout(timer); img.onload = null; };
  }, [Fx, kind, src]);

  // keyboard focus on the Soma row (its button) lifts the veil
  useEffect(() => {
    const box = ref.current;
    const root = box?.closest<HTMLElement>('[data-feature]');
    if (!Fx || !box || !root) return undefined;
    const sync = () => {
      const a = document.activeElement;
      setLifted(!!a && root.contains(a) && a.matches(':focus-visible'));
    };
    const out = () => requestAnimationFrame(sync);
    root.addEventListener('focusin', sync);
    root.addEventListener('focusout', out);
    return () => { root.removeEventListener('focusin', sync); root.removeEventListener('focusout', out); };
  }, [Fx]);

  // leaving for a project's page: the veil leaves before the page transition's snapshot (the image underneath is what
  // grows into the cover, and a WebGL canvas drawn moments before made Chrome skip the transition now and then, even
  // hidden). It is unmounted on the click (plain clicks that stay in this tab), which also frees its WebGL context,
  // and comes back if no page change follows or the page returns from the back/forward cache.
  useEffect(() => {
    let timer = 0;
    const leave = () => { setGone(true); clearTimeout(timer); timer = window.setTimeout(() => setGone(false), 2500); };
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.origin !== location.origin || !a.pathname.startsWith('/projetos/')) return;
      leave();
    };
    const swap = (e: Event) => { if ((e as Event & { viewTransition?: unknown }).viewTransition) leave(); };
    const back = (e: PageTransitionEvent) => { if (e.persisted) { clearTimeout(timer); setGone(false); } };
    document.addEventListener('click', click);
    addEventListener('pageswap', swap);
    addEventListener('pageshow', back);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', click);
      removeEventListener('pageswap', swap);
      removeEventListener('pageshow', back);
    };
  }, []);

  const visible = ready && !lifted;
  const props: Record<string, unknown> | null = palette && kind && (kind === 'dither'
    ? {
        src, fit: 'cover', pattern: 'bayer', pixelSize: 3, levels: 2, palette: 'duotone',
        // a little darker than the screen, so its white prints as a light texture and the reveal reads as a hole
        inkColor: palette.accent, paperColor: palette.paper, contrast: 1.05, brightness: palette.dark ? -0.03 : -0.14,
        revealRadius: 150, softness: 0.55, linger: 0.9, rim: 0.06, rimColor: palette.rim, wander: false, clickBurst: false,
      }
    : {
        // two inks: the page's ink screens the whole image, persimmon only its darkest marks (the text)
        src, fit: 'cover', mode: 'duotone', shape: 'dot', cellSize: 8, angle: 45, dotScale: 0.9,
        inkColor: palette.accent, accentColor: palette.ink, paperColor: palette.paper, contrast: 1.15,
        brightness: palette.dark ? 0 : -0.08,
        misregistration: 0.25, roughness: 0.1,
        // on dark paper Halftone Reveal prints light as ink, so the image is inverted: the white screen stays paper
        invert: palette.dark, revealRadius: 170, softness: 0.6, linger: 0.9, wander: false, clickBurst: false, intro: false,
      });

  return (
    <div ref={ref} aria-hidden="true" data-fx={kind ?? undefined} className="absolute inset-0"
      style={{ opacity: visible ? 1 : 0, transition: `opacity ${lifted ? 200 : 450}ms ease`, pointerEvents: visible ? 'auto' : 'none' }}>
      {Fx && props && !gone && <Fx {...props} style={{ width: '100%', height: '100%' }} />}
    </div>
  );
}
