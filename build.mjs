// Builds the OrderShed website into dist/. No dependencies: `node build.mjs`.
// Pages live in pages/*.html. Each starts with one comment line of JSON:
//   path, title, description, nav (which menu item is current), close (which closing band to use).
import { readFileSync as R, writeFileSync as W, mkdirSync as M, readdirSync as D, copyFileSync as C, existsSync as E, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seoPages } from './seo.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'dist');

// ---- addresses and names used across the site: change them here only -------------------
const SITE = 'https://www.ordershed.com';
export const INDEXNOW_KEY = 'd292135e1343cc3e3886485add26ab1b';
// Forms live on this site and post to the company's own OrderShed Floor through /api/floor/
// (a rewrite in vercel.json). Quote requests and shop applications become enquiries in Floor;
// job applications become applicants in Floor's Recruitment.
const T = {
  QUOTE: '/quote/',
  // Same form; ?for=buyer-portal files the enquiry under the tag "Buyer portal".
  PORTAL_ACCESS: '/quote/?for=buyer-portal',
  FLOOR_APPLY: '/apply/',
  // Suppliers sign up on this site (/sell/); the form posts to Floor. They do not see Floor yet.
  SUPPLIER_JOIN: '/sell/',
  SUPPLIER_JOBS: 'https://nautomationlabs.floor.ordershed.com/jobs-for-suppliers',
  SUPPLIER_LOGIN: 'https://nautomationlabs.floor.ordershed.com/web/login',
  BUYER_JOIN: 'https://nautomationlabs.floor.ordershed.com/buyers/join',
  BUYER_LOGIN: 'https://nautomationlabs.floor.ordershed.com/web/login?redirect=/my/requests',
  CAREERS: '/careers/',
  // Call booking: Calendly, set up in site.js.
  CAL: '/book/',
  DEMO: '/book/?for=demo',
  FLOOR: 'OrderShed Floor',
  // One sign-in page for every company on Floor; the demo factory has its own address.
  FLOOR_LOGIN: 'https://floor.ordershed.com',
  FLOOR_DEMO: 'https://shop.floor.ordershed.com',
  EMAIL: 'office@nautomationlabs.com',
  PHONE: '+91 70757 01878',
  PHONE_HREF: '+917075701878',
};

// ---- PostHog (visits and form drop-off) ---------------------------------------------------
// Paste the project key here, or set POSTHOG_KEY in Vercel. It is the public "phc_" project key,
// never a personal "phx_" key. Without a key nothing is loaded and the privacy page does not mention PostHog.
const PH_KEY = (process.env.POSTHOG_KEY || '').trim();
const PH_HOST = (process.env.POSTHOG_HOST || 'https://eu.i.posthog.com').trim().replace(/\/$/, '');
if (PH_KEY && !/^phc_[A-Za-z0-9_-]+$/.test(PH_KEY)) throw new Error('POSTHOG_KEY must be the public project key that starts with phc_');
if (!/^https:\/\/(eu|us)\.i\.posthog\.com$/.test(PH_HOST)) throw new Error('POSTHOG_HOST must be https://eu.i.posthog.com or https://us.i.posthog.com');
T.ANALYTICS_NOTE = PH_KEY
  ? `We use Vercel Web Analytics and PostHog (data held in the ${PH_HOST.includes('//eu.') ? 'EU' : 'US'}) to count page visits and clicks and to see where people stop filling in a form. They do not use cookies here, we do not record your screen, and what you type in a form is not sent to them.`
  : 'We use Vercel Web Analytics to count page visits. It does not use cookies or build a profile of you.';
const posthog = PH_KEY ? `
<script src="/analytics.js" data-key="${PH_KEY}" data-host="${PH_HOST}" defer></script>` : '';

const nav = [['/product/', 'Product', 'product'], ['/capabilities/', 'What we make', 'capabilities'], ['/how-it-works/', 'How it works', 'how'], ['/quality-compliance/', 'Quality', 'quality'], ['/industries/', 'Industries', 'industries'], ['/for-manufacturers/', 'For suppliers', 'shops']];
const menu = [...nav, ['/catalogue/', 'Catalogue', 'catalogue'], ['/supply-chain/', 'Supply chain', 'supply'], ['/shop-network/', 'Our shop network', 'network'], ['/import-export/', 'Import and export', 'trade'], ['/about/', 'About', 'about'], ['/contact/', 'Contact', 'contact']];
const links = (list, cur) => list.map(([h, t, k]) => `<a href="${h}"${k && k === cur ? ' aria-current="page"' : ''}>${t}</a>`).join('');

