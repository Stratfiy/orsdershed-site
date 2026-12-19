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
      const cad = /\.(step|stp|iges|igs|dxf|dwg)$/i.test(f.name);
      return { name: f.name, key: f.key, ok: true, notes: r.file_notes, lines: (r.lines || []).map(l => ({ ...l, source: l.source || f.name, questions: (l.questions || []).filter(q => cad || !/3D model/i.test(q)) })) };
    } catch (e) {
      console.error('parse', f.name, e);
      return { name: f.name, key: f.key, ok: false, notes: 'We could not read this file automatically. It will still be sent to our engineer.', lines: [] };
    }
  });
  if (text.trim()) jobs.push(parseFile(Buffer.from(text.slice(0, 20000)), 'typed-list.txt').then(r => ({ name: 'Typed list', ok: true, notes: r.file_notes, lines: r.lines || [] })).catch(() => ({ name: 'Typed list', ok: false, notes: 'Could not read the typed list.', lines: [] })));
  const results = await Promise.all(jobs);
  const out = { id, at: new Date().toISOString(), files: results.map(({ lines, ...r }) => r), text: text.slice(0, 20000), lines: mergeSame(results.flatMap(r => r.lines)) };
  await putJson(`results/${id}.json`, out);
  send(res, 200, { ok: true, ...out });
}

// The same part often appears in the BOM, its drawing and a scan: show it once, keeping every detail.
const norm = v => String(v || '').toLowerCase().replace(/rev(ision)?[:\s]*[a-z0-9]+/g, '').replace(/[^a-z0-9]/g, '');
function mergeSame(lines) {
  const out = [];
  for (const l of lines) {
    const pn = norm(l.part_number), d = norm(l.description);
    const hit = out.find(o => (pn && norm(o.part_number) && (norm(o.part_number).startsWith(pn) || pn.startsWith(norm(o.part_number))))
      || (!pn && !norm(o.part_number) && d && norm(o.description) === d && o.type === l.type));
    if (!hit) { out.push({ ...l, questions: [...(l.questions || [])] }); continue; }
    for (const k of ['material', 'finish', 'dimensions', 'part_number', 'category']) if (String(l[k] || '').length > String(hit[k] || '').length) hit[k] = l[k];
    if (hit.quantity == null) hit.quantity = l.quantity;
    else if (l.quantity != null && Number(l.quantity) !== Number(hit.quantity)) hit.questions.push(`Quantities differ between files: ${hit.quantity} and ${l.quantity}. Which is right?`);
    for (const q of l.questions || []) if (!hit.questions.includes(q)) hit.questions.push(q);
    if (l.source && !String(hit.source).includes(l.source)) hit.source = `${hit.source}; ${l.source}`;
    const rank = { high: 3, medium: 2, low: 1 };
    if ((rank[l.confidence] || 0) > (rank[hit.confidence] || 0)) hit.confidence = l.confidence;
  }
  return out;
}
