// The covers' loops (LoopBox.astro, on the home's ProjectPlate; never the cursor window's still copy of the page).
// Round 89 (2026-12-11): the TCC's bus loop and the Soma's pipeline loop share it, and only one of them moves at a
// time: of the boxes at least half on screen, the one most on screen plays and the others wait on their still (nothing
// moves alongside the buses). Never with reduced motion or a hidden tab, and never while the TCC story's map is on
// screen. The TCC has a light and a dark recording (data-themed); each box has its own pause button, on its plate.
const setPauseButton = (b: HTMLButtonElement, paused: boolean) => {
  b.setAttribute('aria-pressed', String(paused));
  b.setAttribute('aria-label', (paused ? b.dataset.playLabel : b.dataset.pauseLabel) ?? '');
  b.querySelector('[data-label]')!.textContent = (paused ? b.dataset.playText : b.dataset.pauseText) ?? '';
  b.querySelector<SVGElement>('[data-icon="pause"]')!.toggleAttribute('hidden', paused);
  b.querySelector<SVGElement>('[data-icon="play"]')!.toggleAttribute('hidden', !paused);
};
const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

type Box = { ratio: number; seen: boolean; userPaused: boolean; run: (on: boolean) => void };

export function initLoops() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const map = document.querySelector('[data-tcc] .tcc-frame');
  let mapOn = false;
  const boxes: Box[] = [];
  // one loop at a time: the one most on screen, if it shows at least half of itself
  const decide = () => {
    const free = !mapOn && !reduce.matches && !document.hidden;
    let best: Box | null = null;
    for (const b of boxes) if (b.seen && b.ratio >= 0.5 && !b.userPaused && (!best || b.ratio > best.ratio)) best = b;
    boxes.forEach((b) => b.run(free && b === best));
  };
  if (map) new IntersectionObserver((es) => { mapOn = es[es.length - 1].isIntersecting; decide(); }).observe(map);

  document.querySelectorAll<HTMLElement>('[data-loop]').forEach((el) => {
    if (el.closest('[data-lens-copy]')) return;
    const video = el.querySelector<HTMLVideoElement>('[data-loop-video]')!;
    // the plate's (under the picture, round 90)
    const pause = el.closest('[data-plate]')!.querySelector<HTMLButtonElement>('[data-loop-pause]')!;
    const source = el.querySelector<HTMLSourceElement>('[data-loop-source]');
    const themed = el.hasAttribute('data-themed');
    let loaded = '';
    const syncStill = () => {
      if (!source) return;
      const explicit = document.documentElement.dataset.theme;
      source.media = explicit === 'dark' ? 'all' : explicit === 'light' ? 'not all' : '(prefers-color-scheme: dark)';
    };
    const load = () => {
      const t = themed && isDark() ? 'dark' : 'light';
      if (loaded === t) return;
      loaded = t;
      video.classList.add('opacity-0');
      video.replaceChildren(...(['webm', 'mp4'] as const).map((k) => {
        const s = document.createElement('source');
        s.src = video.dataset[`${t}${k[0].toUpperCase()}${k.slice(1)}`]!;
        s.type = `video/${k}`;
        return s;
      }));
      video.preload = 'auto';
      video.load();
    };
    const box: Box = {
      ratio: 0, seen: false, userPaused: false,
      run: (on) => {
        syncStill();
        pause.hidden = reduce.matches || !loaded;
        if (on) { load(); pause.hidden = false; video.play().catch(() => {}); } else video.pause();
        if (reduce.matches) video.classList.add('opacity-0');
      },
    };
    boxes.push(box);
    const onTheme = () => { syncStill(); if (themed && loaded) loaded = ''; decide(); };
    syncStill();
    video.addEventListener('playing', () => { el.dataset.playing = '1'; video.classList.remove('opacity-0'); });
    video.addEventListener('pause', () => { delete el.dataset.playing; });
    pause.addEventListener('click', () => { box.userPaused = !box.userPaused; setPauseButton(pause, box.userPaused); decide(); });
    new IntersectionObserver((es) => { box.seen = true; box.ratio = es[es.length - 1].intersectionRatio; decide(); },
      { threshold: [0, 0.25, 0.5, 0.6, 0.75, 0.9, 1] }).observe(el);
    if (themed) {
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', onTheme);
      new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
  });
  reduce.addEventListener('change', decide);
  document.addEventListener('visibilitychange', decide);
}
