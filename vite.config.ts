import { readFile } from 'node:fs/promises';
import { defineConfig, type Plugin } from 'vite';
import { fill, SITE_PAGES, sitemap } from './src/render/site.ts';

/** Public address of the deployed site, for example https://example.com/. Needed for canonical links and the sitemap. */
const raw = process.env.SITE_URL ?? '';
const SITE_URL = raw && !raw.endsWith('/') ? `${raw}/` : raw;

/** index.html is a template: every page of the site is written from it, so the text exists before any script runs. */
const pages = (): Plugin => ({
  name: 'cosmos-pages',
  enforce: 'post',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = new URL(req.url ?? '/', 'http://localhost').pathname.slice(1) || 'index.html';
      const page = SITE_PAGES.find((p) => p.path === path);
      if (!page) return next();
      readFile('index.html', 'utf8')
        .then((html) => server.transformIndexHtml(`/${path}`, html))
        .then((html) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(fill(html, page, SITE_URL)))
        .catch(next);
    });
  },
  generateBundle(_options, bundle) {
    const template = bundle['index.html'];
    if (template?.type !== 'asset') throw new Error('The HTML template is missing from the build');
    const html = String(template.source);
    for (const page of SITE_PAGES) {
      const source = fill(html, page, SITE_URL);
      if (page.path === 'index.html') template.source = source;
      else this.emitFile({ type: 'asset', fileName: page.path, source });
    }
    if (SITE_URL) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(SITE_URL) });
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${SITE_URL ? `Sitemap: ${SITE_URL}sitemap.xml\n` : ''}` });
  },
});

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [pages()],
  build: { target: 'es2022', assetsInlineLimit: 0 },
});
