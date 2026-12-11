// The mouse effect over the home: the window to the other theme (ThemeLens), a square on Magic UI Smooth Cursor's
// spring that shows the page in the other theme and closes around links and buttons with corner brackets.
// - Only on a wide screen with a mouse, without reduced motion or forced colours (client:media, re-checked here, so
//   it goes away if that changes mid-visit): elsewhere the normal cursor and nothing else. Its code is downloaded
//   only there.
// - The window is aria-hidden, takes no pointer events and keeps the system cursor; keyboard focus rings are untouched.
// - 2026-12-11 cleanup (Arthur): the other modes (?cursor=crosshair, React Bits' Crosshair; ?cursor=smooth, Magic UI's
//   Smooth Cursor arrow) were tests nobody uses and left the project.
import { useEffect, useState, type ComponentType } from 'react';

const WANTED = '(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)';

export default function CursorFx() {
  const [on, setOn] = useState(false);
  const [Lens, setLens] = useState<ComponentType | null>(null);

  useEffect(() => {
    let alive = true;
    import('./ThemeLens').then((m) => { if (alive) setLens(() => m.default); });
    const wanted = matchMedia(WANTED);
    const sync = () => setOn(wanted.matches);
    sync();
    wanted.addEventListener('change', sync);
    return () => {
      alive = false;
      wanted.removeEventListener('change', sync);
    };
  }, []);

  return on && Lens ? <Lens /> : null;
}
