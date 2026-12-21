// The blog: posts are written in Floor (app "Blog") and drawn here, so readers and Google get
// ordinary pages on ordershed.com. posts/*.html are the starter posts, used only until Floor has the Blog app.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const SITE = 'https://www.ordershed.com';
const FLOOR = 'https://nautomationlabs.floor.ordershed.com/site/v1/';
const root = process.cwd();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const day = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

export function starterPosts() {
  return readdirSync(join(root, 'posts')).filter(f => f.endsWith('.html')).map(f => {
    const src = readFileSync(join(root, 'posts', f), 'utf8'), head = src.match(/^<!--(\{.*\})-->\n/), m = JSON.parse(head[1]);
    const body = src.slice(head[0].length).trim();
    return { ...m, slug: f.slice(0, -5), updated: m.date, cover: '/media/' + m.cover, body,
      minutes: Math.max(1, Math.round(body.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 200)) };
  }).sort((a, b) => b.date.localeCompare(a.date));
}

// {status: 200, data} | {status: 404} (Floor answered: no such post) | {status: 0} (no Blog app yet) | {status: 503}
async function floor(path, get = fetch) {
  try {
    const r = await get(FLOOR + path, { signal: AbortSignal.timeout(8000), redirect: 'manual' });
    const json = (r.headers.get('content-type') || '').includes('json');
    if (json) { const data = await r.json(); return data.ok ? { status: 200, data } : { status: 404 }; }
    return { status: r.status === 404 ? 0 : 503 };
  } catch { return { status: 503 }; }
}

const card = (p, first) => `<a class="bp${first ? ' bp-1' : ''}" href="/blog/${esc(p.slug)}/"><span class="bp-ph">${p.cover ? `<img src="${esc(p.cover)}" alt="${esc(p.cover_alt)}"${first ? '' : ' loading="lazy"'} width="1000" height="625">` : ''}</span><span class="bp-tx"><i>${esc(p.topic)}</i><b>${esc(p.title)}</b><span>${esc(p.summary)}</span><small>${day(p.date)} · ${p.minutes} min read</small></span></a>`;

function shell({ title, description, path, body, image, ld, noindex }) {
  let h = readFileSync(join(root, 'lib', 'blog-shell.html'), 'utf8');
  const put = (k, v) => { h = h.split(k).join(v); };
  put('%%TITLE%%', esc(title)); put('%%DESC%%', esc(description)); put('/%%PATH%%/', path); put('%%BODY%%', body);
  if (image) h = h.replace(/(<meta property="og:image" content=")[^"]*(">)\n<meta property="og:image:width"[^\n]*/, (_, a, b) => a + SITE + esc(image) + b);
  if (ld) h = h.replace('</head>', () => `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n</head>`);
  if (noindex) h = h.replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">');
  return h;
}

const listPage = posts => shell({
  title: 'Blog: buying parts, spares and imports | OrderShed', path: '/blog/',
  description: 'Short, practical posts for people who buy machine parts: quotes, spares for imported machines, import costs and making parts to a drawing.',
  body: `<section class="phead" style="--ph:url(/media/warehouse.jpg)"><div class="wrap"><div class="eyebrow">Blog</div>
<h1>Buy parts with fewer surprises.</h1><p class="lede">Short, practical posts for people who keep machines running.</p></div></section>
<section class="x-sec"><div class="wrap"><div class="bps">${posts.length ? posts.map((p, i) => card(p, i === 0)).join('\n') : '<p class="intro">The first posts are on their way.</p>'}</div></div></section>`,
});

function postPage(p, others, preview) {
  const path = preview ? '/blog/preview/' : `/blog/${p.slug}/`;
  return shell({
    title: `${p.title} | OrderShed`, description: p.summary, path, image: p.cover, noindex: preview,
    ld: preview ? null : { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.summary,
      datePublished: p.date, dateModified: p.updated, image: p.cover ? SITE + p.cover : undefined, mainEntityOfPage: SITE + path,
      author: { '@type': 'Organization', name: p.byline || 'OrderShed', url: SITE }, publisher: { '@type': 'Organization', name: 'OrderShed', url: SITE } },
    body: `${preview ? '<p class="bprev">Preview. This is not on the website yet.</p>' : ''}<article class="bpost"><header class="wrap"><div class="eyebrow"><a href="/blog/">Blog</a> · ${esc(p.topic)}</div>
<h1>${esc(p.title)}</h1><p class="lede">${esc(p.summary)}</p><p class="bmeta">${p.byline ? esc(p.byline) + ' · ' : ''}${day(p.date)} · ${p.minutes} min read</p></header>
${p.cover ? `<figure class="wrap bcover"><img src="${esc(p.cover)}" alt="${esc(p.cover_alt)}" width="1600" height="900"></figure>` : ''}
<div class="wrap"><div class="btext">${p.body}</div></div></article>
${others.length ? `<section class="x-sec"><div class="wrap"><h2>Read next.</h2><div class="bps bps-3">${others.slice(0, 3).map(o => card(o)).join('\n')}</div></div></section>` : ''}`,
  });
}

const missing = () => shell({ title: 'Post not found | OrderShed', description: '', path: '/blog/', noindex: true,
  body: '<section class="phead" style="--ph:url(/media/warehouse.jpg)"><div class="wrap"><div class="eyebrow">Blog</div><h1>That post isn’t here.</h1><p class="lede">It may have moved or been taken down.</p><div class="ctas"><a class="btn" href="/blog/">See all posts</a></div></div></section>' });

const LIVE = 'public, max-age=0, s-maxage=60, stale-while-revalidate=86400', SHORT = 'public, max-age=0, s-maxage=20';

// want: {sitemap} | {key} | {slug} | {} (the list)
export async function respond(want, get = fetch) {
  const html = (status, body, cache) => ({ status, type: 'text/html; charset=utf-8', body, cache });
  if (want.key !== undefined) {
    const r = /^[\w-]{20,64}$/.test(want.key) ? await floor('post?t=' + want.key, get) : { status: 404 };
    return r.status === 200 ? html(200, postPage(r.data.post, [], true), 'no-store') : html(404, missing(), 'no-store');
  }
  const list = await floor('posts', get);
  // Floor has the Blog app: only its posts count. Not installed or not reachable: the starter posts.
  const posts = list.status === 200 ? list.data.posts : starterPosts();
  const cache = list.status === 200 || list.status === 0 ? LIVE : SHORT;
  if (want.sitemap) return { status: 200, type: 'application/xml; charset=utf-8', cache,
    body: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${SITE}/blog/</loc></url>\n${posts.map(p => `<url><loc>${SITE}/blog/${esc(p.slug)}/</loc><lastmod>${esc(p.updated.slice(0, 10))}</lastmod></url>`).join('\n')}\n</urlset>\n` };
  if (!want.slug) return html(200, listPage(posts), cache);
  const slug = /^[a-z0-9-]{1,90}$/.test(want.slug) ? want.slug : '';
  const others = posts.filter(p => p.slug !== slug);
  if (list.status === 200) {
    const r = posts.some(p => p.slug === slug) ? await floor('post?slug=' + slug, get) : { status: 404 };
    if (r.status === 200) return html(200, postPage(r.data.post, others), LIVE);
    return r.status === 404 ? html(404, missing(), SHORT) : html(503, missing(), 'no-store');
  }
  const own = posts.find(p => p.slug === slug);
  if (own) return html(200, postPage(own, others), cache);
  return list.status === 0 ? html(404, missing(), SHORT) : html(503, missing(), 'no-store'); // 503: Google keeps the page
}
