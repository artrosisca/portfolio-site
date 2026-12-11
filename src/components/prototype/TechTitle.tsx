// PROTOTYPE (G, 2026-12-10): React Bits' Tech Text over a section title of the home. The real <h2> stays in the page:
// assistive tech reads it, and it is what everyone sees on a phone, with reduced motion, or before this loads (the
// page loads it only on wide screens with a mouse and without reduced motion). Once the canvas has drawn the same
// words in the same place (same font, size, weight, tracking, colour, first letter and baseline), the h2's ink turns
// transparent under it. No sweep, no intro, no drag, no kick, no size labels (they ran into the eyebrow above): a
// letter reacts only while the mouse is over it. The
// canvas takes no pointer events; the h2 forwards its own pointer moves to it, so nothing around the title is
// blocked. It steps aside (the plain h2 comes back) while the TCC card (the bus loop) or the TCC map is on screen.
import { useEffect, useRef, useState } from 'react';
import TechText from './TechText';

type Fit = {
  left: number; top: number; width: number; height: number;
  size: number; weight: number; family: string; spacing: number; color: string; accent: string;
};

const ROOM = 40; // canvas around the letters, for the frame, its label and the specks

export default function TechTitle({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<Fit | null>(null);
  const [buses, setBuses] = useState(true); // until the observer has looked

  // where and how the h2 draws its words
  useEffect(() => {
    const box = ref.current?.closest<HTMLElement>('[data-tech-title]');
    const h2 = box?.querySelector('h2');
    const probe = document.createElement('canvas').getContext('2d') as (CanvasRenderingContext2D & { letterSpacing: string }) | null;
    if (!box || !h2 || !probe) return undefined;
    let alive = true;

    const measure = () => {
      if (!alive) return;
      const cs = getComputedStyle(h2);
      const range = document.createRange();
      range.selectNodeContents(h2);
      const rects = [...range.getClientRects()];
      // one line only: a title that wraps keeps the plain h2
      if (!rects.length || new Set(rects.map((r) => Math.round(r.bottom))).size !== 1) { setFit(null); return; }
      const size = parseFloat(cs.fontSize);
      const weight = parseInt(cs.fontWeight, 10) || 700;
      const spacing = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing) || 0;
      // the h2's baseline: an empty inline-block sits on it
      const mark = document.createElement('span');
      mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      h2.appendChild(mark);
      const baseline = mark.getBoundingClientRect().top;
      mark.remove();
      const origin = h2.getBoundingClientRect().left + parseFloat(cs.paddingLeft);
      probe.font = `${weight} ${size}px ${cs.fontFamily}`;
      probe.letterSpacing = `${spacing}px`;
      const m = probe.measureText(text);
      const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      // Tech Text fits the word in 90% of its box's width and 66% of its height, 5% in from the left, centred
      // vertically. A box this size keeps the word at the h2's own size; the offsets put its first letter and its
      // baseline exactly on the h2's (snapped to device pixels so the canvas is not resampled).
      const width = Math.ceil((inkW + ROOM) / 0.9) + 2;
      const height = Math.ceil(Math.max(inkH / 0.66, inkH + ROOM * 2)) + 2;
      const dpr = window.devicePixelRatio || 1;
      const snap = (v: number) => Math.round(v * dpr) / dpr;
      const host = box.getBoundingClientRect();
      const left = snap(origin - (width * 0.05 + m.actualBoundingBoxLeft)) - host.left;
      // Tech Text puts its baseline on a whole pixel (see TechText.tsx); the page draws the h2's on a device pixel
      const inside = Math.round((height - inkH) / 2 + m.actualBoundingBoxAscent);
      const top = snap(baseline) - inside - host.top;
      // colours from the wrapper: the h2's own colour is transparent while the canvas is on
      const own = getComputedStyle(box);
      const accent = own.getPropertyValue('--p-link').trim() || own.color;
      setFit({ left, top, width, height, size, weight, family: cs.fontFamily, spacing: spacing / size, color: own.color, accent });
    };

    // sections slide in once (section.pending → .shown, a translateY transition): measure again when that settles,
    // or the snapping above would be done on a moving title and land a pixel off
    const section = box.closest('section');
    const settled = (e: TransitionEvent) => { if (e.target === section && e.propertyName === 'transform') measure(); };
    section?.addEventListener('transitionend', settled);
    let ro: ResizeObserver | null = null;
    const start = () => {
      measure();
      ro = new ResizeObserver(measure);
      ro.observe(box);
    };
    if (document.fonts) document.fonts.ready.then(start, start); else start();
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    scheme.addEventListener('change', measure);
    const theme = new MutationObserver(measure);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // nothing moves alongside the buses (nor alongside the covers' loops)
    const watched = [
      ...document.querySelectorAll('[data-tcc]'),
      ...[...document.querySelectorAll('[data-loop]')].map((el) => el.closest('article') ?? el),
    ];
    const seen = new Set<Element>();
    const io = new IntersectionObserver((es) => {
      for (const e of es) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
      setBuses(seen.size > 0);
    });
    watched.forEach((el) => io.observe(el));
    if (!watched.length) setBuses(false);

    return () => {
      alive = false;
      ro?.disconnect();
      section?.removeEventListener('transitionend', settled);
      scheme.removeEventListener('change', measure);
      theme.disconnect();
      io.disconnect();
    };
  }, [text]);

  const live = fit !== null && !buses;

  // the h2's own pointer moves drive the canvas; its ink hides once the canvas has drawn, and comes back when it goes
  useEffect(() => {
    const box = ref.current?.closest<HTMLElement>('[data-tech-title]');
    const h2 = box?.querySelector('h2');
    const canvasBox = ref.current?.querySelector<HTMLElement>('.tech-text');
    if (!live || !box || !h2 || !canvasBox) return undefined;
    const forward = (type: string) => (e: PointerEvent) =>
      canvasBox.dispatchEvent(new PointerEvent(type, { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType, pointerId: e.pointerId }));
    const move = forward('pointermove');
    const leave = forward('pointerleave');
    h2.addEventListener('pointerenter', move);
    h2.addEventListener('pointermove', move);
    h2.addEventListener('pointerleave', leave);
    // Tech Text draws only once its title is in view: the h2 lets go of its ink on the first frame the canvas has some
    const canvas = canvasBox.querySelector('canvas');
    const pen = canvas?.getContext('2d');
    // one row through the middle of the word (the canvas centres it), read every few frames: a couple of reads in all
    const inked = () => {
      if (!canvas || !pen || canvas.width < 2) return false;
      const d = pen.getImageData(0, canvas.height >> 1, canvas.width, 1).data;
      for (let i = 3; i < d.length; i += 4) if (d[i]) return true;
      return false;
    };
    let raf = 0;
    let frames = 0;
    const check = () => {
      raf = 0;
      if (++frames % 6 === 2 && inked()) { box.setAttribute('data-tech-on', ''); return; }
      raf = requestAnimationFrame(check);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !raf && !box.hasAttribute('data-tech-on')) raf = requestAnimationFrame(check);
      else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
    });
    io.observe(box);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      box.removeAttribute('data-tech-on');
      h2.removeEventListener('pointerenter', move);
      h2.removeEventListener('pointermove', move);
      h2.removeEventListener('pointerleave', leave);
    };
  }, [live]);

  return (
    <div ref={ref} aria-hidden="true" className="tech-title pointer-events-none absolute"
      style={fit ? { left: fit.left, top: fit.top, width: fit.width, height: fit.height } : { display: 'none' }}>
      {live && (
        <TechText
          text={text}
          fontFamily={fit.family}
          fontWeight={fit.weight}
          fontSize={fit.size}
          letterSpacing={fit.spacing}
          color={fit.color}
          accentColor={fit.accent}
          align="left"
          reveal="letter"
          selection
          labels={false}
          specks={12}
          sweep={false}
          intro="none"
          draggable={false}
          clickKick={false}
          guides={false}
        />
      )}
    </div>
  );
}
