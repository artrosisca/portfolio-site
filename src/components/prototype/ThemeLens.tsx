// PROTOTYPE (G, round 15, 2026-12-10, Arthur's idea): the cursor's window to the other theme. A square follows the
// mouse on Magic UI Smooth Cursor's spring (stiffness 400, damping 45, mass 1) and shows, inside it, the same page in
// the other theme, with that theme's real colours (not an inversion): a copy of the page in the other theme's tokens
// (.tw-light / .tw-dark in prototype.css), lined up with the page and kept in step with the scroll and with the
// page's own changes (sections fading in, the lit nav link). Over a link or a button it closes around it, with
// persimmon corner brackets (the Crosshair's way of showing what is clickable).
// - Light: the copy is made once, when the page is idle, as static DOM (no scripts, islands, canvases or videos; the
//   bus loop's still in the other theme), inert and aria-hidden. The window is a small box, so only its own area is
//   painted, and its loop sleeps whenever nothing moves.
// - The hero's cubes come along: a second HeroCubes inside the copy, in the other theme's tokens, moved by the same
//   mouse; it only draws while the window is over the hero (its own visibility check).
// - It steps aside ([data-lens-off]) over what already answers the mouse (the Tech Text titles, the Soma veil, the bus
//   loop), while the buses play (nothing moves with the buses), and from a key press until the mouse moves again.
// - Round 89 (2026-12-11, Arthur: the window and the covers' notes should read as one thing, scrolling too): a note
//   that is a card (data-lens-reveal="card") is framed edge to edge, with no margin of the picture around it; and
//   while the window holds on something, it moves with it when the page scrolls (only its own approach springs), so
//   it never trails behind the card it frames, with the smooth scroll or without.
// - The system cursor is never hidden and nothing here takes pointer events. CursorFx loads this only on wide
//   screens with a mouse, without reduced motion and without forced colours.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import HeroCubes from './HeroCubes';

const STIFFNESS = 400, DAMPING = 45, MASS = 1; // Magic UI Smooth Cursor's spring
const SIZE = 156; // free square window (px)
const WIDE_W = 280, WIDE_H = 186; // wider viewfinder over [data-lens-wide] (TCC map)
const PAD = 6; // around a link or a button
const REVEAL_PAD_X = 22, REVEAL_PAD_Y = 18; // balanced breathing room on all 4 sides of [data-lens-reveal] blocks
const CARD_PAD = 0; // a card (data-lens-reveal="card") is framed by its own edges
const PROX = 12; // extra proximity margin so approaching a hidden block smoothly expands to frame it in full
const MAX_W = 1120, MAX_H = 260; // bigger targets (a whole picture) keep the free window
const TARGETS = 'a[href], button, summary, [role="button"], label';
const SKIP = 'script, style, noscript, template, link, iframe, canvas, video, audio, astro-island, source, [data-fnav]';

type Theme = 'light' | 'dark';
type Spring = { x: number; v: number; to: number };
const spring = (): Spring => ({ x: 0, v: 0, to: 0 });
const advance = (s: Spring, dt: number) => {
  for (let t = dt; t > 0; t -= 0.004) {
    const h = Math.min(t, 0.004);
    s.v += ((-STIFFNESS * (s.x - s.to) - DAMPING * s.v) / MASS) * h;
    s.x += s.v * h;
  }
};
const still = (s: Spring) => Math.abs(s.x - s.to) < 0.05 && Math.abs(s.v) < 0.5;
const snap = (s: Spring) => { s.x = s.to; s.v = 0; };
const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};
const darkFile = (u: string) => u.replace(/(-dark)?\.(\w+)$/, '-dark.$2');
const lightFile = (u: string) => u.replace(/-dark\.(\w+)$/, '.$1');

