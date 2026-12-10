// PROTOTYPE: soft waves in a low band behind Contato's e-mail and buttons (2026-12-09). A React island loaded with
// client:visible. Colours come from the page's own tokens, leaning on the persimmon accent: --p-link for the depth,
// --p-accent for the waves, --p-surface for the crests; they follow the theme. Light-mode ink, no grain, slow and
// low. A click on the band (not on a link or a button) raises a swell. GradientWaves already pauses off screen and
// holds a still frame with prefers-reduced-motion; it also stops while the TCC map or the bus loop is on screen.
import { useEffect, useRef, useState } from 'react';
import GradientWaves from './GradientWaves';

type Colors = { link: string; accent: string; surface: string };

export default function ContactWaves() {
  const ref = useRef<HTMLDivElement>(null);
  const [colors, setColors] = useState<Colors | null>(null);
  // the effect's camera is a wide-angle lens: on a long, low band (desktop) the sides would look into the fog and the
  // waves would bunch in the middle. A zoom taken from the band's shape keeps them end to end; a phone's band stays at 1.
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => {
      const { width, height } = el.getBoundingClientRect();
      if (height > 0) setZoom(Math.round(Math.min(2.2, Math.max(1, width / height / 2.4)) * 20) / 20);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const read = () => {
      const cs = getComputedStyle(ref.current ?? document.documentElement);
      const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
      setColors({ link: v('--p-link', '#c03a14'), accent: v('--p-accent', '#ff5c34'), surface: v('--p-surface', '#ffffff') });
    };
    read();
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    scheme.addEventListener('change', read);
    const theme = new MutationObserver(read);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { scheme.removeEventListener('change', read); theme.disconnect(); };
  }, []);
  return (
    <div ref={ref} className="h-full w-full" aria-hidden="true">
      {colors && (
        <GradientWaves
          lightMode
          horizonColor={colors.link}
          waveColor={colors.accent}
          crestColor={colors.surface}
          speed={0.25}
          amplitude={1.8}
          relief={0.55}
          opacity={0.55}
          grain={0}
          sheen={0}
          parallaxStrength={0.2}
          mouseStrength={0.35}
          swellOnClick
          zoom={zoom}
          fogDepth={40}
          dpr={1.5}
          pauseWhileVisible="[data-tcc],[data-bus-loop]"
        />
      )}
    </div>
  );
}
