// PROTOTYPE (G, 2026-12-10): the TCC bus loop's playback, for every [data-bus-loop] box on the page (BusLoop.astro:
// the home's TCC row, the cover of /projetos/tcc; never the cursor window's still copy of the page). A box plays only while it is shown and at least
// half on screen, never with reduced motion or a hidden tab, and never while the TCC story's map is on screen (the
// buses never move twice at once). Light or dark recording by the theme; a pause button per box.
const setPauseButton = (b: HTMLButtonElement, paused: boolean) => {
  b.setAttribute('aria-pressed', String(paused));
  const en = document.documentElement.lang.toLowerCase().startsWith('en');
  b.querySelector('[data-label]')!.textContent = en
    ? `${paused ? 'Resume' : 'Pause'} bus animation`
    : `${paused ? 'Continuar' : 'Pausar'} a animação dos ônibus`;
  b.querySelector<SVGElement>('[data-icon="pause"]')!.toggleAttribute('hidden', paused);
  b.querySelector<SVGElement>('[data-icon="play"]')!.toggleAttribute('hidden', !paused);
};
const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

export function initBusLoops() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const map = document.querySelector('[data-tcc] .tcc-frame');
  let mapOn = false;
  const syncs: (() => void)[] = [];
  if (map) new IntersectionObserver((es) => { mapOn = es[es.length - 1].isIntersecting; syncs.forEach((f) => f()); }).observe(map);

  document.querySelectorAll<HTMLElement>('[data-bus-loop]').forEach((box) => {
    if (box.closest('[data-lens-copy]')) return;
    const video = box.querySelector<HTMLVideoElement>('[data-bus-video]')!;
    const pause = box.querySelector<HTMLButtonElement>('[data-bus-pause]')!;
    const source = box.querySelector<HTMLSourceElement>('[data-bus-source]');
    let shown = 0, userPaused = false, loaded = '', seen = false;
    const syncStill = () => {
      if (!source) return;
      const explicit = document.documentElement.dataset.theme;
      source.media = explicit === 'dark' ? 'all' : explicit === 'light' ? 'not all' : '(prefers-color-scheme: dark)';
    };
    const load = () => {
      const t = isDark() ? 'dark' : 'light';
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
    const sync = () => {
      syncStill();
      const run = seen && shown >= 0.5 && !mapOn && !userPaused && !reduce.matches && !document.hidden;
      pause.hidden = reduce.matches || !loaded;
      if (run) { load(); pause.hidden = false; video.play().catch(() => {}); } else video.pause();
      if (reduce.matches) video.classList.add('opacity-0');
    };
    const onTheme = () => { syncStill(); if (loaded) loaded = ''; sync(); };
    syncStill();
    video.addEventListener('playing', () => { box.dataset.playing = '1'; video.classList.remove('opacity-0'); });
    video.addEventListener('pause', () => { delete box.dataset.playing; });
    pause.addEventListener('click', () => { userPaused = !userPaused; setPauseButton(pause, userPaused); sync(); });
    new IntersectionObserver((es) => { seen = true; shown = es[es.length - 1].intersectionRatio; sync(); },
      { threshold: [0, 0.25, 0.5, 0.75, 1] }).observe(box);
    syncs.push(sync);
    reduce.addEventListener('change', sync);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', onTheme);
    new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    document.addEventListener('visibilitychange', sync);
  });
}
