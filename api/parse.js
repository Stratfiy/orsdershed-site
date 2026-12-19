// Reads the uploaded files with Claude on Bedrock (India) and returns part lines.
import { getBytes, putJson, limited, send } from '../lib/common.js';
import { parseFile } from '../lib/parse.js';
export const config = { maxDuration: 60 };
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  if (limited(req, 10)) return send(res, 429, { ok: false, error: 'You have reached the limit for now. Please try again in an hour.' });
  const { id, files = [], text = '' } = req.body || {};
  if (!/^\d{8}-[0-9a-f]{10}$/.test(id || '')) return send(res, 400, { ok: false, error: 'Missing upload.' });
  const list = files.filter(f => f && typeof f.key === 'string' && f.key.startsWith(`uploads/${id}/`)).slice(0, 10);
  if (!list.length && !text.trim()) return send(res, 400, { ok: false, error: 'Add a file or type your parts.' });
  const jobs = list.map(async f => {
    try {
      const r = await parseFile(await getBytes(f.key), f.name);
      return { name: f.name, key: f.key, ok: true, notes: r.file_notes, lines: (r.lines || []).map(l => ({ ...l, source: l.source || f.name })) };
    } catch (e) {
      console.error('parse', f.name, e);
      return { name: f.name, key: f.key, ok: false, notes: 'We could not read this file automatically. It will still be sent to our engineer.', lines: [] };
    }
  });
  if (text.trim()) jobs.push(parseFile(Buffer.from(text.slice(0, 20000)), 'typed-list.txt').then(r => ({ name: 'Typed list', ok: true, notes: r.file_notes, lines: r.lines || [] })).catch(() => ({ name: 'Typed list', ok: false, notes: 'Could not read the typed list.', lines: [] })));
  const results = await Promise.all(jobs);
  const out = { id, at: new Date().toISOString(), files: results.map(({ lines, ...r }) => r), text: text.slice(0, 20000), lines: results.flatMap(r => r.lines) };
  await putJson(`results/${id}.json`, out);
  send(res, 200, { ok: true, ...out });
}
