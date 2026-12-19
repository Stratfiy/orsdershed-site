// Puts a parsed BOM into the buyer's cart on the OrderShed shop (Floor, ordershed_shop) as lines
// "waiting for a price". Only for buyers who already have a shop login with the same email; for
// everyone else nothing happens here and the request still reaches the team as an enquiry.
// Off until OS_FLOOR_SHOP_URL and OS_FLOOR_SHOP_KEY are set in Vercel.
const clip = (v, n) => String(v ?? '').trim().slice(0, n);

// The team prices by 6 pm India time on the next working day (Monday to Saturday).
export function promisedBy(now = new Date()) {
  const ist = new Date(now.getTime() + 330 * 60000);
  ist.setUTCDate(ist.getUTCDate() + (ist.getUTCDay() === 6 ? 2 : 1));
  ist.setUTCHours(18, 0, 0, 0);
  return new Date(ist.getTime() - 330 * 60000).toISOString().slice(0, 19).replace('T', ' ');
}

export function toWaitingLines(lines, request) {
  const due = promisedBy();
  return lines.filter(l => clip(l.description, 1)).slice(0, 100).map(l => {
    const qty = typeof l.quantity === 'number' && l.quantity > 0 ? l.quantity : 1;
    const part = [l.buyer_ref && `${l.buyer_ref} ·`, l.brand, l.description, l.part_number && `(${l.part_number})`].filter(Boolean).join(' ');
    const details = [
      l.type === 'made' ? 'Made to drawing' : l.type === 'catalogue' ? 'Sourced part' : 'Made or sourced: to check',
      l.standard && `Standard: ${l.standard}`, l.material && `Material: ${l.material}`, l.finish && `Finish: ${l.finish}`,
      l.dimensions && `Size: ${l.dimensions}`,
      l.substitutes === 'allowed' ? 'Equivalent allowed' : l.substitutes === 'not allowed' ? 'No substitute' : '',
      l.notes, typeof l.quantity === 'number' && l.quantity > 0 ? '' : `Quantity not given (${clip(l.quantity, 20) || 'blank'}): confirm with the buyer`,
      l.source && `From: ${l.source}`,
    ].filter(Boolean).join('\n');
    return { part: clip(part, 200), quantity: qty, reference: clip(`Upload ${request.id}`, 200), details: clip(details, 4000), price_promised_by: due };
  });
}

export async function addToCart(lines, request, env = process.env, fetchFn = fetch) {
  const base = (env.OS_FLOOR_SHOP_URL || '').replace(/\/$/, ''), key = env.OS_FLOOR_SHOP_KEY;
  if (!base || !key) return { cart: false, reason: 'off' };
  const body = { email: request.contact.email, lines: toWaitingLines(lines, request) };
  if (!body.lines.length) return { cart: false, reason: 'no lines' };
  try {
    const r = await fetchFn(`${base}/shop/api/v1/waiting`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
    });
    const j = await r.json().catch(() => ({}));
    if (r.status === 404) return { cart: false, reason: 'not a shop buyer' };
    if (!r.ok || !j.ok) return { cart: false, reason: j.error || `HTTP ${r.status}` };
    return { cart: true, order: j.cart, lines: j.lines.length };
  } catch (e) {
    return { cart: false, reason: String(e).slice(0, 200) };
  }
}
