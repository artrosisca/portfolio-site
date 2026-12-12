// The site is static: Astro builds it into dist/, and Cloudflare serves that folder as the Worker's static assets
// (wrangler.jsonc). Every request passes here first (assets.run_worker_first), for two things:
// - The address (2026-12-11): the site lives at arthur.rosisca.com. rosisca.com and www.rosisca.com answer with a
//   permanent redirect (301) to the same path and query there, so the content exists at one address only; plain http
//   on the official host goes to https. Other hosts (the *.workers.dev address, the preview links of branch builds,
//   wrangler dev) serve the site with X-Robots-Tag: noindex.
// - The videos: static assets answer a Range request with the whole file (200, no Accept-Ranges), and Safari, iPhones
//   included, won't play a <video> without 206 Partial Content. So for .mp4/.webm it answers the asked byte range.
// Everything else is the assets' own answer (html_handling, the 404 page, public/_headers), untouched.

const HOME = 'arthur.rosisca.com';
const MOVED = new Set(['rosisca.com', 'www.rosisca.com']);
const MEDIA = /\.(mp4|webm)$/i;

interface Env { ASSETS: { fetch(req: Request): Promise<Response> } }
declare const FixedLengthStream: { new (length: number): TransformStream<Uint8Array, Uint8Array> } | undefined;

// "bytes=a-b", "bytes=a-", "bytes=-n" (the last n bytes); one range only (what browsers ask for media)
const parse = (h: string, size: number): [number, number] | null => {
  const m = /^bytes=(\d*)-(\d*)$/.exec(h.trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;
  if (m[1] === '') {
    const n = Number(m[2]);
    return n > 0 ? [Math.max(0, size - n), size - 1] : null;
  }
  const a = Number(m[1]), b = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  return a <= b && a < size ? [a, b] : null;
};

// bytes a..b of a stream, then stop reading it
const slice = (body: ReadableStream<Uint8Array>, a: number, b: number) => {
  let at = 0;
  return body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, out) {
      const from = at, to = at + chunk.byteLength;
      at = to;
      if (to > a && from <= b) out.enqueue(chunk.subarray(Math.max(0, a - from), Math.min(chunk.byteLength, b + 1 - from)));
      if (to > b) out.terminate();
    },
  }));
};

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (MOVED.has(url.hostname) || (url.hostname === HOME && url.protocol === 'http:')) {
      return Response.redirect(`https://${HOME}${url.pathname}${url.search}`, 301);
    }
    const res = MEDIA.test(url.pathname) ? await media(req, env) : await env.ASSETS.fetch(req);
    if (url.hostname === HOME) return res;
    const out = new Response(res.body, res);
    out.headers.set('X-Robots-Tag', 'noindex');
    return out;
  },
};

// a video: the whole file, or the byte range asked for
async function media(req: Request, env: Env): Promise<Response> {
  const range = req.headers.get('Range');
  const ask = new Headers(req.headers);
  ask.delete('Range');
  const res = await env.ASSETS.fetch(new Request(req, { headers: ask }));
  if (res.status !== 200) return res; // 304, 404, a redirect: as the assets gave it
  const h = new Headers(res.headers);
  h.set('Accept-Ranges', 'bytes');
  const ifRange = req.headers.get('If-Range');
  // a range only for GET (HEAD and the rest get the whole answer, now saying ranges are accepted)
  if (!range || req.method !== 'GET' || (ifRange && ifRange !== res.headers.get('ETag'))) {
    return new Response(res.body, { status: 200, headers: h });
  }

  let size = Number(res.headers.get('Content-Length'));
  let whole: ArrayBuffer | null = null;
  if (!(size > 0)) { whole = await res.arrayBuffer(); size = whole.byteLength; }
  const r = parse(range, size);
  if (!r) {
    h.set('Content-Range', `bytes */${size}`);
    h.delete('Content-Length');
    return new Response(null, { status: 416, headers: h });
  }
  const [a, b] = r, length = b - a + 1;
  h.set('Content-Range', `bytes ${a}-${b}/${size}`);
  h.set('Content-Length', String(length));
  if (whole) return new Response(whole.slice(a, b + 1), { status: 206, headers: h });
  const part = slice(res.body!, a, b);
  // a fixed-length body keeps the Content-Length (a plain stream would go out chunked)
  if (typeof FixedLengthStream !== 'undefined') {
    const fixed = new FixedLengthStream(length);
    part.pipeTo(fixed.writable).catch(() => {});
    return new Response(fixed.readable, { status: 206, headers: h });
  }
  return new Response(part, { status: 206, headers: h });
}