// ---- footage slots -----------------------------------------------------------------------
// Put licensed files in media/ and the build uses them; without them each slot falls back to
// a blue field with line drawings.  hero.mp4 (+ hero.jpg as its poster), parts.jpg, floor.jpg,
// screen.jpg, cta.jpg.  Every picture is toned blue by the .duo treatment in site.css.
const has = f => E(join(here, 'media', f));
const gear = cls => `<svg class="art ${cls}" viewBox="0 0 320 320" aria-hidden="true"><use href="#d-gear"/></svg>`;
const flange = cls => `<svg class="art ${cls}" viewBox="0 0 430 330" aria-hidden="true"><use href="#d-flange"/></svg>`;
const slots = {
  hero_open: has('hero.mp4')
    ? `<div class="bgv duo"><video id="heroVid" autoplay muted loop playsinline preload="metadata"${has('hero.jpg') ? ' poster="/media/hero.jpg"' : ''} aria-hidden="true"><source src="/media/hero.mp4" type="video/mp4"></video>`
    : has('hero.jpg') ? `<div class="bgv duo"><img src="/media/hero.jpg" alt="">`
    : `<div class="bgv">${flange('a1')}${gear('a2')}`,
  parts_cls: has('parts.jpg') ? '' : ' nofig',
  parts_media: has('parts.jpg') ? `<figure class="duo"><img src="/media/parts.jpg" alt="" loading="lazy"></figure>\n` : '',
  band_media: has('floor.jpg') ? `<div class="bg duo deep"><img src="/media/floor.jpg" alt="" loading="lazy"></div>` : `<div class="bg">${gear('a2')}</div>`,
  screen_media: has('screen.jpg') ? `<figure class="duo"><img src="/media/screen.jpg" alt="" loading="lazy"></figure>` : `<div class="fill"></div>`,
  cta_media: has('cta.jpg') ? `<div class="bg duo deep"><img src="/media/cta.jpg" alt="" loading="lazy"></div>` : `<div class="bg"></div>`,
};
const fill = s => s.replace(/\{\{(\w+)\}\}/g, (m, k) => {
  if (k in T) return T[k];
  if (k in slots) return slots[k];
  throw new Error('Unknown token ' + m);
});

