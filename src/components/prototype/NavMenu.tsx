// PROTOTYPE (G, 2026-12-09): the phone/tablet navigation menu, adapted from React Bits' "Staggered Menu"
// (https://reactbits.dev/components/staggered-menu, MIT + Commons Clause). Kept: coloured layers sliding in before
// the panel, the big staggered items with their numbers, the "Menu / Fechar" text roll and the + turning into ×.
// Changed for this site: the toggle lives in the page's own header (no logo or header of its own); the panel is
// portalled out of the header (its backdrop-filter would trap a fixed child) and slides in under it, so the same
// button closes it; the site's tokens and fonts; Portuguese labels; links + Currículo instead of "socials".
// Accessibility: aria-expanded/controls, focus goes into the panel and Tab cycles between the button and the
// panel's links, Esc closes and gives focus back, the page doesn't scroll behind it, and a closed panel is hidden
// and inert. Reduced motion: it opens and closes at once, no slides.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';

type Link = { label: string; href: string };
interface Props { items: Link[]; links: Link[] }

const ID = 'nav-menu-panel';

export default function NavMenu({ items, links }: Props) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false); // the panel is on screen (open, or still sliding out)
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [lines, setLines] = useState(['Menu', 'Fechar']);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const layers = useRef<HTMLDivElement>(null);
  const plusH = useRef<HTMLSpanElement>(null);
  const plusV = useRef<HTMLSpanElement>(null);
  const textInner = useRef<HTMLSpanElement>(null);
  const tl = useRef<gsap.core.Timeline | gsap.core.Tween | null>(null);
  const openRef = useRef(false);
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the panel goes to the variant's root (it carries the fonts), never inside the header
  useEffect(() => { setHost((btn.current?.closest('[data-a-root]') as HTMLElement | null) ?? document.body); }, []);

  const parts = () => {
    const p = panel.current!;
    return {
      p,
      pre: [...(layers.current?.children ?? [])] as HTMLElement[],
      labels: [...p.querySelectorAll<HTMLElement>('.nm-label')],
      nums: [...p.querySelectorAll<HTMLElement>('.nm-item')],
      extra: [...p.querySelectorAll<HTMLElement>('.nm-extra')],
    };
  };

  // closed state, set before the first paint of the portal
  useLayoutEffect(() => {
    if (!host || !panel.current) return;
    const { p, pre, labels, nums, extra } = parts();
    gsap.set([...pre, p], { xPercent: 100 });
    gsap.set(labels, { yPercent: 140, rotate: 10 });
    gsap.set(nums, { '--nm-num': 0 });
    gsap.set(extra, { y: 20, opacity: 0 });
    gsap.set(plusV.current, { rotate: 90 });
  }, [host]);

  const roll = (opening: boolean) => {
    const from = opening ? 'Menu' : 'Fechar', to = opening ? 'Fechar' : 'Menu';
    const seq = [from, to, from, to];
    setLines(seq);
    const inner = textInner.current;
    if (!inner) return;
    gsap.killTweensOf(inner);
    if (reduce()) { gsap.set(inner, { yPercent: -75 }); return; }
    gsap.fromTo(inner, { yPercent: 0 }, { yPercent: -75, duration: 0.5 + seq.length * 0.07, ease: 'power4.out' });
  };

  const icon = (opening: boolean) => {
    const d = reduce() ? 0 : opening ? 0.5 : 0.35;
    gsap.to(plusH.current, { rotate: opening ? 45 : 0, duration: d, ease: 'power4.out' });
    gsap.to(plusV.current, { rotate: opening ? -45 : 90, duration: d, ease: 'power4.out' });
  };

  const playOpen = () => {
    const { p, pre, labels, nums, extra } = parts();
    tl.current?.kill();
    if (reduce()) {
      gsap.set([...pre, p], { xPercent: 0 });
      gsap.set(labels, { yPercent: 0, rotate: 0 });
      gsap.set(nums, { '--nm-num': 1 });
      gsap.set(extra, { y: 0, opacity: 1 });
      return;
    }
    gsap.set(labels, { yPercent: 140, rotate: 10 });
    gsap.set(nums, { '--nm-num': 0 });
    gsap.set(extra, { y: 20, opacity: 0 });
    const t = gsap.timeline();
    pre.forEach((el, i) => t.fromTo(el, { xPercent: 100 }, { xPercent: 0, duration: 0.5, ease: 'power4.out' }, i * 0.07));
    const at = (pre.length - 1) * 0.07 + 0.08;
    t.fromTo(p, { xPercent: 100 }, { xPercent: 0, duration: 0.65, ease: 'power4.out' }, at);
    t.to(labels, { yPercent: 0, rotate: 0, duration: 1, ease: 'power4.out', stagger: 0.1 }, at + 0.1);
    t.to(nums, { '--nm-num': 1, duration: 0.6, ease: 'power2.out', stagger: 0.08 }, at + 0.2);
    t.to(extra, { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.08 }, at + 0.26);
    tl.current = t;
  };

  const playClose = (done: () => void) => {
    const { p, pre } = parts();
    tl.current?.kill();
    if (reduce()) { gsap.set([...pre, p], { xPercent: 100 }); done(); return; }
    tl.current = gsap.to([...pre, p], { xPercent: 100, duration: 0.32, ease: 'power3.in', onComplete: done });
  };

  const setOpenState = useCallback((next: boolean, focusBack = false) => {
    if (openRef.current === next) return;
    openRef.current = next;
    setOpen(next);
    roll(next); icon(next);
    if (next) {
      setShown(true);
      document.documentElement.style.overflow = 'hidden';
      // the panel is visible on the next frame: then the first link takes focus
      requestAnimationFrame(() => { playOpen(); panel.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true }); });
    } else {
      document.documentElement.style.overflow = '';
      playClose(() => { if (!openRef.current) setShown(false); });
      if (focusBack) btn.current?.focus({ preventScroll: true });
    }
  }, []);

  // Esc, Tab cycling, a click away and a jump to a wide screen (the button is gone there) close it
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); setOpenState(false, true); return; }
      if (e.key !== 'Tab' || !panel.current || !btn.current) return;
      const ring = [btn.current, ...panel.current.querySelectorAll<HTMLElement>('a')];
      const i = ring.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      ring[(i + (e.shiftKey ? -1 : 1) + ring.length) % ring.length].focus();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !btn.current?.contains(t)) setOpenState(false);
    };
    const wide = matchMedia('(min-width: 768px)');
    const onWide = () => { if (wide.matches) setOpenState(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    wide.addEventListener('change', onWide);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
      wide.removeEventListener('change', onWide);
    };
  }, [open, setOpenState]);

  useEffect(() => () => { document.documentElement.style.overflow = ''; }, []);

  const panelEl = host && createPortal(
    <div className="nm-scope" data-open={open || undefined} style={{ visibility: shown ? 'visible' : 'hidden' }} inert={!open || undefined}>
      <div ref={layers} className="nm-layers" aria-hidden="true">
        <div style={{ background: 'color-mix(in srgb, var(--p-accent) 30%, var(--p-bg))' }} />
        <div style={{ background: 'var(--p-accent)' }} />
      </div>
      <div ref={panel} id={ID} className="nm-panel">
        <nav aria-label="Seções da página">
          <ol className="nm-list">
            {items.map((it, i) => (
              <li key={it.href} className="nm-wrap">
                <a className="nm-item" href={it.href} data-n={String(i + 1).padStart(2, '0')} onClick={() => setOpenState(false)}>
                  <span className="nm-label">{it.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="nm-links">
          <p className="nm-extra nm-title">Links</p>
          <ul>
            {links.map((l) => (
              <li key={l.href} className="nm-extra"><a href={l.href} onClick={() => setOpenState(false)}>{l.label}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <style>{CSS}</style>
    </div>,
    host,
  );

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="nm-toggle"
        aria-expanded={open}
        aria-controls={ID}
        aria-label={open ? 'Fechar menu' : 'Abrir menu'}
        onClick={() => setOpenState(!openRef.current)}
      >
        <span className="nm-roll" aria-hidden="true">
          <span ref={textInner} className="nm-roll-inner">{lines.map((l, i) => <span key={i}>{l}</span>)}</span>
        </span>
        <span className="nm-icon" aria-hidden="true">
          <span ref={plusH} />
          <span ref={plusV} />
        </span>
      </button>
      {panelEl}
      <style>{TOGGLE_CSS}</style>
    </>
  );
}

const TOGGLE_CSS = `
.nm-toggle { display: inline-flex; min-height: 2.5rem; align-items: center; gap: .55rem; border-radius: .375rem; padding: 0 .75rem;
  box-shadow: inset 0 0 0 1px var(--p-line); background: transparent; color: var(--p-fg); font: inherit; font-weight: 500; cursor: pointer; }
.nm-toggle:focus-visible { outline: 2px solid var(--p-link); outline-offset: 2px; }
.nm-roll { position: relative; display: inline-block; height: 1.15em; overflow: hidden; line-height: 1.15; }
.nm-roll-inner { display: flex; flex-direction: column; }
.nm-roll-inner > span { display: block; height: 1.15em; }
.nm-icon { position: relative; width: 13px; height: 13px; flex: none; }
.nm-icon > span { position: absolute; left: 0; top: 50%; width: 100%; height: 2px; margin-top: -1px; border-radius: 2px; background: currentColor; }
`;

const CSS = `
.nm-scope { position: fixed; inset: 0; z-index: 30; pointer-events: none; }
.nm-scope[data-open] { pointer-events: auto; }
.nm-layers, .nm-panel { position: absolute; top: 0; right: 0; bottom: 0; width: 100%; }
@media (min-width: 640px) { .nm-layers, .nm-panel { width: min(100%, 26rem); } }
.nm-layers > div { position: absolute; inset: 0; }
.nm-panel { display: flex; flex-direction: column; gap: 2rem; overflow-y: auto; padding: 6.5rem 1.5rem 2rem; background: var(--p-bg); color: var(--p-fg); }
.nm-list { display: flex; flex-direction: column; gap: .35rem; margin: 0; padding: 0; list-style: none; }
.nm-wrap { overflow: hidden; line-height: 1; }
.nm-item { position: relative; display: inline-block; padding: .08em 1.6em .08em 0; color: inherit; text-decoration: none;
  font-family: var(--p-display); font-weight: 700; font-size: clamp(2rem, 9vw, 3.25rem); letter-spacing: -.02em; text-transform: uppercase; line-height: 1; }
.nm-item::after { content: attr(data-n); position: absolute; top: .2em; right: 0; font-family: var(--p-body); font-size: 14px; font-weight: 500;
  letter-spacing: 0; color: var(--p-link); opacity: var(--nm-num, 1); }
.nm-label { display: inline-block; transform-origin: 50% 100%; will-change: transform; }
.nm-item:hover, .nm-item:focus-visible { color: var(--p-link); outline: none; }
.nm-item:focus-visible .nm-label { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; }
.nm-links { margin-top: auto; border-top: 1px solid var(--p-line); padding-top: 1.25rem; }
.nm-title { margin: 0 0 .5rem; font-size: 13px; font-weight: 500; color: var(--p-link); }
.nm-links ul { display: flex; flex-wrap: wrap; gap: .25rem 1.25rem; margin: 0; padding: 0; list-style: none; }
.nm-links a { display: inline-flex; min-height: 2.5rem; align-items: center; color: inherit; font-size: 1.05rem; font-weight: 500; text-decoration: none; }
.nm-links a:hover, .nm-links a:focus-visible { color: var(--p-link); }
.nm-links a:focus-visible { outline: 2px solid var(--p-link); outline-offset: 2px; border-radius: 4px; }
`;
