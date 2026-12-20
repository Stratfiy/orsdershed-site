// Search pages: one data set, many pages. Each page must say something true and useful on its own,
// so the city text, process text and material text are written once each and combined.
// No promises beyond what the rest of the site says: tolerance tiers ±100 µm and ±25 µm, no minimum order.

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const processes = {
  'cnc-turning': {
    name: 'CNC turning', noun: 'turned parts',
    what: 'Shafts, pins, bushes, spacers, sleeves and threaded parts cut on CNC lathes and turn-mill centres from bar.',
    parts: ['Shafts and spindles', 'Bushes, sleeves and spacers', 'Pins, studs and threaded parts', 'Flanged and grooved parts'],
    send: 'A 2D drawing with diameters, lengths, threads and tolerances is enough. A STEP file helps for parts with milled flats or cross holes.',
    cost: 'Bar diameter, length, material grade and the tightest tolerance drive the price. Ordering a few hundred instead of ten usually brings the price per piece down sharply, because set-up is shared.',
  },
  'cnc-milling': {
    name: 'CNC milling', noun: 'milled parts',
    what: 'Brackets, housings, plates, manifolds and fixtures cut on 3-axis and 4-axis machining centres from plate or block.',
    parts: ['Brackets and mounting plates', 'Housings and covers', 'Fixtures and jigs', 'Blocks with tapped holes and pockets'],
    send: 'A STEP file plus a 2D drawing for tolerances, threads and finish. If you only have a PDF drawing, send that and we will check it.',
    cost: 'Block size, the number of set-ups (faces to machine), deep pockets and tight tolerances drive the price. Generous inside corner radii and standard hole sizes keep it down.',
  },
  'sheet-metal-fabrication': {
    name: 'Sheet metal fabrication', noun: 'sheet metal parts',
    what: 'Laser-cut, bent, punched and welded parts: brackets, enclosures, guards, panels and frames, with powder coating or plating.',
    parts: ['Brackets and clips', 'Enclosures and panels', 'Machine guards and covers', 'Welded frames and stands'],
    send: 'A flat pattern (DXF) and a 3D model or 2D drawing with bend directions, sheet thickness and finish.',
    cost: 'Sheet thickness and material, the number of bends, welding and the finish drive the price. Using one thickness across an assembly saves cost.',
  },
};

export const cities = {
  hosur: { name: 'Hosur', state: 'Tamil Nadu', near: 'the SIPCOT industrial areas', note: 'Hosur is one of the clusters our partner shops work in, so parts made and delivered here travel the shortest distance.', buyers: 'automotive, two-wheeler and electrical equipment makers' },
  chennai: { name: 'Chennai', state: 'Tamil Nadu', near: 'Ambattur, Guindy, Sriperumbudur and Oragadam', note: 'Chennai buyers usually get parts by road from our partner shops in Hosur and Tamil Nadu.', buyers: 'automotive, electronics and heavy engineering companies' },
  bengaluru: { name: 'Bengaluru', state: 'Karnataka', near: 'Peenya, Bommasandra and Whitefield', note: 'Peenya is one of the clusters our partner shops work in, so most Bengaluru orders are made close by.', buyers: 'aerospace, electronics, machine-building and hardware start-ups' },
  pune: { name: 'Pune', state: 'Maharashtra', near: 'Chakan, Bhosari, Ranjangaon and Talegaon', note: 'Pune buyers get parts from our partner shops across India, delivered by road with GST paperwork done.', buyers: 'automotive, machine-tool and industrial equipment makers' },
  coimbatore: { name: 'Coimbatore', state: 'Tamil Nadu', near: 'SIDCO, Ganapathy and Kurichi', note: 'Coimbatore buyers get parts from our partner shops in Tamil Nadu and Karnataka.', buyers: 'pump, motor, textile machinery and foundry customers' },
};

