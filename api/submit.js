// Saves the confirmed request permanently, then sends it to the team's Floor with links to every file.
import { getJson, putJson, copy, fileLink, FLOOR, limited, send } from '../lib/common.js';
import { addToCart } from '../lib/shop.js';
export const config = { maxDuration: 30 };
const clip = (v, n) => String(v ?? '').slice(0, n);
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  if (limited(req, 10)) return send(res, 429, { ok: false, error: 'Please try again in an hour.' });
  const b = req.body || {};
  if (b.website) return send(res, 200, { ok: true });
  const c = b.contact || {};
  if (!/^\d{8}-[0-9a-f]{10}$/.test(b.id || '')) return send(res, 400, { ok: false, error: 'Missing request.' });
  if (!c.name || !c.company || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email || '')) return send(res, 400, { ok: false, error: 'Please add your name, company and work email.' });
  let saved;
  try { saved = await getJson(`results/${b.id}.json`); } catch { return send(res, 400, { ok: false, error: 'This request has expired. Please upload again.' }); }
  const lines = (Array.isArray(b.lines) ? b.lines : saved.lines).slice(0, 500).map(l => ({
    description: clip(l.description, 200), part_number: clip(l.part_number, 80), quantity: l.quantity === null || l.quantity === '' ? null : Number(l.quantity) || clip(l.quantity, 20),
    unit: clip(l.unit || 'pcs', 12), type: clip(l.type, 12), category: clip(l.category, 40), material: clip(l.material, 80), finish: clip(l.finish, 80),
    dimensions: clip(l.dimensions, 120), brand: clip(l.brand, 60), buyer_ref: clip(l.buyer_ref, 60), standard: clip(l.standard, 60), spec: clip(l.spec, 160), substitutes: clip(l.substitutes, 12), notes: clip(l.notes, 200), confidence: clip(l.confidence, 8), questions: (l.questions || []).slice(0, 5).map(q => clip(q, 200)), source: clip(l.source, 120) }));
  const files = [];
  for (const f of saved.files.filter(f => f.key)) {
    const dest = f.key.replace(/^uploads\//, 'received/');
    await copy(f.key, dest);
    files.push({ name: f.name, link: fileLink(dest), read: f.ok, notes: f.notes });
  }
  const contact = { name: clip(c.name, 120), company: clip(c.company, 120), email: clip(c.email, 160), phone: clip(c.phone, 30), country: clip(c.country, 60) };
  const request = { id: b.id, received_at: new Date().toISOString(), contact, notes: clip(b.notes, 3000), nda: !!b.nda, needed_by: clip(b.needed_by, 80), files, lines, typed_text: saved.text };
  await putJson(`received/${b.id}/request.json`, request);
  const made = lines.filter(l => l.type === 'made').length, cat = lines.filter(l => l.type === 'catalogue').length;
  const table = lines.map((l, i) => `${i + 1}. [${l.type === 'made' ? 'MADE' : l.type === 'catalogue' ? 'SOURCED' : '?'}] ${l.buyer_ref ? l.buyer_ref + ' · ' : ''}${l.brand ? l.brand + ' ' : ''}${l.description}${l.part_number ? ' (' + l.part_number + ')' : ''}${l.standard ? ' · ' + l.standard : ''}${l.substitutes === 'allowed' ? ' · equivalent OK' : l.substitutes === 'not allowed' ? ' · NO substitute' : ''}${l.notes ? ' · ' + l.notes : ''}${l.spec ? '\n   Spec hint (AI, check before quoting): ' + l.spec : ''} × ${l.quantity ?? '?'} ${l.unit}${l.material ? ' · ' + l.material : ''}${l.finish ? ' · ' + l.finish : ''}${l.dimensions ? ' · ' + l.dimensions : ''}${l.confidence !== 'high' ? ' · confidence ' + l.confidence : ''}${l.questions.length ? '\n   Q: ' + l.questions.join(' | ') : ''}`).join('\n');
  const details = [`BOM upload ${b.id}: ${lines.length} lines (${made} made to drawing, ${cat} sourced).`,
    request.notes && `Buyer notes: ${request.notes}`, contact.country && `Deliver to: ${contact.country}`, request.nda && 'Asked for files to be handled under the mutual NDA.',
    '', 'LINES', table, '', 'FILES (links do not expire)', ...files.map(f => `- ${f.name}: ${f.link}${f.read ? '' : '  [not read automatically]'}`),
    request.typed_text && '\nTYPED BY BUYER\n' + request.typed_text].filter(Boolean).join('\n').slice(0, 4900);
  const fd = new FormData();
  for (const [k, v] of Object.entries({ kind: 'quote', name: contact.name, company: contact.company, email: contact.email, phone: contact.phone, quantity: `${lines.length} lines`, needed_by: request.needed_by, details, page: '/upload/ (BOM parser)' })) fd.append(k, v || '');
  let floor = false, floorError = '';
  try {
    const r = await fetch(FLOOR + 'lead', { method: 'POST', body: fd });
    const j = await r.json().catch(() => ({}));
    floor = !!j.ok; if (!floor) floorError = j.error || `HTTP ${r.status}`;
  } catch (e) { floorError = String(e).slice(0, 200); }
  // Buyers with a shop login also see the lines in their cart, marked "Price coming".
  const shop = await addToCart(lines, request);
  await putJson(`received/${b.id}/status.json`, { floor, floorError, shop, at: new Date().toISOString() });
  if (!floor) console.error('floor', b.id, floorError);
  if (!shop.cart && !['off', 'not a shop buyer', 'no lines'].includes(shop.reason)) console.error('shop', b.id, shop.reason);
  send(res, 200, { ok: true, id: b.id, lines: lines.length, floor, cart: shop.cart });
}
