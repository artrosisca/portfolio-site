// PROTOTYPE (G, 2026-12-10, tests for Arthur): the mouse effect over the whole home.
// - Default (round 15): the window to the other theme (ThemeLens), a square on Magic UI Smooth Cursor's spring that
//   shows the page in the other theme and closes around links and buttons with corner brackets.
// - ?cursor=crosshair (round 14's default; Arthur didn't like it over the whole page): React Bits' Crosshair on a
//   fixed, screen-sized layer, thin persimmon lines and corner brackets on links and buttons.
// - ?cursor=smooth: Magic UI's Smooth Cursor, an arrow in the site's colours on a spring, a little bigger over links.
// - Only on a wide screen with a mouse, without reduced motion or forced colours (client:media, re-checked here):
//   elsewhere the normal cursor and nothing else. Only the chosen effect's code is downloaded (motion only comes with
//   ?cursor=smooth).
// - Every layer is aria-hidden and takes no pointer events. The window and the crosshair keep the system cursor; the
//   smooth cursor hides it, but it comes back over text fields, and keyboard focus rings are untouched.
import { useEffect, useState, type ComponentType, type ReactNode } from 'react';

const WANTED = '(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)';
const TARGETS = 'a:not(h1 a, h2 a, h3 a), button:not(h3 button), summary';
const HOT = 'a, button, summary, [role="button"], label';
const FIELD = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';
const FALLBACK = '#c03a14a6';

type Kind = 'lens' | 'crosshair' | 'smooth';
type Smooth = ComponentType<{ cursor?: ReactNode }>;
type Cross = ComponentType<Record<string, unknown>>;
const pick = (): Kind => {
  const k = new URLSearchParams(location.search).get('cursor');
  return k === 'smooth' || k === 'crosshair' ? k : 'lens';
};

// the site's arrow (Magic UI's shape): persimmon, outlined in the page colour
const Arrow = () => (
  <svg className="sc-arrow" width={25} height={27} viewBox="0 0 50 54" fill="none" aria-hidden="true">
    <path d="M42.6817 41.1495L27.5103 6.79925C26.7269 5.02557 24.2082 5.02558 23.3927 6.79925L7.59814 41.1495C6.75833 42.9759 8.52712 44.8902 10.4125 44.1954L24.3757 39.0496C24.8829 38.8627 25.4385 38.8627 25.9422 39.0496L39.8121 44.1954C41.6849 44.8902 43.4884 42.9759 42.6817 41.1495Z" fill="var(--p-accent)" />
    <path d="M43.7146 40.6933L28.5431 6.34306C27.3556 3.65428 23.5772 3.69516 22.3668 6.32755L6.57226 40.6778C5.3134 43.4156 7.97238 46.298 10.803 45.2549L24.7662 40.109C25.0221 40.0147 25.2999 40.0156 25.5494 40.1082L39.4193 45.254C42.2261 46.2953 44.9254 43.4347 43.7146 40.6933Z" stroke="var(--p-bg)" strokeWidth={2.25825} />
  </svg>
);

export default function CursorFx() {
  const [kind, setKind] = useState<Kind | null>(null);
  const [on, setOn] = useState(false);
  const [Comp, setComp] = useState<Smooth | Cross | null>(null);
  const [color, setColor] = useState(FALLBACK);

  useEffect(() => {
    const k = pick();
    setKind(k);
    let alive = true;
    (k === 'smooth' ? import('./SmoothCursor').then((m) => m.SmoothCursor)
      : k === 'crosshair' ? import('./Crosshair').then((m) => m.default)
      : import('./ThemeLens').then((m) => m.default))
      .then((c) => { if (alive) setComp(() => c as Smooth | Cross); });

    const wanted = matchMedia(WANTED);
    const sync = () => setOn(wanted.matches);
    sync();
    wanted.addEventListener('change', sync);

    const read = () => setColor(getComputedStyle(document.documentElement).getPropertyValue('--p-crosshair').trim() || FALLBACK);
    read();
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    scheme.addEventListener('change', read);
    const theme = new MutationObserver(read);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      alive = false;
      wanted.removeEventListener('change', sync);
      scheme.removeEventListener('change', read);
      theme.disconnect();
    };
  }, []);

  // the smooth cursor: hide the system one everywhere but text fields; grow over links and buttons
  useEffect(() => {
    if (kind !== 'smooth' || !on || !Comp) return undefined;
    const html = document.documentElement;
    html.classList.add('smooth-cursor');
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null;
      html.classList.toggle('sc-field', !!t?.closest?.(FIELD));
      html.classList.toggle('sc-hot', !!t?.closest?.(HOT));
    };
    addEventListener('pointerover', over, { passive: true });
    return () => {
      removeEventListener('pointerover', over);
      html.classList.remove('smooth-cursor', 'sc-field', 'sc-hot');
    };
  }, [kind, on, Comp]);

  if (!on || !Comp || !kind) return null;
  if (kind === 'lens') { const L = Comp as ComponentType; return <L />; }
  if (kind === 'smooth') {
    const S = Comp as Smooth;
    return <div aria-hidden="true" className="sc-layer"><S cursor={<Arrow />} /></div>;
  }
  const C = Comp as Cross;
  return (
    <C
      color={color}
      thickness={1}
      opacity={1}
      gap={12}
      fade={0.8}
      smoothing={0.25}
      showCoordinates={false}
      targetEffect="lock"
      targetSelector={TARGETS}
      clickPulse
      hideCursor={false}
    />
  );
}