export const materials = {
  'aluminium-6061': {
    name: 'Aluminium 6061', h1: 'Aluminium 6061 machined parts.',
    about: 'A general-purpose aluminium alloy: light, easy to machine and good for anodising. Usually supplied in the T6 temper.',
    use: ['Brackets, plates and housings', 'Fixtures and jigs', 'Parts that need anodising', 'Light structural parts'],
    tips: 'Clear or hard anodising adds a few days. If the part needs high strength, ask about 7075 instead.',
  },
  'en8-steel': {
    name: 'EN8 steel', h1: 'EN8 steel machined parts.',
    about: 'A medium-carbon steel (BS 970 080M40, close to AISI 1040). Stronger than mild steel and the usual choice for shafts, pins and studs.',
    use: ['Shafts and axles', 'Pins, studs and bolts', 'Gears and couplings that are not heavily loaded', 'General machine parts'],
    tips: 'EN8 rusts, so specify a finish (zinc plating, blackening or oil). It can be hardened if the drawing asks for it.',
  },
  'en19-steel': {
    name: 'EN19 steel', h1: 'EN19 alloy steel machined parts.',
    about: 'A chromium-molybdenum alloy steel (BS 970 709M40, close to AISI 4140 and 42CrMo4) for parts under high load.',
    use: ['Heavily loaded shafts and spindles', 'Gears and sprockets', 'Bolts and studs for high stress', 'Tooling parts'],
    tips: 'Say whether you need it hardened and tempered, and to what hardness. Heat treatment is done before final machining where tolerances are tight.',
  },
  'ss304': {
    name: 'SS 304 stainless steel', h1: 'SS 304 stainless steel parts.',
    about: 'The most common stainless steel (1.4301). Good corrosion resistance for food, outdoor and general use.',
    use: ['Food and pharma machine parts', 'Fittings and fasteners', 'Covers, guards and enclosures', 'Outdoor parts'],
    tips: 'For marine or chemical exposure, choose SS 316. Stainless takes longer to machine than steel, so it costs more per part.',
  },
  'ss316': {
    name: 'SS 316 stainless steel', h1: 'SS 316 stainless steel parts.',
    about: 'Stainless steel with molybdenum (1.4401) for better resistance to chlorides, salt water and chemicals than SS 304.',
    use: ['Marine and coastal parts', 'Chemical and pharma equipment', 'Pump and process parts', 'Medical and lab fixtures'],
    tips: 'Ask for a mill test certificate with the order if your customer needs material traceability.',
  },
  'brass': {
    name: 'Brass', h1: 'Brass turned and machined parts.',
    about: 'Free-machining brass gives clean threads and a good finish quickly, so turned brass parts are often cheaper than they look.',
    use: ['Fittings, inserts and nozzles', 'Electrical terminals and connectors', 'Bushes and spacers', 'Decorative parts'],
    tips: 'Nickel or chrome plating is common. For drinking-water parts, say so on the request so the right grade is used.',
  },
};

