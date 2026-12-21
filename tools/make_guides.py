# Writes the answer-first category and industry pages into pages/.
# Each page: two-line answer, key numbers with named sources, technical tables,
# what to send us, FAQ (visible and as FAQPage markup), sources, last-updated date.
# Rules: no supplier names we have not signed, no prices, no promises the site does not make elsewhere.
import json, html, pathlib

UPDATED = '2026-12-21'
UPDATED_TEXT = '21 December 2026'
SITE = 'https://www.ordershed.com'
here = pathlib.Path(__file__).resolve().parent.parent

def table(head, rows):
    h = ''.join(f'<th>{c}</th>' for c in head)
    b = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<div class="gtab"><table><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table></div>'

def strip(s):
    import re
    return html.unescape(re.sub(r'<[^>]+>', '', s))

def page(p):
    faq_ld = {'@context': 'https://schema.org', '@type': 'FAQPage',
              'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in p['faq']]}
    art_ld = {'@context': 'https://schema.org', '@type': 'Article', 'headline': strip(p['h1']).rstrip('.'),
              'description': p['description'], 'dateModified': UPDATED, 'datePublished': UPDATED,
              'mainEntityOfPage': SITE + p['path'], 'inLanguage': 'en-IN',
              'author': {'@type': 'Organization', 'name': 'OrderShed', 'url': SITE + '/'},
              'publisher': {'@type': 'Organization', 'name': 'OrderShed', 'url': SITE + '/', 'logo': SITE + '/logo.svg'},
              'about': p['about']}
    crumbs = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'OrderShed', 'item': SITE + '/'},
        {'@type': 'ListItem', 'position': 2, 'name': p['crumb'][0], 'item': SITE + p['crumb'][1]},
        {'@type': 'ListItem', 'position': 3, 'name': strip(p['h1']).rstrip('.'), 'item': SITE + p['path']}]}
    meta = {'path': p['path'], 'nav': p['nav'], 'title': p['title'], 'description': p['description'], 'close': 'buyer', 'ld': [art_ld, faq_ld, crumbs]}
    out = [f'<!--{json.dumps(meta, ensure_ascii=False)}-->']
    out.append(f'''<section class="phead"><div class="wrap">
<div class="eyebrow">{p['eyebrow']}</div><h1>{p['h1']}</h1>
<p class="lede">{p['answer']}</p>
<div class="ctas"><a class="btn" href="{{{{QUOTE}}}}">{p['cta']}</a><a class="btn alt" href="#faq">Questions</a></div>
<p class="note" style="margin-top:18px;color:rgba(255,255,255,.78)">Last updated {UPDATED_TEXT}.</p>
</div></section>''')
    for sec in p['sections']:
        cls = 'x-sec sand' if sec.get('sand') else 'x-sec'
        body = sec.get('html', '')
        out.append(f'<section class="{cls}"><div class="wrap">\n<div class="eyebrow">{sec["eyebrow"]}</div><h2>{sec["h2"]}</h2>\n{body}\n</div></section>')
    faq = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in p['faq'])
    out.append(f'<section class="x-sec sand" id="faq"><div class="wrap">\n<div class="eyebrow">Questions</div><h2>Common questions.</h2>\n<div class="faq" style="margin-top:24px">{faq}</div>\n</div></section>')
    src = ''.join(f'<li><a href="{u}" rel="noopener">{t}</a></li>' for t, u in p['sources'])
    out.append(f'<section class="x-sec"><div class="wrap">\n<div class="eyebrow">Sources</div><h2>Where the numbers come from.</h2>\n<ul class="intro" style="margin-top:14px">{src}</ul>\n<p class="note" style="margin-top:14px">Figures are as published by the sources above. Technical summaries are for quick reference; for contracts, use the standard or the maker\'s data sheet.</p>\n</div></section>')
    return '\n'.join(out) + '\n'

P = lambda s: f'<p class="intro" style="margin-top:14px">{s}</p>'
UL = lambda items: '<ul class="intro" style="margin-top:14px">' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'