export default function ThemeLens() {
  const boxRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [slots, setSlots] = useState<{ el: Element; variant: 'hero' | 'closing' }[]>([]);
  const [other, setOther] = useState<Theme>(() => (isDark() ? 'light' : 'dark'));
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-home]');
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!root || !box || !inner) return undefined;
    let alive = true;
    let copy: HTMLElement | null = null;
    let pairs = new Map<Element, Element>();
    let stickies: { real: Element; twin: HTMLElement; offset: number }[] = [];
    let reveals: HTMLElement[] = [];
    const X = spring(), Y = spring(), W = spring(), H = spring();
    let px = 0, py = 0, inside = false, keyboard = false, off = false, pressed = false, wide = false;
    let locked: Element | null = null;
    let held: { el: Element; x: number; y: number } | null = null; // where the held target was on the last frame
    let shown = false, hiddenAt = 0, raf = 0, last = 0, scrolled = false;

    // ---- the copy of the page --------------------------------------------------------------------------------
    const theme = (): Theme => (isDark() ? 'light' : 'dark');
    const paint = (t: Theme) => {
      box.classList.toggle('tw-light', t === 'light');
      box.classList.toggle('tw-dark', t === 'dark');
      copy?.querySelectorAll<HTMLImageElement>('[data-loop][data-themed] img[data-loop-still]').forEach((img) => {
        img.src = t === 'dark' ? darkFile(img.getAttribute('src')!) : lightFile(img.getAttribute('src')!);
      });
      copy?.querySelectorAll<HTMLElement>('[data-loop][data-themed]').forEach((el) => el.style.setProperty('--loop-bg', t === 'dark' ? '#0b0e14' : '#f2f0eb'));
    };
    const measure = () => {
      if (!copy) return;
      copy.style.width = `${root.offsetWidth}px`;
      const top = copy.getBoundingClientRect().top;
      stickies.forEach((s) => { s.twin.style.transform = ''; s.offset = s.twin.getBoundingClientRect().top - top; });
    };
    const build = () => {
      if (!alive) return;
      // copied into a document with no window, so nothing in it loads or runs until it is in the page
      const doc = document.implementation.createHTMLDocument('');
      const twin = doc.importNode(root, true);
      // pair the page's elements with the copy's while both have the same shape, to carry later changes over
      pairs = new Map([[root, twin]]);
      const a = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
      const b = doc.createTreeWalker(twin, NodeFilter.SHOW_ELEMENT);
      for (let x = a.nextNode(), y = b.nextNode(); x && y; x = a.nextNode(), y = b.nextNode()) pairs.set(x as Element, y as Element);
      const sticky = [...root.querySelectorAll('.sticky')].map((real) => ({ real, twin: pairs.get(real) as HTMLElement }));
      twin.querySelectorAll(SKIP).forEach((el) => el.remove());
      [twin, ...twin.querySelectorAll('[id]')].forEach((el) => el.removeAttribute('id'));
      twin.querySelectorAll('[data-astro-transition-scope]').forEach((el) => el.removeAttribute('data-astro-transition-scope'));
      twin.querySelectorAll('[data-tech-on]').forEach((el) => el.removeAttribute('data-tech-on'));
      twin.querySelectorAll<HTMLImageElement>('img').forEach((img) => { img.loading = 'eager'; });
      twin.setAttribute('data-lens-copy', '');
      twin.classList.add('tw-copy');
      copy = document.adoptNode(twin);
      inner.replaceChildren(copy);
      stickies = sticky.filter((s) => s.twin?.isConnected).map((s) => ({ ...s, offset: 0 }));
      reveals = [...root.querySelectorAll<HTMLElement>('[data-lens-reveal]')];
      paint(theme());
      measure();
      wake();
      // the copy's cubes (hero + closing) in a later idle moment, so the two costs never add up in one task
      later(() => {
        if (!alive || !copy) return;
        const found = [...copy.querySelectorAll<HTMLElement>('[data-tw-cubes]')].map((el) => ({
          el,
          variant: (el.dataset.twCubes === 'closing' ? 'closing' : 'hero') as 'hero' | 'closing',
        }));
        setSlots(found);
      });
    };
    const idle = (window as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const ids: number[] = [];
    const later = (f: () => void) => ids.push(idle ? idle(f, { timeout: 1500 }) : window.setTimeout(f, 300));
    later(build);

    // the page's own changes: classes (reveal, the lit nav link), hidden, open
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        const twin = pairs.get(r.target as Element);
        if (!twin || !r.attributeName || twin === copy) continue;
        const v = (r.target as Element).getAttribute(r.attributeName);
        if (v === null) twin.removeAttribute(r.attributeName); else twin.setAttribute(r.attributeName, v);
      }
      wake();
    });
    mo.observe(root, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'aria-current'] });
    const ro = new ResizeObserver(() => { measure(); wake(); });
    ro.observe(root);

    // ---- where the window goes -------------------------------------------------------------------------------
    // Continuous spatial discovery: anything inside the square shows immediately, and whenever the free square
    // overlaps or approaches a [data-lens-reveal] block, it smoothly expands to frame the entire block unclipped.
    const findReveal = (): HTMLElement | null => {
      const half = SIZE / 2 + PROX;
      const l = px - half, r = px + half, t = py - half, b = py + half;
      let best: HTMLElement | null = null;
      let bestDist = Infinity;
      for (const el of reveals) {
        const rc = el.getBoundingClientRect();
        if (rc.width <= 0 || rc.height <= 0 || rc.width > MAX_W || rc.height > MAX_H) continue;
        if (rc.right < l || rc.left > r || rc.bottom < t || rc.top > b) continue;
        const cx = rc.left + rc.width / 2, cy = rc.top + rc.height / 2;
        const d = Math.hypot(px - cx, py - cy);
        if (d < bestDist) { bestDist = d; best = el; }
      }
      return best;
    };
    const aim = (t: Element | null) => {
      off = !t || !!t.closest('[data-lens-off]');
      if (off) { locked = null; wide = false; return; }
      const hit = t?.closest(TARGETS) ?? null;
      const r = hit?.getBoundingClientRect();
      const targetLock = hit && r && r.width > 0 && r.width <= MAX_W && r.height <= MAX_H ? hit : null;
      locked = targetLock ?? findReveal();
      wide = !locked && !!t?.closest('[data-lens-wide]');
    };
    const goal = () => {
      const squeeze = pressed ? 6 : 0;
      if (locked) {
        const r = locked.getBoundingClientRect();
        const rev = locked.getAttribute('data-lens-reveal');
        const pxPad = rev === 'card' ? CARD_PAD : rev !== null ? REVEAL_PAD_X : PAD;
        const pyPad = rev === 'card' ? CARD_PAD : rev !== null ? REVEAL_PAD_Y : PAD;
        X.to = r.left - pxPad + squeeze / 2; Y.to = r.top - pyPad + squeeze / 2;
        W.to = r.width + pxPad * 2 - squeeze; H.to = r.height + pyPad * 2 - squeeze;
      } else {
        const w = (wide ? WIDE_W : SIZE) - squeeze;
        const h = (wide ? WIDE_H : SIZE) - squeeze;
        X.to = px - w / 2; Y.to = py - h / 2;
        W.to = w; H.to = h;
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive || !copy) return;
      const dt = last ? Math.min(0.034, (now - last) / 1000) : 1 / 60;
      last = now;
      if (scrolled) { scrolled = false; if (inside) aim(document.elementFromPoint(px, py)); }
      const want = inside && !off && !keyboard;
      // coming back after a while: start where the mouse is, not where the window was
      if (want && !shown && now - hiddenAt > 120) { goal(); [X, Y, W, H].forEach(snap); }
      if (want !== shown) { shown = want; if (!want) hiddenAt = now; box.classList.toggle('is-on', want); }
      box.classList.toggle('is-hot', !!locked);
      // held on the same target as on the last frame: the window moves with it (scroll, layout), rigidly; the spring
      // only carries the approach
      if (locked) {
        const lr = locked.getBoundingClientRect();
        if (held && held.el === locked) { X.x += lr.left - held.x; Y.x += lr.top - held.y; }
        held = { el: locked, x: lr.left, y: lr.top };
      } else held = null;
      goal();
      [X, Y, W, H].forEach((s) => advance(s, dt));
      // reads, then writes
      const r = root.getBoundingClientRect();
      const tops = stickies.map((s) => s.real.getBoundingClientRect().top);
      box.style.transform = `translate3d(${X.x}px, ${Y.x}px, 0)`;
      box.style.width = `${Math.max(0, W.x)}px`;
      box.style.height = `${Math.max(0, H.x)}px`;
      inner.style.transform = `translate3d(${r.left - X.x}px, ${r.top - Y.x}px, 0)`;
      stickies.forEach((s, i) => { s.twin.style.transform = `translate3d(0, ${tops[i] - (r.top + s.offset)}px, 0)`; });
      if (![X, Y, W, H].every(still)) wake();
      else last = 0;
    };
    function wake() { if (!raf) raf = requestAnimationFrame(frame); }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') { inside = false; wake(); return; }
      px = e.clientX; py = e.clientY; inside = true; keyboard = false;
      aim(e.target as Element | null);
      wake();
    };
    const onLeave = () => { inside = false; wake(); };
    const onDown = () => { pressed = true; wake(); };
    const onUp = () => { pressed = false; wake(); };
    const onKey = (e: KeyboardEvent) => { if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) { keyboard = true; wake(); } };
    const onScroll = () => { scrolled = true; wake(); };
    // the smooth scroll moves the page inside its own frame callback, which can come after this window's: follow it
    // right there, so the window and the page are painted with the same scroll
    const onSmooth = () => { scrolled = true; if (raf) { cancelAnimationFrame(raf); raf = 0; } frame(performance.now()); };
    const onTheme = () => { const t = theme(); setOther(t); paint(t); };
    // leaving for a project's page: the copy's cubes (a WebGL canvas) go on the click, as the Soma veil does (a canvas
    // drawn moments before the page transition's snapshot can make Chrome skip it), and come back if no page change
    // follows; on the page swap the window itself goes at once
    let timer = 0;
    const leave = () => { setLeaving(true); clearTimeout(timer); timer = window.setTimeout(() => setLeaving(false), 2500); };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (a && a.target !== '_blank' && a.origin === location.origin && (a.pathname.startsWith('/projetos/') || a.pathname.startsWith('/en/projects/'))) leave();
    };
    const onSwap = () => { leave(); box.classList.add('is-snap'); box.classList.remove('is-on'); shown = false; inside = false; };
    const onShow = (e: PageTransitionEvent) => { box.classList.remove('is-snap'); if (e.persisted) { clearTimeout(timer); setLeaving(false); } };
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    const themeAttr = new MutationObserver(onTheme);
    themeAttr.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    scheme.addEventListener('change', onTheme);
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerdown', onDown, { passive: true });
    addEventListener('pointerup', onUp, { passive: true });
    addEventListener('keydown', onKey);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('smoothscroll', onSmooth);
    addEventListener('blur', onLeave);
    addEventListener('pageswap', onSwap);
    addEventListener('pageshow', onShow);
    document.addEventListener('click', onClick);
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      alive = false;
      ids.forEach((id) => (idle ? (window as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(id) : clearTimeout(id)));
      cancelAnimationFrame(raf);
      mo.disconnect(); ro.disconnect(); themeAttr.disconnect();
      scheme.removeEventListener('change', onTheme);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerdown', onDown);
      removeEventListener('pointerup', onUp);
      removeEventListener('keydown', onKey);
      removeEventListener('scroll', onScroll);
      removeEventListener('smoothscroll', onSmooth);
      removeEventListener('blur', onLeave);
      removeEventListener('pageswap', onSwap);
      removeEventListener('pageshow', onShow);
      document.removeEventListener('click', onClick);
      clearTimeout(timer);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      inner.replaceChildren();
      setSlots([]);
    };
  }, []);

  // in <body>, outside the page's root: the copy is never part of the page it copies. While leaving for a project's
  // page, the whole window is out of the page.
  return createPortal(
    <div ref={boxRef} className="tw-lens" aria-hidden="true" inert hidden={leaving}>
      <div ref={innerRef} />
      <span className="tw-corner tl" /><span className="tw-corner tr" /><span className="tw-corner bl" /><span className="tw-corner br" />
      {!leaving && slots.map((s) => createPortal(<HeroCubes key={`${s.variant}-${other}`} variant={s.variant} />, s.el))}
    </div>,
    document.body,
  );
}
