// The site is static: Astro builds it into dist/, and Cloudflare serves that folder as the Worker's static assets
// (wrangler.jsonc). This script only runs for the videos (assets.run_worker_first). Static assets answer a Range
// request with the whole file (200, no Accept-Ranges), and Safari, iPhones included, won't play a <video> without
// 206 Partial Content. So it fetches the file from the assets and answers the asked byte range. Every other request
// (the pages, images, PDFs, the 404) goes straight to the assets and never reaches it.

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
  },
};
