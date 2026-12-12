// PROTOTYPE (G): React Bits' Cubes as a quiet field behind the whole hero (round 15, 2026-12-10: it fills the first
// screen, square cells of CELL px; it was a square beside the name). The page loads this island only on wide screens
// with a mouse and without reduced motion (client:media), and it re-checks that here. No auto animation, no intro, no
// ripple: the cubes only lean towards the mouse when it passes near them. The system cursor is never hidden (the
// field takes no pointer events). Faces sit a shade off the page's background and the edges are a firm line
// (--p-cube-face, --p-cube-edge, read where it is mounted), so it follows the theme; the cursor's window (ThemeLens)
// mounts a second one inside its copy of the page, in the other theme's tokens, and the same mouse moves both alike.
// It holds still while the TCC map or the bus loop is on screen.
import { useEffect, useRef, useState } from 'react';
import Cubes from './Cubes';

const WANTED = '(pointer: fine) and (prefers-reduced-motion: no-preference)';

interface Props {
  variant?: 'hero' | 'closing';
}

export default function HeroCubes({ variant = 'hero' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [ok, setOk] = useState(false);
  const [paused, setPaused] = useState(false);
  const [colors, setColors] = useState({ face: '#eeedea', edge: '#aeaeb8', accent: '#ff5c34' });
  const closing = variant === 'closing';

  useEffect(() => {
    const mq = matchMedia(WANTED);
    const sync = () => setOk(mq.matches);
    sync();
    mq.addEventListener('change', sync);

    const read = () => {
      const cs = getComputedStyle(ref.current ?? document.documentElement);
      const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
      setColors({
        face: v('--p-cube-face', '#eeedea'),
        edge: v('--p-cube-edge', '#aeaeb8'),
        accent: v('--p-accent', '#ff5c34'),
      });
    };
    read();
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    scheme.addEventListener('change', read);
    const theme = new MutationObserver(read);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // pause only if the full TCC scrollytelling map is on screen
    const seen = new Set<Element>();
    const io = new IntersectionObserver((es) => {
      for (const e of es) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
      setPaused(seen.size > 0);
    });
    document.querySelectorAll('[data-tcc]').forEach((el) => io.observe(el));

    return () => {
      mq.removeEventListener('change', sync);
      scheme.removeEventListener('change', read);
      theme.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className="h-full w-full" aria-hidden="true">
      {ok && (
        <Cubes
          cell={closing ? 84 : 92}
          gap={0.16}
          faceColor={colors.face}
          edgeColor={colors.edge}
          edgeWidth={closing ? 1.6 : 1.55}
          shading={closing ? 0.88 : 0.82}
          maxAngle={closing ? 48 : 44}
          radius={closing ? 2.8 : 2.5}
          speed={0.9}
          bounce={closing ? 0.45 : 0.4}
          brush={closing ? 0.72 : 0.65}
          perspective={0}
          autoAnimate={false}
          rippleOnClick
          rippleColor={colors.accent}
          rippleSpeed={1.35}
          intro={false}
          paused={paused}
          dpr={1.5}
        />
      )}
    </div>
  );
}