pages = {}

# ---------------------------------------------------------------- packaging spares
pages['spares-packaging.html'] = dict(
  path='/industries/packaging-machinery-spares/', nav='catalogue', crumb=('Industries', '/industries/'),
  title='Spares for imported packaging machines in India | OrderShed',
  description='Sealing jaws, heaters, cutting knives, PTFE belts, change parts and the bearings, sensors and drives inside imported form-fill-seal, cartoning, labelling and wrapping machines, sourced or made in India.',
  eyebrow='Industries · Packaging machines', h1='Spares for imported packaging machines.',
  answer='Most high-speed packaging lines in India run on imported machines, and their wear parts are slow and expensive to get from the original maker. OrderShed sources standard spares from makers and authorised sellers, and makes change parts and wear parts to drawing or sample in India.',
  cta='Send a part or a photo',
  about=['Packaging machinery', 'Spare parts', 'Form-fill-seal machines', 'Change parts'],
  sections=[
    dict(eyebrow='Why it matters', h2='High-end lines are imported.', html=
      P('Indian makers cover much of the entry-level market, while advanced packaging lines are largely bought from European makers. Italy alone supplied about 22.6% of India\'s packaging machinery imports in 2020, and the Indian packaging machinery market is put at about €2.3 billion.')
      + P('Every imported line needs wear parts for years after it is installed. Waiting weeks for a sealing jaw or a cutting knife from the original maker stops the line; a part made or sourced in India keeps it running.')),
    dict(eyebrow='What we supply', h2='Wear parts by machine area.', sand=True, html=table(
      ['Machine area', 'Typical spares', 'How we get them'],
      [['Sealing', 'Horizontal and vertical sealing jaws, heater cartridges, J and K type thermocouples, PTFE-coated tape and fabric', 'Jaws made to drawing or sample; heaters, thermocouples and PTFE sourced'],
       ['Cutting', 'Serrated and zig-zag knives, anvils, perforating blades', 'Made to drawing or sample in tool steel'],
       ['Forming and film feed', 'Forming collars and tubes, film pull belts, idler rollers', 'Collars and rollers made to drawing; belts sourced'],
       ['Handling', 'Suction cups, grippers, guide rails, star wheels, change parts and format parts', 'Change parts machined in plastics or stainless steel'],
       ['Drives and motion', 'Timing belts and pulleys, bearings, couplings, gearboxes', 'Sourced from makers and authorised sellers'],
       ['Controls', 'Registration-mark sensors, proximity sensors, encoders, servo motors and drives', 'Sourced; the exact part number is needed']])),
    dict(eyebrow='Made to drawing', h2='Change parts and format parts.', html=
      P('Change parts are the size-specific parts you swap when the pack changes: star wheels, guide rails, pockets, bucket inserts and feed screws. They are usually machined from food-safe plastics such as UHMW-PE and acetal (POM), or from stainless steel 304 or 316.')
      + P('Send a drawing, a 3D model or the old part. Our partner machine shops in India make them, and every custom order is inspected before it ships.')
      + table(['Material', 'Common use', 'Notes'],
        [['UHMW-PE', 'Star wheels, guides, wear strips', 'Low friction, quiet, good wear resistance'],
         ['Acetal (POM)', 'Feed screws, cams, precise small parts', 'Stiff, machines to tight tolerances'],
         ['Stainless 304 / 316', 'Parts in wash-down or product contact', 'Choose 316 where cleaning chemicals or salt are used'],
         ['Tool steel (D2 and similar)', 'Knives, anvils, punches', 'Hardened after machining']])),
    dict(eyebrow='To quote fast', h2='What to send us.', sand=True, html=UL([
      'Machine make, model and serial number (a photo of the nameplate is enough)',
      'The maker\'s part number, if you have it',
      'A drawing, or photos of the old part with a ruler in the picture',
      'Material and any coating, if known (PTFE, hard chrome, anodising)',
      'Quantity, and how many machines use the part']) + P('<a href="{{QUOTE}}">Send it here</a>. We reply with one delivered price, with GST.')),
  ],
  faq=[
    ('Can you make a sealing jaw without the original drawing?', 'Often, yes. With the old jaw, or clear photos and key dimensions, a partner shop can reverse-engineer it. Heating, knurl pattern and surface finish matter, so we confirm these with you before machining.'),
    ('Do you supply parts made by the original machine maker?', 'Where the maker or its authorised seller will supply us, yes. Where only the original part will do, we tell you; where an equivalent or a made-to-drawing part works, we offer that.'),
    ('Which materials are safe for parts that touch food or medicine?', 'Stainless steel 316 and food-grade plastics such as UHMW-PE, acetal and PTFE are common choices. Ask for the material certificate and food-contact declaration with the order.'),
    ('Is there a minimum order?', 'No. One spare is fine; ordering a few more of fast-wearing parts usually lowers the price per piece because set-up is shared.'),
  ],
  sources=[('PrintWeek India: Italy the largest exporter of packaging machinery to India (22.59% share, 2020)', 'https://printweek.in/news/dr-liberatori-italy-is-the-largest-exporter-of-packaging-machinery-to-india-55458'),
           ('Packmedia / MECS: India packaging machinery market €2.309 billion, local production covers the low end', 'https://packmedia.net/node/12016')])

