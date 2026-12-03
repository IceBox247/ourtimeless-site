// Builds the static site into docs/ (served by GitHub Pages at ourtimeless.online).
// Each pages/*.html starts with a front-matter line: <!-- title | description | nav-key -->
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
// Stylesheet link carries a hash of its contents, so phones never mix a new page with an old cached stylesheet.
const CSS_V = createHash('sha256').update(readFileSync('style.css')).digest('hex').slice(0, 10);

const SITE = 'https://ourtimeless.online';
const BOT = 'https://t.me/OurTimeless_bot';
const UPDATED = 'November 26, 2026';
const OUT = 'docs';

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync('img', `${OUT}/img`, { recursive: true });
cpSync('style.css', `${OUT}/style.css`);
writeFileSync(`${OUT}/CNAME`, 'ourtimeless.online\n');
writeFileSync(`${OUT}/.nojekyll`, '');

const NAV = [['index', '/', 'Home'], ['how', '/how-it-works', 'How it works'], ['about', '/about', 'About'], ['safety', '/safety', 'Safety'], ['contact', '/contact', 'Contact']];

const header = (key) => `<header class="top"><div class="wrap">
  <a class="brand" href="/"><img src="/img/icon-180.png" alt="" width="30" height="30">Time</a>
  <nav class="nav" aria-label="Main">${NAV.map(([k, h, t]) => `<a href="${h}"${k === key ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <a class="xlink" href="https://x.com/OurTimelesss" target="_blank" rel="noopener" aria-label="Time on X: @OurTimelesss"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg><span>@OurTimelesss</span></a>
  <a class="btn sm" href="${BOT}">Open in Telegram</a>
</div></header>`;

const footer = `<footer><div class="wrap">
  <div class="fgrid">
    <div>
      <a class="brand" href="/"><img src="/img/icon-180.png" alt="" width="30" height="30">Time</a>
      <p style="margin:12px 0 0;max-width:340px">Time is a Telegram Mini App by OurTimeless. It shows how long you have been on Telegram and turns that history into an identity you can use.</p>
    </div>
    <div><h4>Product</h4><a href="/how-it-works">How it works</a><a href="/#features">Features</a><a href="/#faq">FAQ</a><a href="${BOT}">Open the app</a></div>
    <div><h4>Company</h4><a href="/about">About</a><a href="/safety">Safety</a><a href="/contact">Contact</a></div>
    <div><h4>Official links</h4><a href="https://x.com/OurTimelesss">X · @OurTimelesss</a><a href="https://t.me/ourtimelessbot">Telegram channel</a><a href="${BOT}">Bot · @OurTimeless_bot</a><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Use</a></div>
  </div>
  <div class="fine">
    $TIME are in-app points. They are not money, not a cryptocurrency and not an investment, and they have no cash value. TIME Age is an estimate, not an official Telegram figure. Time is an independent app and is not affiliated with, endorsed by or sponsored by Telegram.<br>
    © 2026 OurTimeless. All rights reserved.
  </div>
</div></footer>`;

const page = (body, title, desc, key, path) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${path}">
<meta name="theme-color" content="#000000">
<link rel="icon" type="image/png" sizes="32x32" href="/img/icon-32.png">
<link rel="apple-touch-icon" href="/img/icon-180.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Time by OurTimeless">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@OurTimelesss">
<meta name="twitter:image" content="${SITE}/img/og.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css?v=${CSS_V}">
${key === 'index' ? `<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', name: 'OurTimeless', alternateName: 'Time', url: SITE, logo: `${SITE}/img/icon-512.png`, sameAs: ['https://x.com/OurTimelesss', 'https://t.me/ourtimelessbot', BOT] },
    { '@type': 'SoftwareApplication', name: 'Time', applicationCategory: 'LifestyleApplication', operatingSystem: 'Telegram', url: BOT, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
  ] })}</script>` : ''}
</head>
<body>
${header(key)}
<main>
${body.replaceAll('{{BOT}}', BOT).replaceAll('{{UPDATED}}', UPDATED)}
</main>
${footer}
</body>
</html>
`;

const urls = [];
for (const f of readdirSync('pages').filter((f) => f.endsWith('.html'))) {
  const raw = readFileSync(`pages/${f}`, 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^<!--\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*-->\n/);
  if (!m) throw new Error(`missing front matter in ${f}`);
  const [, title, desc, key] = m;
  const name = f.replace('.html', '');
  const path = name === 'index' ? '/' : name === '404' ? '/404' : `/${name}`;
  // pretty URLs: /about -> docs/about/index.html
  const dest = name === 'index' || name === '404' ? `${OUT}/${name}.html` : `${OUT}/${name}/index.html`;
  if (dest.includes('/index.html') && name !== 'index') mkdirSync(`${OUT}/${name}`, { recursive: true });
  writeFileSync(dest, page(raw.slice(m[0].length), title, desc, key, path));
  if (name !== '404') urls.push(path);
}
writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('built', urls.length, 'pages into', OUT);
