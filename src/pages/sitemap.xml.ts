// The sitemap for search engines (round 91, the site going live; its address comes from astro.config.mjs): the six
// pages, each with its other language as an alternate (the same pairs the pages' own <link rel="alternate"> give).
// The 404 stays out.
import type { APIRoute } from 'astro';
import { ROUTES } from '@/components/prototype/i18n';

const PAGES = ['home', 'soma', 'tcc'] as const;
const HREFLANG = { pt: 'pt-BR', en: 'en' } as const;

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const entries = PAGES.flatMap((page) => (['pt', 'en'] as const).map((lang) => [
    '  <url>',
    `    <loc>${url(ROUTES[lang][page])}</loc>`,
    ...(['pt', 'en'] as const).map((l) => `    <xhtml:link rel="alternate" hreflang="${HREFLANG[l]}" href="${url(ROUTES[l][page])}"/>`),
    '  </url>',
  ].join('\n')));
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
