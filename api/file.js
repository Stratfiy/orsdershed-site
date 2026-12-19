// Team download link: checks our signature, then sends a 5-minute S3 link.
import { checkLink, getUrl, send } from '../lib/common.js';
export default async function handler(req, res) {
  const { k, s } = req.query || {};
  if (!k || !k.startsWith('received/') || !checkLink(k, s)) return send(res, 403, { ok: false, error: 'This link is not valid.' });
  res.setHeader('Cache-Control', 'no-store');
  res.redirect(302, await getUrl(k, k.split('/').pop().replace(/^[a-z0-9]+-/, '')));
}