const faqLd = qa => JSON.stringify({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

const faqHtml = qa => `<section class="x-sec"><div class="wrap">
<div class="eyebrow">Questions</div><h2>Before you order.</h2>
<div class="faq" style="margin-top:24px">${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</div></section>
<script type="application/ld+json">${faqLd(qa)}</script>`;

const list = items => `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;

const steps = `<ol class="seq" style="margin-top:28px">
<li><b>Send the drawing</b>PDF, STEP or DXF, or a photo of a sketch. Add quantity and material.</li>
<li><b>Get a price</b>We price it with partner shops and send one quote with GST.</li>
<li><b>Parts are made and checked</b>Every order is inspected against your drawing before dispatch.</li>
<li><b>Delivered with papers</b>GST invoice, e-way bill and inspection report with the parts.</li>
</ol>`;

export function seoPages() {
  const pages = [];

  for (const [pk, p] of Object.entries(processes)) {
    for (const [ck, c] of Object.entries(cities)) {
      const path = `/parts/${pk}-${ck}/`;
      const qa = [
        [`Do you make ${p.noun} in single pieces for ${c.name}?`, 'Yes. OrderShed quotes single prototypes and production runs. There is no minimum order.'],
        [`How accurate are your ${p.noun}?`, 'Two tolerance tiers: ±100 µm for general parts and ±25 µm for precision parts. Tighter than that, ask and we quote it per part.'],
        [`How do I pay?`, 'By bank transfer (NEFT, RTGS or UPI) against a GST invoice. Approved business buyers can pay on 30-day terms.'],
        [`Will I get an inspection report?`, 'Yes. Every order is checked against your drawing before dispatch, and the report comes with the parts.'],
      ];
      const body = `<section class="phead"><div class="wrap">
<div class="eyebrow">${esc(p.name)} · ${esc(c.name)}</div>
<h1>${esc(p.name)} for ${esc(c.name)} buyers.</h1>
<p class="lede">${esc(p.noun[0].toUpperCase() + p.noun.slice(1))} made to your drawing and delivered to ${esc(c.name)} and ${esc(c.near)}. One quote, one GST invoice, inspected before dispatch.</p>
<div class="ctas"><a class="btn" href="/quote/">Upload a drawing</a><a class="btn alt" href="/catalogue/">Standard parts</a></div>
</div></section>

<section class="x-sec"><div class="wrap x-two" style="align-items:start">
<div><div class="eyebrow">What we make</div><h2>${esc(p.name)}.</h2>
<p class="intro" style="margin-top:14px">${esc(p.what)}</p>${list(p.parts)}</div>
<div><div class="eyebrow">For ${esc(c.name)}</div><h2>Close to your line.</h2>
<p class="intro" style="margin-top:14px">${esc(c.note)} Made for ${esc(c.buyers)} in ${esc(c.name)}, ${esc(c.state)}.</p>
<p class="intro" style="margin-top:14px"><b>What to send:</b> ${esc(p.send)}</p></div>
</div></section>

<section class="x-sec sand"><div class="wrap">
<div class="eyebrow">How it works</div><h2>From drawing to your dock.</h2>${steps}
<p class="intro" style="margin-top:24px"><b>What changes the price:</b> ${esc(p.cost)}</p>
</div></section>
${faqHtml(qa)}`;
      pages.push({
        m: { path, nav: '', close: 'buyer',
          title: `${p.name} in ${c.name} | ${p.noun} to drawing | OrderShed`,
          description: `${p.name} for buyers in ${c.name}, ${c.state}: ${p.noun} made to your drawing, no minimum order, inspected, with GST invoice. Upload a drawing for a quote.` },
        body, group: p.name, label: `${p.name} in ${c.name}`,
      });
    }
  }

  for (const [mk, mat] of Object.entries(materials)) {
    const path = `/materials/${mk}/`;
    const qa = [
      [`Can you machine ${mat.name} to a drawing?`, `Yes. Send the drawing with quantity and we quote ${mat.name} parts with GST, in single pieces or production runs.`],
      ['Do you supply a material certificate?', 'Ask for a mill test certificate on the request and it comes with the parts.'],
      ['What tolerances can you hold?', 'Two tiers: ±100 µm and ±25 µm. Tighter than that, ask and we quote it per part.'],
    ];
    const body = `<section class="phead"><div class="wrap">
<div class="eyebrow">Materials · ${esc(mat.name)}</div>
<h1>${esc(mat.h1)}</h1>
<p class="lede">${esc(mat.about)}</p>
<div class="ctas"><a class="btn" href="/quote/">Upload a drawing</a><a class="btn alt" href="/guides/steel-grade-equivalents/">Grade equivalents</a></div>
</div></section>

<section class="x-sec"><div class="wrap x-two" style="align-items:start">
<div><div class="eyebrow">Common uses</div><h2>Where it fits.</h2>${list(mat.use)}</div>
<div><div class="eyebrow">Good to know</div><h2>Before you order.</h2><p class="intro" style="margin-top:14px">${esc(mat.tips)}</p>
<p class="intro" style="margin-top:14px">We make ${esc(mat.name)} parts by <a href="/parts/cnc-turning-hosur/">CNC turning</a>, <a href="/parts/cnc-milling-hosur/">CNC milling</a> and, for sheet grades, <a href="/parts/sheet-metal-fabrication-hosur/">sheet metal fabrication</a>.</p></div>
</div></section>
${faqHtml(qa)}`;
    pages.push({
      m: { path, nav: '', close: 'buyer',
        title: `${mat.name} machining | parts made to drawing | OrderShed`,
        description: `${mat.name} parts machined to your drawing in India: uses, tips and tolerances. No minimum order, inspected, with GST invoice.` },
      body, group: 'Materials', label: mat.name,
    });
  }

  // ---- the hub: every search page linked from one place -----------------------------------
  const groups = {};
  for (const pg of pages) (groups[pg.group] = groups[pg.group] || []).push(pg);
  const hub = `<section class="phead"><div class="wrap">
<div class="eyebrow">Parts and places</div><h1>Parts we make, where we deliver.</h1>
<p class="lede">Custom parts made to drawing for buyers across India. Pick a process and city, or a material.</p>
</div></section>
<section class="x-sec"><div class="wrap"><div class="x-cats">
${Object.entries(groups).map(([g, items]) => `<div class="x-card"><h3>${esc(g)}</h3><ul>${items.map(i => `<li><a href="${i.m.path}">${esc(i.label)}</a></li>`).join('')}</ul></div>`).join('\n')}
<div class="x-card"><h3>Guides</h3><ul><li><a href="/guides/iso-2768-tolerances/">ISO 2768 tolerances</a></li><li><a href="/guides/steel-grade-equivalents/">Steel grade equivalents</a></li><li><a href="/guides/metric-thread-tap-drill-chart/">Metric thread and tap drill chart</a></li></ul></div>
</div></div></section>`;
  pages.push({ m: { path: '/parts/', nav: '', close: 'buyer', title: 'Custom parts by process, city and material | OrderShed',
    description: 'CNC turning, CNC milling and sheet metal parts for buyers in Hosur, Chennai, Bengaluru, Pune and Coimbatore, plus material guides.' }, body: hub });
  return pages;
}
