import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';
import { FIELD_NOTES, PROJECTS } from './src/data/portfolioData';

/** Where the site lives. Vercel fills this in by itself; elsewhere set SITE_URL=https://example.com before building. */
const host = process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
const site = host?.replace(/\/$/, '') ?? '';

const safe = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * After a build, writes one small HTML file per case and note, so a shared link
 * shows that page's own title and picture. Chat apps never run the site's script.
 */
export function pages(): Plugin {
  let out = 'dist';
  return {
    name: 'pages',
    apply: 'build',
    configResolved: (c) => void (out = c.build.outDir),
    closeBundle() {
      if (process.env.VITE_HASH_ROUTES === '1') return;
      const home = readFileSync(join(out, 'index.html'), 'utf8');
      const set = (html: string, key: string, value: string) => html.replace(new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*`), (_, start: string) => start + safe(value));
      const write = (path: string, title: string, text: string, image: string) => {
        let html = home.replace(/<title>[^<]*/, () => `<title>${safe(title)}`);
        for (const key of ['description', 'og:description']) html = set(html, key, text);
        html = set(set(html, 'og:title', title), 'og:image', `${site}/${image}`);
        if (site) html = html.replace('</head>', () => `  <link rel="canonical" href="${site}${path}" />\n    <meta property="og:url" content="${site}${path}" />\n  </head>`);
        const file = join(out, path, 'index.html');
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, html);
      };
      const all = ['/'];
      for (const p of PROJECTS) {
        all.push(`/work/${p.id}`);
        write(`/work/${p.id}`, `${p.title}, a case by Aayush Kumar`, p.tagline, `media/og/${p.id}.jpg`);
      }
      for (const n of FIELD_NOTES) {
        all.push(`/notes/${n.slug}`);
        write(`/notes/${n.slug}`, `${n.title}, by Aayush Kumar`, n.dek, 'media/og.jpg');
      }
      if (!site) return;
      write('/', home.match(/<title>([^<]*)/)![1], home.match(/name="description" content="([^"]*)/)![1], 'media/og.jpg');
      writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((u) => `  <url><loc>${site}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
      writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
    },
  };
}
