// /blog/, /blog/<post>/, /blog/preview/?t=<key> and /blog-sitemap.xml (see the rewrites in vercel.json).
import { respond } from '../lib/blog.js';
export default async function handler(req, res) {
  const q = req.query || {}, one = v => String(Array.isArray(v) ? v[0] : v ?? '');
  const want = q.sitemap ? { sitemap: true } : q.preview ? { key: one(q.t) } : { slug: one(q.slug) };
  const r = await respond(want);
  res.setHeader('Content-Type', r.type);
  res.setHeader('Cache-Control', r.cache);
  res.status(r.status).send(r.body);
}
