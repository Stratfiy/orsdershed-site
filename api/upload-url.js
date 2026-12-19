// Gives the browser a short-lived link to upload one file straight to private storage.
import { kindOf, cleanName, newId, putUrl, MAX_BYTES, limited, send } from '../lib/common.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  if (limited(req, 60)) return send(res, 429, { ok: false, error: 'Too many uploads. Please try again in an hour.' });
  const { name, type, size } = req.body || {};
  let { id } = req.body || {};
  if (!name || !kindOf(name)) return send(res, 400, { ok: false, error: 'That file type is not supported yet.' });
  if (!(size > 0) || size > MAX_BYTES) return send(res, 400, { ok: false, error: 'Files must be under 25 MB.' });
  if (!id || !/^\d{8}-[0-9a-f]{10}$/.test(id)) id = newId();
  const key = `uploads/${id}/${Date.now().toString(36)}-${cleanName(name)}`;
  const ct = type || 'application/octet-stream';
  send(res, 200, { ok: true, id, key, url: await putUrl(key, ct), contentType: ct });
}