// ---- shared parts ------------------------------------------------------------------------
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
<symbol id="d-flange" viewBox="0 0 430 330"><circle cx="200" cy="150" r="118"/><circle cx="200" cy="150" r="46"/><circle cx="200" cy="150" r="84" stroke-dasharray="10 4 2 4"/><circle cx="284" cy="150" r="10"/><circle cx="242" cy="222.7" r="10"/><circle cx="158" cy="222.7" r="10"/><circle cx="116" cy="150" r="10"/><circle cx="158" cy="77.3" r="10"/><circle cx="242" cy="77.3" r="10"/><path d="M62 150H338M200 12V288" stroke-dasharray="16 4 3 4"/><path d="M82 150V304M318 150V304M82 298H318M82 298l9-4M82 298l9 4M318 298l-9-4M318 298l-9 4"/><path d="M249 70 L300 30 H356"/><path d="M232 117 L300 96 H356"/></symbol>
<symbol id="d-gear" viewBox="0 0 320 320"><circle cx="160" cy="160" r="132" stroke-width="16" stroke-dasharray="15.4 12.2"/><circle cx="160" cy="160" r="122"/><circle cx="160" cy="160" r="96"/><circle cx="160" cy="160" r="34"/><circle cx="160" cy="160" r="18"/><path d="M160 64v62M160 194v62M64 160h62M194 160h62M92 92l44 44M184 184l44 44M228 92l-44 44M136 184l-44 44"/><path d="M10 160H310M160 10V310" stroke-dasharray="16 4 3 4"/></symbol>
</defs></svg>`;

const dwg = `<svg class="dwg" viewBox="0 0 430 330" aria-hidden="true"><use href="#d-flange"/><text x="178" y="320">Ø 240</text><text x="302" y="24">6 × Ø 20</text><text x="302" y="90">Ø 92 H7</text></svg>`;
const band = (eyebrow, h2, p, buttons) => `<section class="imgband cta">
{{cta_media}}<div class="shade"></div>
<div class="wrap"><div class="eyebrow">${eyebrow}</div><h2>${h2}</h2>${p ? `<p>${p}</p>` : ''}
<div class="ctas">${buttons}</div></div>
</section>`;
const close = {
  none: '',
  home: `<section class="sv wh sv-close"><div class="wrap sv-c"><h2>Send us one part.</h2><p class="sv-p">See the price before you decide anything else.</p><div class="ctas"><a class="btn" href="{{QUOTE}}">Get one price</a><a class="btn alt" href="{{CAL}}">Book a call</a></div></div></section>`,
  buyer: `<section class="sv wh sv-close"><div class="wrap sv-c"><h2>Send us one part.</h2><p class="sv-p">We reply with one price, delivered to your door.</p><div class="ctas"><a class="btn" href="{{QUOTE}}">Get one price</a><a class="btn alt" href="/contact/">Talk to us</a></div></div></section>`,
  shop: `<section class="sv nv sv-close"><div class="wrap sv-c"><div class="eyebrow">For suppliers</div><h2>Sell on OrderShed.</h2><p class="sv-p">Distributors list their catalogue. Manufacturers quote jobs.</p><div class="ctas"><a class="btn" href="{{SUPPLIER_JOIN}}">Sign up free</a><a class="btn alt" href="{{CAL}}">Book a call</a></div></div></section>`,
  floor: `<section class="sv nv sv-close"><div class="wrap sv-c"><div class="eyebrow">See it running</div><h2>See Floor running a real shop.</h2><div class="ctas"><a class="btn" href="{{DEMO}}">Book a demo</a><a class="btn alt" href="{{FLOOR_DEMO}}">Open the demo login</a></div></div></section>`,
};

const ld = JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Organization', name: 'OrderShed', url: SITE + '/',
  email: T.EMAIL, telephone: T.PHONE,
  alternateName: ['Order Shed', 'Ordershed'], logo: SITE + '/logo.svg', slogan: 'You build. We get the parts.',
  description: 'AI-powered procurement for hardware teams. Send a drawing or a parts list and get one price. OrderShed gets the parts made in checked shops across India, inspects them and delivers them with one invoice.',
  areaServed: ['IN', 'GB', 'EU', 'US'],
  knowsAbout: ['CNC machining', 'Sheet metal fabrication', 'Castings and forgings', 'Bearings', 'Fasteners', 'Linear motion components', 'Electronic components', 'Connectors', 'Procurement for hardware startups', 'Industrial procurement', 'Export from India'],
  address: { '@type': 'PostalAddress', addressLocality: 'Hosur', addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
  sameAs: ['https://www.linkedin.com/showcase/ordershed/'],
  parentOrganization: { '@type': 'Organization', name: 'NAutomation Labs Private Limited', url: 'https://nautomationlabs.com/', sameAs: ['https://www.linkedin.com/company/nautomationlabs/'] },
});

const ldSite = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'OrderShed', alternateName: ['Order Shed', 'Ordershed', 'ordershed.com'], url: SITE + '/', publisher: { '@type': 'Organization', name: 'OrderShed' } });

const photoFor = {
  '/capabilities/': 'shop-floor.jpg', '/catalogue/': 'sourced.jpg', '/how-it-works/': 'made.jpg', '/quality-compliance/': 'made.jpg',
  '/import-export/': 'port.jpg', '/industries/': 'ind-machine-builders.jpg', '/materials/': 'sheet-metal.jpg', '/for-manufacturers/': 'shop-floor.jpg',
  '/floor/': 'shop-floor.jpg', '/about/': 'cta.jpg', '/documents/': 'delivered.jpg',
  '/supply-chain/': 'warehouse.jpg', '/supply-chain/procurement/': 'delivered.jpg', '/supply-chain/quality-traceability/': 'made.jpg',
  '/supply-chain/stock-and-kits/': 'warehouse.jpg', '/shop-network/': 'shop-floor.jpg', '/capabilities/injection-moulding/': 'moulding.jpg',
  '/catalogue/industrial-fasteners/': 'cat-fasteners.jpg', '/catalogue/harmonic-reducers/': 'ind-automation.jpg',
  '/catalogue/excavator-undercarriage-parts/': 'ind-excavator.jpg', '/industries/packaging-machinery-spares/': 'ind-packaging.jpg',
  '/industries/food-processing-machinery-spares/': 'ind-food.jpg',
  '/capabilities/3d-printing/': 'printing.jpg', '/ai-quoting/': 'made.jpg', '/upload/': 'made.jpg', '/quote/': 'cta.jpg',
};
const withPhoto = (m, body) => body.replace('<section class="phead', `<section style="--ph:url(/media/${m.photo || photoFor[m.path] || 'cta.jpg'})" class="phead`);
const page = (m, body) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${m.title}</title>
<meta name="description" content="${m.description}">
<meta name="theme-color" content="#ECEDEF">
${m.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${m.path}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="OrderShed">
<meta property="og:title" content="${m.title}">
<meta property="og:description" content="${m.description}">
<meta property="og:url" content="${SITE}${m.path}">${has('social-card.png') ? `
<meta property="og:image" content="${SITE}/media/social-card.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/media/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/media/fonts/special-gothic-condensed.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">${m.path === '/' ? `
<script type="application/ld+json">${ld}</script>
<script type="application/ld+json">${ldSite}</script>` : ''}${(m.ld || []).map(o => `
<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('')}
</head>
<body>
${sprite}
<div class="util"><div class="wrap"><span class="l">AI-powered procurement for hardware teams</span><a href="/for-manufacturers/">Suppliers: sell on OrderShed</a></div></div>
<header class="top"><div class="wrap">
<a class="logo" href="/" aria-label="OrderShed home"><img src="/logo.svg" alt="" width="174" height="40"></a>
<nav aria-label="Main">${links(nav, m.nav)}</nav>
<div class="right"><a class="signin" href="${T.BUYER_LOGIN}">Sign in</a><a class="btn sm" href="${T.QUOTE}">Get one price</a></div>
<details class="menu"><summary>Menu</summary><div>${links(menu, m.nav)}<a href="${T.BUYER_LOGIN}">Sign in</a><a href="${T.QUOTE}">Get one price</a></div></details>
</div></header>
<main id="top">
${withPhoto(m, body)}
${close[m.close ?? 'buyer']}
</main>
<footer><div class="wrap"><div class="cols">
<div><a class="logo" href="/" aria-label="OrderShed home"><img src="/logo.svg" alt="" width="174" height="40"></a><p class="about">You build. We get the parts. AI-powered procurement for hardware teams, with checked shops across India behind it.</p></div>
<div><h4>Buyers</h4><ul><li><a href="/product/">Product</a></li><li><a href="/capabilities/">Custom parts</a></li><li><a href="/catalogue/">Catalogue</a></li><li><a href="/how-it-works/">How it works</a></li><li><a href="/quality-compliance/">Quality</a></li><li><a href="/shop-network/">Our shop network</a></li><li><a href="/import-export/">Import and export</a></li><li><a href="${T.QUOTE}">Get one price</a></li><li><a href="${T.BUYER_LOGIN}">Sign in</a></li></ul></div>
<div><h4>Learn</h4><ul><li><a href="/industries/">Industries</a></li><li><a href="/industries/deep-tech/">Hardware startups</a></li><li><a href="/catalogue/electronic-components/">Electronic components</a></li><li><a href="/supply-chain/">Supply chain</a></li><li><a href="/ai-quoting/">AI-read quotes</a></li><li><a href="/resources/">Resources</a></li><li><a href="/blog/">Blog</a></li><li><a href="/parts/">Parts by city</a></li><li><a href="/documents/">Sample documents</a></li><li><a href="/faq/">FAQ</a></li></ul></div>
<div><h4>Suppliers</h4><ul><li><a href="/for-manufacturers/">Sell on OrderShed</a></li><li><a href="${T.SUPPLIER_JOIN}">Sign up</a></li><li><a href="${T.CAL}">Book a call</a></li></ul></div>
<div><h4>Company</h4><ul><li><a href="/about/">Our story and roadmap</a></li><li><a href="/contact/">Contact</a></li><li><a href="${T.CAREERS}">Careers</a></li><li><a href="/legal/">Company information</a></li><li><a href="/privacy/">Privacy</a></li><li><a href="/website-terms/">Website terms</a></li></ul></div>
</div>
<div class="base"><span>© ${new Date().getFullYear()} OrderShed, a product of NAutomation Labs Private Limited. Sourced locally from India.</span><span><a href="mailto:${T.EMAIL}">${T.EMAIL}</a> · <a href="tel:${T.PHONE_HREF}">${T.PHONE}</a></span></div>
</div></footer>
${posthog ? posthog.trim() + "\n" : ""}<script src="/site.js" defer></script>
<script src="/akbar.js" data-endpoint="/api/floor/akbar/" defer></script>
<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`;

// ---- build -------------------------------------------------------------------------------
rmSync(out, { recursive: true, force: true });
M(out, { recursive: true });
const made = [];
for (const f of D(join(here, 'pages')).filter(f => f.endsWith('.html')).sort()) {
  const src = R(join(here, 'pages', f), 'utf8');
  const head = src.match(/^<!--(\{.*\})-->\n/);
  if (!head) throw new Error(f + ': first line must be <!--{...}-->');
  const m = JSON.parse(head[1]);
  const html = fill(page(m, src.slice(head[0].length).trim()));
  if (m.path === '/404') { W(join(out, '404.html'), html); continue; }
  const dir = join(out, m.path);
  M(dir, { recursive: true });
  W(join(dir, 'index.html'), html);
  if (!m.noindex) made.push(m.path);
}
for (const { m, body } of seoPages()) {
  const dir = join(out, m.path);
  if (E(join(dir, 'index.html'))) throw new Error('Search page clashes with a page: ' + m.path);
  M(dir, { recursive: true });
  W(join(dir, 'index.html'), fill(page(m, body)));
  made.push(m.path);
}
// The blog is drawn on request from Floor (lib/blog.js); this is the page around each post.
const shellHtml = fill(page({ path: '/%%PATH%%/', nav: '', close: 'buyer', title: '%%TITLE%%', description: '%%DESC%%' }, '%%BODY%%'));
W(join(here, 'lib', 'blog-shell.html'), shellHtml);
for (const f of ['site.css', 'site.js', 'akbar.js', 'favicon.svg', 'logo.svg', 'logo-on-dark.svg', 'llms.txt', 'upload.js', 'analytics.js', 'hero.js']) C(join(here, f), join(out, f));
if (E(join(here, 'media'))) {
  if (E(join(here, 'media/fonts'))) { M(join(here, 'dist/media/fonts'), { recursive: true }); for (const f of D(join(here, 'media/fonts'))) C(join(here, 'media/fonts', f), join(here, 'dist/media/fonts', f)); }
  for (const d of ['hero', 'hero/s']) if (E(join(here, 'media', d))) { M(join(here, 'dist/media', d), { recursive: true }); for (const f of D(join(here, 'media', d)).filter(f => f.endsWith('.webp'))) C(join(here, 'media', d, f), join(here, 'dist/media', d, f)); }
  const files = D(join(here, 'media')).filter(f => /\.(mp4|jpg|jpeg|png|webp|svg|pdf|vcf|csv)$/i.test(f));
  if (files.length) { M(join(out, 'media'), { recursive: true }); for (const f of files) C(join(here, 'media', f), join(out, 'media', f)); }
}
made.sort((a, b) => a.length - b.length || a.localeCompare(b));
W(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${made.map(p => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
const aiBots = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];
W(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\n# Search and AI answer engines are welcome to read and cite this site.\n${aiBots.map(b => `User-agent: ${b}\nAllow: /\n`).join('\n')}\nSitemap: ${SITE}/sitemap.xml\nSitemap: ${SITE}/blog-sitemap.xml\n`);
// IndexNow: lets Bing and other engines pick up new pages as soon as they are published (tools/indexnow.mjs).
W(join(out, INDEXNOW_KEY + '.txt'), INDEXNOW_KEY);
console.log(`Built ${made.length} pages + 404 into dist/`);