# ---------------------------------------------------------------- food machinery spares
pages['spares-food.html'] = dict(
  path='/industries/food-processing-machinery-spares/', nav='catalogue', crumb=('Industries', '/industries/'),
  title='Spares for imported food processing machines in India | OrderShed',
  description='Food-grade seals and gaskets, conveyor belts, scraper and mixer blades, screens, stainless bearings and wash-down motors and sensors for imported food processing machines, sourced or made in India.',
  eyebrow='Industries · Food processing machines', h1='Spares for imported food processing machines.',
  answer='India imports a large share of its food processing machinery, and those machines need food-safe spares that keep their hygiene rating. OrderShed sources standard spares with the right food-contact papers and makes stainless and plastic parts to drawing in India.',
  cta='Send a part or a photo',
  about=['Food processing machinery', 'Spare parts', 'Food-grade materials', 'Hygienic design'],
  sections=[
    dict(eyebrow='Why it matters', h2='Imported machines, local downtime.', html=
      P('India imported about US$843 million of food processing equipment, with China supplying about 41% of it according to a government study reported in December 2025.')
      + P('A food plant cannot fit just any replacement part: anything that touches the product has to be made of a food-safe material and come with the papers to prove it.')),
    dict(eyebrow='What we supply', h2='Spares by machine area.', sand=True, html=table(
      ['Machine area', 'Typical spares', 'What to check'],
      [['Seals and gaskets', 'O-rings, lip seals, flange and door gaskets in EPDM, silicone, FKM or PTFE', 'Food-contact grade; temperature and cleaning-chemical range'],
       ['Conveying', 'Modular plastic belts, PU and PVC belts, sprockets, wear strips, rollers', 'Food-grade material, belt pitch and width'],
       ['Mixing and cutting', 'Scraper blades, mixer paddles, cutting knives, slicer blades', 'Stainless grade, hardness, edge geometry'],
       ['Sieving', 'Screens and meshes, sieve frames', 'Mesh size, wire grade, frame drawing'],
       ['Drives', 'Stainless or food-grease bearings, gearmotors, couplings', 'Lubricant registered for incidental food contact (H1)'],
       ['Electrical', 'Wash-down motors, IP69K sensors, cable glands', 'Protection rating for high-pressure cleaning']])),
    dict(eyebrow='Food-contact basics', h2='What the papers should show.', html=table(
      ['Item', 'Common requirement', 'Notes'],
      [['Metal in product contact', 'Stainless steel 304 or 316 / 316L', '316L for salt, acid or aggressive cleaning'],
       ['Plastics and rubber', 'Compliant with US FDA 21 CFR (for example 177.2600 for rubber) or EU Regulation 1935/2004', 'Ask for the declaration of compliance'],
       ['Lubricants', 'NSF H1 registered where incidental contact is possible', 'Applies to bearings and gearboxes near the product'],
       ['Design', 'Hygienic design principles such as EHEDG guidelines', 'Smooth surfaces, no crevices, drainable']])
      + P('We pass on the maker\'s material certificates and food-contact declarations with every order where they apply.')),
    dict(eyebrow='To quote fast', h2='What to send us.', sand=True, html=UL([
      'Machine make, model and serial number',
      'The maker\'s part number, if you have it',
      'A drawing, or photos of the old part with a ruler in the picture',
      'Whether the part touches the product, and how it is cleaned (CIP, hot water, caustic, high pressure)',
      'Quantity']) + P('<a href="{{QUOTE}}">Send it here</a>. We reply with one delivered price, with GST.')),
  ],
  faq=[
    ('What does food-grade mean for a spare part?', 'The material is allowed to touch food under a recognised rule, such as US FDA 21 CFR or EU Regulation 1935/2004, and the seller can show a declaration saying so. Stainless steel 304/316, and certain grades of EPDM, silicone, FKM, PTFE, UHMW-PE and acetal are common choices.'),
    ('Can you make stainless steel parts to drawing?', 'Yes. Machined, sheet metal and welded parts in 304 and 316 are made in our partner shops in India and inspected before they ship.'),
    ('What is an H1 lubricant?', 'A lubricant registered (for example by NSF) as acceptable where incidental contact with food is possible. Bearings and gearboxes near the product usually need one.'),
    ('Is there a minimum order?', 'No. One spare is fine.'),
  ],
  sources=[('Mint (Dec 2025): China accounts for 41% of India\'s $843 million food-processing equipment imports', 'https://www.magzter.com/ar/stories/newspaper/Mint-Ahmedabad/INDIA-MULLS-FOOD-EQUIPMENT-QCO-AS-CHINA-IMPORTS-SOAR'),
           ('EU Regulation (EC) No 1935/2004 on food-contact materials', 'https://eur-lex.europa.eu/eli/reg/2004/1935/oj'),
           ('US FDA 21 CFR Part 177: indirect food additives, polymers', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-177')])

# ---------------------------------------------------------------- undercarriage
pages['parts-undercarriage.html'] = dict(
  path='/catalogue/excavator-undercarriage-parts/', nav='catalogue', crumb=('Catalogue', '/catalogue/'),
  title='Excavator undercarriage parts in India: chains, rollers, idlers | OrderShed',
  description='Track chains, track shoes, track and carrier rollers, idlers, sprockets and track bolts for excavators and dozers, with how to measure wear and what to send for a quote.',
  eyebrow='Catalogue · Construction equipment', h1='Excavator undercarriage parts.',
  answer='The undercarriage is the biggest wear cost on a tracked machine. OrderShed sources track chains, shoes, rollers, idlers and sprockets for excavators and dozers from undercarriage makers and authorised sellers, delivered in India with one invoice.',
  cta='Send a part number',
  about=['Excavator undercarriage', 'Track chain', 'Track rollers', 'Construction equipment spares'],
  sections=[
    dict(eyebrow='The market', h2='A large and busy fleet.', html=
      P('India sold 1,36,995 construction equipment units in FY26 and is the world\'s third-largest market for construction equipment, according to the Indian Construction Equipment Manufacturers\' Association (ICEMA). Earthmoving equipment was about 71% of that, at 97,236 units.')
      + P('ICEMA also notes that excavators and other high-technology equipment still rely on imported parts. Every one of these machines wears out its undercarriage several times in its life.')),
    dict(eyebrow='What we supply', h2='Undercarriage parts.', sand=True, html=table(
      ['Part', 'What it does', 'What we need to quote'],
      [['Track chain (link assembly)', 'Links, pins and bushes that carry the machine', 'Machine model, pitch, number of links, sealed or sealed-and-lubricated'],
       ['Track shoes', 'Grip and spread the load', 'Width, single, double or triple grouser, bolt pattern'],
       ['Track (bottom) rollers', 'Carry the machine weight on the chain', 'Machine model or part number, single or double flange'],
       ['Carrier (top) rollers', 'Hold the upper run of the chain', 'Machine model or part number'],
       ['Front idler', 'Guides the chain at the front, works with the track adjuster', 'Machine model or part number'],
       ['Sprocket or segments', 'Drives the chain', 'Number of teeth, bolt holes, machine model'],
       ['Track bolts and nuts', 'Fix shoes to links', 'Size and grade; replace with new shoes']])),
    dict(eyebrow='Measure before you buy', h2='How undercarriage wear is checked.', html=
      P('Each machine maker publishes wear limits for its models. Measure the same points each time and compare them with the maker\'s chart to get a percentage worn:')
      + table(['Point', 'How to measure', 'What it tells you'],
        [['Track pitch', 'Over several links (often 4) with the chain under tension', 'Pin and bush internal wear; a stretched chain wears the sprocket fast'],
         ['Link height', 'From the link rail to the pin boss', 'Wear on the surface the rollers run on'],
         ['Bush outside diameter', 'Calipers on the bush where the sprocket bears', 'Whether pins and bushes can be turned or must be replaced'],
         ['Roller and idler tread', 'Tread diameter or depth', 'Whether rollers are near their limit'],
         ['Sprocket teeth', 'Tooth height and shape', 'Hooked or pointed teeth mean replace']])
      + P('Common practice is to replace the sprocket together with a worn chain: a new sprocket on a stretched chain, or the other way round, wears out quickly.')),
    dict(eyebrow='To quote fast', h2='What to send us.', sand=True, html=UL([
      'Machine make, model and serial number',
      'Part numbers from the old parts or the parts book',
      'Your wear measurements, if you have them',
      'Shoe width and grouser type',
      'Quantity, and where the machine is']) + P('<a href="{{QUOTE}}">Send it here</a>. We reply with one delivered price, with GST.')),
  ],
  faq=[
    ('Should I replace the whole undercarriage at once?', 'Not always. Rollers, idlers, chain and sprocket wear at different rates. Measure each one against the maker\'s wear chart; replace together the parts that run against each other, such as chain and sprocket.'),
    ('What is the difference between sealed and sealed-and-lubricated chain?', 'Sealed chain keeps dirt out of the pin and bush joint. Sealed-and-lubricated chain also holds oil inside the joint, which reduces internal wear and usually lasts longer in heavy work.'),
    ('Do you supply original or aftermarket parts?', 'Both, depending on what you need and what the makers will supply. We tell you which you are getting, and the maker, before you order.'),
    ('Can you supply bucket teeth and wear parts too?', 'Yes. Send the machine model, the adapter or tooth system and the part numbers.'),
  ],
  sources=[('ICEMA via Autocar Professional: FY26 sales 1,36,995 units; India the third-largest market', 'https://www.autocarpro.in/news/indian-construction-equipment-industry-sees-2-sales-decline-in-fy26-amid-slower-infrastructure-execution-132488'),
           ('ICEMA via Outlook Business: earthmoving equipment 97,236 units, about 71% share', 'https://www.outlookbusiness.com/industry/construction-equipment-sales-dip-2-pc-in-fy26-despite-32-pc-export-surge-icema'),
           ('ICEMA via Autocar Professional: excavators still rely on imported parts', 'https://www.autocarpro.in/news/india-to-become-2nd-largest-construction-equipment-market-by-2030-icema-132492')])

# ---------------------------------------------------------------- harmonic reducers
pages['parts-harmonic.html'] = dict(
  path='/catalogue/harmonic-reducers/', nav='catalogue', crumb=('Catalogue', '/catalogue/'),
  title='Harmonic (strain wave) reducers in India: sizes, ratios, selection | OrderShed',
  description='How strain wave (harmonic) reducers work, common sizes and ratios, how they compare with cycloidal and planetary gearboxes for robot joints, and what to send to get one sourced in India.',
  eyebrow='Catalogue · Robotics and motion', h1='Harmonic reducers.',
  answer='A harmonic (strain wave) reducer gives a high reduction ratio with almost no backlash in a small, light package, which is why it sits in most robot wrists and cobot joints. OrderShed sources component sets and complete units for robotics teams and machine builders in India.',
  cta='Send a size and ratio',
  about=['Strain wave gear', 'Harmonic reducer', 'Robot joint', 'Precision gearbox'],
  sections=[
    dict(eyebrow='How it works', h2='Three parts, one flexing gear.', html=table(
      ['Part', 'What it is', 'What it does'],
      [['Wave generator', 'An elliptical cam inside a thin, flexible ball bearing', 'Input: turns with the motor and flexes the flexspline'],
       ['Flexspline', 'A thin-walled steel cup or hat with external teeth', 'Output in most layouts; has slightly fewer teeth than the circular spline'],
       ['Circular spline', 'A rigid ring with internal teeth', 'Usually fixed to the housing']])
      + P('The elliptical wave generator pushes the flexspline into the circular spline at two points. Because the flexspline has fewer teeth (typically two fewer), each turn of the input moves the output back by a tiny amount. The ratio is the flexspline tooth count divided by the difference in tooth counts, so 200 and 202 teeth give 100:1.')
      + P('The teeth are always in mesh across a wide area, so the gear has virtually no backlash and keeps its stiffness across the torque range.')),
    dict(eyebrow='Sizes and ratios', h2='What is commonly available.', sand=True, html=
      P('Strain wave gears come in standard sizes, roughly from 8 to 100 depending on the series, with single-stage ratios from about 30:1 to 160:1. Typical figures for one widely used maker\'s robot-grade series:')
      + table(['Size', 'Ratios', 'Outer diameter (mm)', 'Repeated peak torque (Nm)'],
        [['14', '50 to 100', '70', '23 to 36'], ['17', '50 to 120', '80', '44 to 70'], ['20', '50 to 160', '90', '73 to 120'],
         ['25', '50 to 160', '110', '127 to 229'], ['32', '50 to 160', '142', '281 to 484'], ['40', '50 to 160', '170', '523 to 841']])
      + '<p class="note" style="margin-top:12px">Figures from one maker\'s published catalogue for a robot-grade hollow-shaft series; other series differ. Always size from the data sheet of the exact model.</p>'),
    dict(eyebrow='Choosing a reducer', h2='Harmonic, cycloidal or planetary?', html=table(
      ['', 'Harmonic (strain wave)', 'Cycloidal / RV', 'Precision planetary'],
      [['Ratio in one stage', '30 to 160:1', 'About 30 to 200:1', 'About 3 to 10:1 per stage'],
       ['Backlash', 'Virtually zero', 'Very low', 'Low, a few arc-minutes'],
       ['Size and weight', 'Smallest and lightest for the ratio', 'Larger, heavier', 'Compact at low ratios'],
       ['Shock load', 'Moderate', 'High', 'High'],
       ['Typical robot use', 'Wrists, cobot joints, small arms', 'Base and shoulder of heavy robots', 'Linear axes, AGV drives, gantries']])
      + P('For a small arm or a cobot, harmonic reducers are the usual choice for the wrist and elbow; heavier base axes often use cycloidal units.')),
    dict(eyebrow='To quote fast', h2='What to send us.', sand=True, html=UL([
      'Size and ratio (for example size 20, 100:1), or the maker\'s full model code',
      'Component set or complete unit with output bearing; hollow shaft or not',
      'Motor flange or input shaft, if it is a gearhead',
      'Load: peak torque, average torque and speed, if you are sizing a new joint',
      'Quantity']) + P('<a href="{{QUOTE}}">Send it here</a>. We reply with one delivered price, with GST.')),
  ],
  faq=[
    ('What is the difference between a component set and a unit?', 'A component set is just the three gear parts; you design the housing and bearings. A unit comes with its own housing and output bearing (often a cross-roller bearing), ready to bolt in.'),
    ('Why do robot joints use harmonic reducers?', 'They give a high ratio with virtually no backlash in a light, compact package, so the joint can position accurately without a heavy gearbox at the end of the arm.'),
    ('How do I pick the size?', 'From the peak and average torque the joint must carry, the speed, the required life and the space available. Use the maker\'s sizing method on its data sheet; we can check a selection with you.'),
    ('Do harmonic reducers need maintenance?', 'Most are greased for life within their rated duty. Follow the maker\'s lubrication guidance, especially at high speed or high temperature.'),
  ],
  sources=[('Harmonic Drive SE: robot-grade gear series, sizes 14 to 65, ratios 50 to 160, outer diameters and peak torques', 'https://harmonicdrive.de/fileadmin/user_upload/Robotik_EN_2022_final.pdf'),
           ('Harmonic Drive SE: strain wave gear technology, three components, backlash-free operation', 'https://harmonicdrive.de/en/technology/harmonic-drive-gears'),
           ('Harmonic Drive SE: product ranges with sizes 8 to 100 and ratios 30 to 160', 'https://harmonicdrive.de/en/products')])

# ---------------------------------------------------------------- fasteners
pages['parts-fasteners.html'] = dict(
  path='/catalogue/industrial-fasteners/', nav='catalogue', crumb=('Catalogue', '/catalogue/'),
  title='Industrial fasteners in India: grades, standards, BIS rules | OrderShed',
  description='Bolt and nut grades (8.8, 10.9, 12.9, A2-70, A4-80), common ISO and DIN standards, the BIS quality control orders that apply to fasteners in India, and what to send for a quote.',
  eyebrow='Catalogue · Fasteners', h1='Industrial fasteners.',
  answer='OrderShed supplies bolts, screws, nuts, washers, studs, rivets and inserts in steel and stainless grades, with the BIS certification India now requires. Below: how to read a grade, which standard is which, and what the rules mean for imports.',
  cta='Send a fastener list',
  about=['Fasteners', 'Bolt grades', 'ISO 898-1', 'BIS quality control order'],
  sections=[
    dict(eyebrow='The rules in India', h2='Fasteners need the BIS mark.', html=
      P('Under the Bolts, Nuts and Fasteners (Quality Control) Order, covered fasteners cannot be made, sold, imported or stocked in India unless they carry the BIS Standard Mark under a licence. This applies to foreign makers as well as Indian ones, so an imported fastener is only legal to sell if its maker holds a BIS licence. A separate order covers cross-recessed screws.')
      + P('The orders have narrow exceptions, such as goods imported by a manufacturer to make products for export; check the current order for your case. When we source fasteners, we check the maker\'s BIS licence before quoting.')),
    dict(eyebrow='Reading a grade', h2='What 8.8, 10.9 and A4-80 mean.', sand=True, html=
      P('For carbon and alloy steel bolts (ISO 898-1, adopted in India in the IS 1367 series), the first number × 100 is the nominal tensile strength in MPa, and the second number is the ratio of yield to tensile strength in tenths. For stainless steel (ISO 3506), the letter and digit give the steel family, and the number after the dash × 10 is the minimum tensile strength in MPa.')
      + table(['Grade', 'Nominal tensile (MPa)', 'Nominal yield (MPa)', 'Typical use'],
        [['4.6', '400', '240', 'Light, non-critical joints'],
         ['8.8', '800', '640', 'General machinery; the most common structural grade'],
         ['10.9', '1000', '900', 'High-load joints, automotive, heavy machinery'],
         ['12.9', '1200', '1080', 'Highest-strength socket screws, tooling, dies'],
         ['A2-70', '700 (min.)', '450 (min.)', 'Stainless (304 family), general corrosion resistance'],
         ['A4-80', '800 (min.)', '600 (min.)', 'Stainless (316 family), marine, chemical, food']])
      + '<p class="note" style="margin-top:12px">Nominal values for quick reference; the standard gives minimums by size. Match nut grade to bolt grade (for example an 8 nut on an 8.8 bolt).</p>'),
    dict(eyebrow='Which standard is which', h2='ISO and old DIN numbers.', html=table(
      ['Part', 'ISO', 'Old DIN', 'Indian standard'],
      [['Socket head cap screw', 'ISO 4762', 'DIN 912', 'IS 2269'],
       ['Hex bolt, part thread', 'ISO 4014', 'DIN 931', 'IS 1364 (Part 1)'],
       ['Hex screw, full thread', 'ISO 4017', 'DIN 933', 'IS 1364 (Part 2)'],
       ['Hex nut, style 1', 'ISO 4032', 'DIN 934', 'IS 1364 (Part 3)'],
       ['Countersunk socket screw', 'ISO 10642', 'DIN 7991', 'IS 6761'],
       ['Plain washer', 'ISO 7089', 'DIN 125', 'IS 2016']])
      + '<p class="note" style="margin-top:12px">Old DIN and new ISO parts are close but not always identical (for example some hex sizes across flats changed). Quote the standard you need.</p>'),
    dict(eyebrow='To quote fast', h2='What to send us.', sand=True, html=UL([
      'A list with type, size and length (for example M10 × 40, ISO 4762)',
      'Grade or material (8.8, 10.9, A2-70, A4-80)',
      'Finish: plain, zinc, zinc-flake, hot-dip galvanised, black oxide',
      'Quantity per line',
      'Whether you need test certificates (EN 10204 3.1)']) + P('<a href="{{QUOTE}}">Send it here</a>, as a spreadsheet if you like. We reply with one delivered price, with GST.')),
  ],
  faq=[
    ('Can I import fasteners into India without BIS certification?', 'Covered fasteners need the BIS Standard Mark under a licence held by the maker, whether made in India or abroad. Exceptions in the order, such as imports by a manufacturer for making export products, are narrow; check the current order for your case.'),
    ('What is the difference between 8.8 and 10.9 bolts?', 'A 10.9 bolt has a nominal tensile strength of 1000 MPa and yield of 900 MPa, against 800 and 640 MPa for 8.8. It carries more load at the same size but is more sensitive to hydrogen embrittlement if electroplated.'),
    ('Is A4 stainless better than A2?', 'A4 (316 family) contains molybdenum and resists chlorides, acids and salt better than A2 (304 family). Use A4 for marine, chemical and food plants; A2 is fine for most indoor use.'),
    ('Do you supply small quantities?', 'Yes. Mixed lists with many small lines are normal for us and ship on one invoice.'),
  ],
  sources=[('Bolts, Nuts and Fasteners (Quality Control) Order, 2023, summary by ELP', 'https://elplaw.in/leadership/bis-update-nuts-bolts-and-fasteners/'),
           ('BIS update: compulsory use of Standard Mark for bolts, nuts and fasteners (2024), ELP', 'https://elplaw.in/leadership/bis-update-compulsory-use-of-standard-mark-for-bolts-nuts-and-fasteners/'),
           ('Cross Recessed Screws (Quality Control) Amendment Order, 2026, BIS', 'https://www.bis.gov.in/wp-content/uploads/2026/06/Cross-Recessed-Screws-Quality-Control-Amendment-Order-2026.pdf'),
           ('BIS: IS 1367 series, technical supply conditions for threaded steel fasteners (identical to ISO)', 'https://www.services.bis.gov.in/php/BIS_2.0/bisconnect/pow_new/Pow/download_pow_pdf_dept_commtt/74/320')])

for name, p in pages.items():
    (here / 'pages' / name).write_text(page(p))
    print('wrote', name, p['path'])
