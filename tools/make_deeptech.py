"""Writes the deep tech pages into pages/. Run: python3 tools/make_deeptech.py
Say only what the rest of the site supports. No customer claims, no quote-time promise."""
import json, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
DATE, SHOWN, SITE = '2026-12-23', '23 December 2026', 'https://www.ordershed.com'
e = lambda s: html.escape(s, quote=False)

def table(head, rows):
    return ('<div class="gtab"><table><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>'
            + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table></div>')
def p(*t): return ''.join(f'<p class="intro" style="margin-top:14px">{x}</p>' for x in t)
def ul(*t): return '<ul class="intro" style="margin-top:14px">' + ''.join(f'<li>{x}</li>' for x in t) + '</ul>'

def page(file, path, crumb, title, desc, eyebrow, h1, lede, btn, secs, faq, about, photo):
    org = {"@type": "Organization", "name": "OrderShed", "url": SITE + "/"}
    parent = path.strip('/').split('/')[0]
    pname, purl = {'industries': ('Industries', '/industries/'), 'catalogue': ('Catalogue', '/catalogue/'), 'guides': ('Resources', '/resources/')}[parent]
    ld = [{"@context": "https://schema.org", "@type": "Article", "headline": crumb, "description": desc, "datePublished": DATE, "dateModified": DATE,
           "mainEntityOfPage": SITE + path, "inLanguage": "en-IN", "author": org, "publisher": {**org, "logo": SITE + "/logo.svg"}, "about": about},
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate([('OrderShed', '/'), (pname, purl), (crumb, path)])]}]
    meta = {"path": path, "nav": "catalogue" if parent == 'catalogue' else "", "title": title, "description": desc, "close": "buyer", "photo": photo, "ld": ld}
    body = f'''<!--{json.dumps(meta, ensure_ascii=False)}-->
<section class="phead"><div class="wrap">
<div class="eyebrow">{eyebrow}</div><h1>{h1}</h1>
<p class="lede">{lede}</p>
<div class="ctas"><a class="btn" href="{btn[1]}">{btn[0]}</a><a class="btn alt" href="#faq">Questions</a></div>
<p class="note" style="margin-top:18px;color:rgba(255,255,255,.78)">Last updated {SHOWN}.</p>
</div></section>
'''
    for i, (eb, h2, inner) in enumerate(secs):
        body += f'<section class="x-sec{" sand" if i % 2 else ""}"><div class="wrap">\n<div class="eyebrow">{eb}</div><h2>{h2}</h2>\n{inner}\n</div></section>\n'
    body += (f'<section class="x-sec{" sand" if len(secs) % 2 else ""}" id="faq"><div class="wrap">\n<div class="eyebrow">Questions</div><h2>Common questions.</h2>\n<div class="faq" style="margin-top:24px">'
             + ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in faq) + '</div>\n</div></section>\n')
    (ROOT / 'pages' / file).write_text(body, encoding='utf-8')

LIST = '/catalogue/#requirement'

page('ind-deeptech.html', '/industries/deep-tech/', 'Procurement for deep tech and hardware startups',
 'Procurement for deep tech and hardware startups | OrderShed',
 'An extended procurement team for deep tech and hardware startups in India. Send one parts list with electronic, mechanical and custom parts, and get one price, one contact and one invoice.',
 'Industries · Deep tech', 'Your procurement team, before you hire one.',
 'Engineers at young hardware companies often do the buying too. Send OrderShed the whole parts list, electronic, mechanical and custom, and we find the suppliers, bring back one price and manage the order to your dock.',
 ('Send your parts list', LIST), [
 ('Who it is for', 'Teams building real hardware.', table(['Industry', 'Parts on a typical list'], [
   ['<a href="/industries/drones/">Drones</a>', 'Airframe parts, motor mounts, motors, connectors, battery parts, camera mounts'],
   ['<a href="/industries/robotics/">Robotics</a>', 'Joint housings, reducers, bearings, encoders, motors, grippers, cables'],
   ['<a href="/industries/space-and-aerospace/">Space and aerospace</a>', 'Machined brackets, test fixtures, enclosures, circular connectors, fasteners'],
   ['<a href="/industries/wearables-and-medical-devices/">Wearables and medical devices</a>', 'Housings, fine-pitch connectors, batteries, sensors, small fasteners'],
   ['EV and energy', 'Enclosures, busbar parts, cooling plates, high-current connectors, contactors'],
   ['Edge computing and electronics', 'Heat sinks, enclosures, board connectors, power supplies, cables']])),
 ('What we take off you', 'The work between the BOM and the build.', ul(
   '<b>Splitting the list.</b> Each line is marked as a catalogue part or a part to be made to drawing.',
   '<b>Finding suppliers.</b> Standard parts come from authorised sellers. Custom parts go to partner shops matched to the process and material.',
   '<b>One price.</b> Every line is priced to your dock, with freight and duty where it applies.',
   '<b>One contact.</b> You approve once. We follow up with the suppliers behind the order.',
   '<b>Checking.</b> Custom parts are inspected against your drawing. Part numbers and quantities are checked on catalogue parts.')),
 ('By stage', 'What changes as you grow.', table(['Stage', 'What usually goes wrong', 'What helps'], [
   ['Prototype', 'Paying for a full reel or a large minimum when you need five', 'Buy exact quantities where a seller offers them, and compare the cost with the minimum'],
   ['Pilot batch', 'One late part holds up the whole build', 'List the long-lead parts first and agree a second source for them'],
   ['First production', 'Prices and part choices from the prototype no longer hold', 'Quote at build volume, with price breaks, before you freeze the design'],
   ['Repeat builds', 'Someone searches old emails to reorder', 'Keep one approved list with revisions, suppliers and last prices']])),
 ('To start', 'What to send.', p('An Excel or CSV list is enough. <a href="/guides/parts-list-template/">Use our free template</a> if you do not have one. Add drawings for custom parts, the quantity per build and the date you need everything by. We can sign an NDA before you share drawings.')),
 ], [
 ('Do you work with startups that need small quantities?', 'Yes. There is no minimum order for custom parts. For catalogue parts, the maker or seller may set a minimum, and we show it on the quote.'),
 ('Can one order mix electronic parts and custom parts?', 'Yes. Send one list. Catalogue parts are sourced from authorised sellers, custom parts are made to your drawing, and the order comes with one price and one invoice.'),
 ('Do we still approve the suppliers and parts?', 'You approve the quote before anything is bought. If we suggest an alternative part, it is shown as an alternative and used only if you accept it.'),
 ('Will you sign an NDA?', 'Yes. Tick the NDA box on the quote form or ask by email. Drawings go only to the shop that makes the part.')],
 ['Hardware startups', 'Procurement outsourcing', 'Deep tech', 'Bill of materials'], 'ind-automation.jpg')

page('ind-drones.html', '/industries/drones/', 'Drone parts and components',
 'Drone parts: custom airframe parts and components | OrderShed',
 'Parts for drone makers in India: machined motor mounts and brackets, airframe hardware, motors, connectors, battery parts and sensors, sourced or made to drawing on one order.',
 'Industries · Drones', 'Parts for drone makers.',
 'A drone needs light machined parts, reliable connectors and matched motors, usually from many suppliers. Put them on one list. We source the standard parts and get the rest made to your drawing.',
 ('Send your drone BOM', LIST), [
 ('What we quote', 'Parts by drone system.', table(['System', 'Typical parts', 'How we get them'], [
   ['Airframe', 'Arms, brackets, clamps, standoffs, landing gear parts', 'Machined or cut to drawing'],
   ['Propulsion', 'Motor mounts, brushless motors, speed controllers, propellers', 'Mounts made; the rest sourced by part number'],
   ['Power', 'Battery trays, high-current connectors, wire, charging parts', 'Trays made; connectors and wire sourced'],
   ['Avionics', 'Enclosures, board connectors, cable assemblies, heat sinks', 'Enclosures and heat sinks made; connectors sourced'],
   ['Payload', 'Camera and sensor mounts, dampers, release parts', 'Made to drawing; dampers sourced']])),
 ('Design choices', 'Where weight and cost meet.', table(['Choice', 'Good for', 'Watch for'], [
   ['Aluminium 6061-T6', 'Mounts, clamps and enclosures', 'Heavier than carbon fibre for long arms'],
   ['Aluminium 7075-T6', 'Highly loaded small brackets', 'Costs more and resists corrosion less than 6061'],
   ['Carbon fibre plate', 'Arms and flat frames', 'Conducts electricity, so insulate wiring and contacts'],
   ['Engineering plastics', 'Covers, clips and antenna-safe parts', 'Check temperature and sunlight exposure'],
   ['Titanium', 'Small parts with very high loads', 'Slow to machine, so use it only where needed']])
   + p('Pocketing a bracket saves weight but adds machining time. If a part is priced too high, ask us which feature is driving the cost.')),
 ('Before a batch', 'Checks that save a rebuild.', ul(
   'Fix the exact part number for each connector, including its mating half and contacts.',
   'Buy motors for one batch together, so they match.',
   'Ask for the battery transport documents early. Lithium batteries need UN 38.3 test evidence to ship.',
   'Name a second source for the motor, the connector and the battery.',
   'If the drone or part may be export controlled, tell us before you ask for an export quote.')),
 ], [
 ('Can you make a single motor mount?', 'Yes. There is no minimum order for machined parts. A small batch usually costs less per piece because the set-up is shared.'),
 ('Do you sell complete drones?', 'No. We source and make the parts that drone companies build with.'),
 ('Can you find a replacement for an unavailable motor or connector?', 'We can suggest alternatives with their data sheets. Your engineers decide whether an alternative is suitable, and we buy it only after you approve.'),
 ('Which files do you need?', 'A STEP file and a PDF drawing for custom parts, and exact part numbers for standard parts.')],
 ['Drones', 'Unmanned aircraft', 'Drone components', 'CNC machining'], 'made.jpg')

page('ind-robotics.html', '/industries/robotics/', 'Robotics parts and components',
 'Robot parts: joints, reducers, sensors, custom parts | OrderShed',
 'Parts for robot makers in India: joint housings, harmonic and planetary reducers, bearings, encoders, motors, grippers and cable parts, sourced or made to drawing on one order.',
 'Industries · Robotics', 'Parts for robot makers.',
 'Robots mix precise machined parts with bought-out reducers, bearings, motors and sensors. We quote both together, so the housing and the parts that fit inside it are planned as one order.',
 ('Send your robot BOM', LIST), [
 ('What we quote', 'Parts by robot system.', table(['System', 'Typical parts', 'How we get them'], [
   ['Joints', 'Housings, shafts, flanges, output plates', 'Machined to drawing, down to ±25 µm on the precision tier'],
   ['Drive', '<a href="/catalogue/harmonic-reducers/">Harmonic reducers</a>, planetary gearboxes, motors, brakes', 'Sourced by part number or specification'],
   ['Motion', 'Bearings, linear guides, ball screws, belts, couplings', 'Sourced from authorised sellers'],
   ['Sensing', 'Encoders, proximity sensors, force sensors, camera mounts', 'Sensors sourced; mounts made'],
   ['End effector', 'Gripper jaws, adapter plates, suction cups, cylinders', 'Jaws and plates made; the rest sourced'],
   ['Wiring', 'Connectors, drag chains, flexible cable, glands', 'Sourced']])),
 ('Fits and tolerances', 'Spend precision where it matters.', p('Bearing seats, reducer pilots and motor registers usually need the tight tolerances. Covers, brackets and outer faces rarely do. Marking a whole drawing ±0.01 mm raises the price without making the robot better.')
   + ul('Dimension the bearing and reducer seats from the maker\'s data sheet.', 'Call out runout between the bearing seat and the output face, because it affects positioning.', 'Leave non-mating faces to <a href="/guides/iso-2768-tolerances/">ISO 2768-m</a>.', 'State the hardness and finish on shafts that run in seals.')),
 ('Long-lead parts', 'Order these first.', p('Reducers, servo motors and special bearings often take the longest to arrive. Send those lines first, even if the rest of the design is still moving. For the critical ones, ask us to quote a second option as well.')),
 ], [
 ('Can you help choose a reducer?', 'Send the peak and average torque, speed, ratio, backlash limit and space available. We bring back options with data sheets, and your engineers make the final choice.'),
 ('What tolerance can you hold on joint housings?', 'The precision tier is ±25 µm. Tighter features are quoted per part once an engineer has read the drawing.'),
 ('Do you assemble robots?', 'Mechanical assembly can be requested on the quote form. We confirm whether we can take it before we price it.'),
 ('Can you supply parts for one prototype arm?', 'Yes. Single prototypes and production runs are both quoted.')],
 ['Robotics', 'Robot joints', 'Harmonic reducers', 'Grippers'], 'ind-automation.jpg')

page('ind-space.html', '/industries/space-and-aerospace/', 'Space and aerospace parts',
 'Space and aerospace parts: brackets, fixtures | OrderShed',
 'Machined brackets, enclosures, test fixtures, ground equipment parts, connectors and fasteners for space and aerospace teams in India, with inspection reports and material certificates on request.',
 'Industries · Space and aerospace', 'Parts for space and aerospace teams.',
 'Development hardware, test rigs and ground equipment need good parts with clear records. We make parts to your drawing, source the standard items and send the inspection report with them.',
 ('Send a drawing', '{{QUOTE}}'), [
 ('What we quote', 'Development, test and ground hardware.', table(['Area', 'Typical parts', 'How we get them'], [
   ['Structures', 'Brackets, panels, inserts, spacers', 'Machined to drawing'],
   ['Test and assembly', 'Vibration fixtures, handling frames, drill jigs, adapters', 'Machined or fabricated to drawing'],
   ['Electronics housings', 'Machined enclosures, lids, heat spreaders', 'Machined and finished as drawn'],
   ['Interconnect', 'Circular connectors, board connectors, cable parts', 'Sourced by full part number'],
   ['Hardware', 'Fasteners, helical inserts, washers, seals', 'Sourced; certificates requested with the order']])),
 ('Records', 'Decide the paperwork before the part.', p('Certificates are much harder to get after a part is made or bought. Put each requirement on the request, so it is priced and collected from the start.')
   + table(['Record', 'Ask for it when'], [
     ['Inspection report', 'Always. It comes with every custom order'],
     ['Material certificate', 'The grade or heat number matters to your design'],
     ['First article report', 'A new part is going into a repeat build'],
     ['Certificate of conformance', 'Your customer or quality team files one per lot'],
     ['Special process certificate', 'The drawing calls for controlled plating, heat treatment or coating']])),
 ('Read this first', 'Flight parts and controlled items.', p(
   'If a part is for flight, or your customer requires a particular certification such as AS9100 or an approved special process, say so on the request. We check whether a suitable shop or seller can meet it before we quote, and tell you if not.',
   'Some space, defence and dual-use items need a licence to export. In India they are listed under SCOMET. Tell us about the end use and the destination before sharing drawings or asking for an export price.')),
 ], [
 ('Are the parts flight certified?', 'Not by default. Certification depends on the part, the shop and your customer\'s rules. Tell us what is required and we confirm whether it can be met before quoting.'),
 ('Can you make test fixtures quickly?', 'Send the drawing and the date. The quote shows a delivery date based on the material and the shop\'s capacity.'),
 ('Do you supply material certificates?', 'Yes, on request. Ask on the quote form so the certificate is collected with the material.'),
 ('How are drawings protected?', 'We can sign an NDA first, and drawings go only to the shop that makes the part.')],
 ['Aerospace', 'Space hardware', 'Test fixtures', 'Traceability'], 'made.jpg')

page('ind-wearables.html', '/industries/wearables-and-medical-devices/', 'Wearable and medical device parts',
 'Wearable and medical device parts sourcing | OrderShed',
 'Parts for wearable and medical device makers in India: housings, fine-pitch connectors, batteries, sensors, small fasteners and test fixtures, sourced or made to drawing on one order.',
 'Industries · Wearables and medical devices', 'Small parts for devices people wear.',
 'Small devices leave little room for error in a connector, a battery or a housing. We source the standard parts by exact part number and get the custom parts made to your drawing.',
 ('Send your device BOM', LIST), [
 ('What we quote', 'Parts by device area.', table(['Area', 'Typical parts', 'How we get them'], [
   ['Housing', 'Prototype shells, covers, bezels, metal cases', 'Made to drawing; we confirm the process first'],
   ['Interconnect', 'Board-to-board, FPC and FFC connectors, charging contacts', 'Sourced by full part number'],
   ['Power', 'Small lithium cells, protection parts, charging parts', 'Sourced with transport documents'],
   ['Sensing', 'Optical, motion and temperature sensors', 'Sourced by full part number'],
   ['Fixing and sealing', 'Micro screws, inserts, gaskets, adhesives', 'Sourced'],
   ['Production', 'Test jigs, pogo-pin fixtures, assembly nests', 'Machined to drawing']])),
 ('Fine-pitch connectors', 'Five details to fix early.', ul(
   '<b>Pitch and pin count.</b> Two connectors can look the same and not mate.',
   '<b>Mated height.</b> It decides the gap between boards, and the thickness of the device.',
   '<b>Mating half.</b> List the plug and the receptacle as separate lines.',
   '<b>Cable thickness.</b> FPC connectors accept a specific thickness and contact side.',
   '<b>Mating cycles.</b> Many small internal connectors are rated for only tens of cycles, so do not use one as a user-facing port.')
   + p('See <a href="/catalogue/electronic-components/">how we source electronic components</a> for minimums, reels and alternatives.')),
 ('Medical use', 'Tell us the rules that apply.', p('Your company stays responsible for the device and its approvals. If a part touches skin, or your quality system needs biocompatibility evidence, lot records or suppliers with ISO 13485, put it on the request. We check whether the supplier can provide it before we quote.')),
 ], [
 ('Can I buy connectors in small quantities?', 'Often, yes, if a seller stocks cut lengths. For parts sold only by the reel, we show the minimum on the quote so you can compare options.'),
 ('Do you do injection moulding?', 'We are still adding vetted moulding shops. Send the part and we tell you honestly whether we can take it.'),
 ('Can you ship lithium batteries?', 'It depends on the cell, its test documents and the route. We check this before we quote.'),
 ('Can you suggest an alternative sensor or connector?', 'Yes, as a suggestion with its data sheet. Your engineers approve it before we buy.')],
 ['Wearables', 'Medical devices', 'Fine-pitch connectors', 'FPC connectors'], 'cat-electrical.jpg')

page('cat-electronics.html', '/catalogue/electronic-components/', 'Electronic components and connectors',
 'Electronic components and connectors sourcing | OrderShed',
 'Source connectors, sensors, power parts and other electronic components in India by part number, from authorised sellers, on the same order as your mechanical and custom parts.',
 'Catalogue · Electronic components', 'Electronic parts, on the same order.',
 'Send the part numbers from your BOM. We source from authorised sellers and put connectors, sensors and power parts on the same quote as your machined and mechanical parts.',
 ('Send part numbers', LIST), [
 ('What to ask for', 'Component groups.', table(['Group', 'Examples', 'We need'], [
   ['Connectors', 'Board-to-board, FPC and FFC, wire-to-board, circular, high-current', 'Full part number of both halves, plus contacts'],
   ['Sensors', 'Proximity, temperature, pressure, motion, encoders', 'Part number, output type and supply voltage'],
   ['Power', 'Power supplies, DC-DC converters, relays, contactors, fuses', 'Part number, or voltage, current and mounting'],
   ['Boards and modules', 'Single-board computers, radio and GNSS modules', 'Part number and hardware revision'],
   ['Passives and semiconductors', 'Capacitors, resistors, MOSFETs, microcontrollers', 'Full part number, including the package suffix'],
   ['Cable parts', 'Wire, crimps, heat-shrink, cable assemblies', 'Specification or drawing, and length']])),
 ('Reading a quote', 'Terms that change the price.', table(['Term', 'What it means', 'Why it matters'], [
   ['MOQ', 'Minimum order quantity', 'You may have to buy more than the build needs'],
   ['SPQ', 'Standard pack quantity, such as one reel', 'Orders are often rounded up to it'],
   ['Cut tape', 'A shorter length cut from a reel', 'Costs more per part, but avoids buying a full reel'],
   ['MSL', 'Moisture sensitivity level', 'Opened packs may need baking before soldering'],
   ['Date code', 'When the part was made', 'Some assemblers reject old stock'],
   ['NRND', 'Not recommended for new designs', 'Still sold, but plan a replacement'],
   ['EOL', 'End of life', 'A final order date may already be set']])),
 ('Avoiding bad parts', 'Where the part comes from matters.', p('Buy from the maker or an authorised seller whenever you can. When a part is available only from an independent stockist, the risk of old, mishandled or fake stock is higher. We tell you when that is the only source, so you can decide whether to test it, redesign or wait.')),
 ('Alternatives', 'What makes a safe swap.', ul(
   '<b>Fit:</b> the same package, footprint and height.',
   '<b>Electrical:</b> equal or better ratings, with the same pin functions.',
   '<b>Environment:</b> the same temperature range and any automotive or medical grade.',
   '<b>Firmware:</b> for smart parts, the same registers and behaviour.')
   + p('Your engineers approve every alternative. Once approved, add it to your BOM, so the next shortage does not stop a build.')),
 ], [
 ('Do you hold electronic components in stock?', 'No. We source them for your order from authorised sellers and show the delivery date on the quote.'),
 ('Can you import components into India?', 'Yes. We buy from authorised sellers abroad, clear customs and invoice you in rupees with GST.'),
 ('Can I send a full PCB BOM?', 'Yes, as Excel or CSV. Include the full manufacturer part number for each line and the number of boards you are building.'),
 ('Will you replace a part without asking?', 'No. Any alternative is marked on the quote and is bought only if you approve it.')],
 ['Electronic components', 'Connectors', 'Component sourcing', 'Alternative parts'], 'cat-electrical.jpg')

page('guide-distributor.html', '/guides/distributor-or-sourcing-partner/', 'DigiKey or a sourcing partner: when to use each',
 'DigiKey or a sourcing partner: when to use each | OrderShed',
 'When to buy straight from a distributor such as DigiKey, when a sourcing partner saves time, and how to use both for one hardware build in India.',
 'Guides · Buying', 'DigiKey or a sourcing partner?',
 'Use a distributor when you know the part number and it is in stock. Use a sourcing partner when the list mixes electronic, mechanical and custom parts, or nobody on the team has time to manage the suppliers.',
 ('Send a mixed list', LIST), [
 ('Side by side', 'What each one is good at.', table(['You need', 'Distributor', 'Sourcing partner'], [
   ['A few samples of a known part', 'Best choice: instant price and stock', 'Adds a step you do not need'],
   ['Data sheets and part search', 'Best choice', 'Relies on the same data'],
   ['Machined or sheet metal parts', 'Not the main business', 'Made to your drawing'],
   ['A list from many suppliers', 'You order from each one', 'One request and one invoice'],
   ['Hard-to-find parts', 'Shows what it can supply', 'Checks several sources and suggests options'],
   ['Follow-up on late lines', 'You track each order', 'One contact follows up'],
   ['Lowest price on one stocked part', 'Often hard to beat', 'Unlikely to be cheaper']])),
 ('The real cost', 'Count more than the part price.', p('Compare the total cost of the build, not one line. For an imported part that includes freight, customs duty, GST and the time someone spends ordering and chasing.')
   + ul('<b>Freight:</b> five small shipments can cost more than one planned order.', '<b>Duty:</b> it depends on the commodity code, so check it before comparing prices.', '<b>Time:</b> count the hours engineers spend buying.', '<b>Delay:</b> one missing part can stop the whole build.')),
 ('Use both', 'A simple split that works.', ul(
   'Buy samples and development parts straight from the distributor.',
   'Freeze the part numbers, and approve a second choice for the critical ones.',
   'Send the full build list, including custom parts, as one request.',
   'Compare the landed total with buying every line yourself, then choose.')
   + p('If buying it yourself is cheaper and you have the time, do that. A sourcing partner should earn its place on the whole order.')),
 ], [
 ('Is OrderShed a DigiKey reseller?', 'No. OrderShed is an independent sourcing and manufacturing service and is not affiliated with DigiKey.'),
 ('Is a sourcing partner more expensive?', 'On one stocked part, often yes. On a mixed list, compare the full cost: parts, freight, duty and the time your team spends.'),
 ('Can I choose where a part is bought?', 'Yes. Name the seller you want on the request, or list the makers you have approved.')],
 ['Electronic component distributors', 'Procurement', 'Sourcing', 'DigiKey'], 'cat-electrical.jpg')

page('guide-parts-list.html', '/guides/parts-list-template/', 'How to send a parts list for a quote',
 'Parts list template for quotes: free BOM CSV | OrderShed',
 'A free parts list (BOM) template for getting quotes on electronic, mechanical and custom parts, with the columns suppliers need and the mistakes that slow a quote down.',
 'Guides · Parts lists', 'Send a list that gets quoted the first time.',
 'Most delays on a quote come from a missing part number, quantity or drawing revision. This template asks for the details suppliers need, and opens in Excel or Google Sheets.',
 ('Download the template', '/media/ordershed-parts-list-template.csv'), [
 ('The columns', 'What each one is for.', table(['Column', 'What to write', 'Example'], [
   ['Line', 'A number that never changes', '10'],
   ['Type', 'Catalogue or custom', 'Custom'],
   ['Part number', 'Full maker part number, or your drawing number', 'DRG-104'],
   ['Maker', 'Leave blank for custom parts', 'SKF'],
   ['Description', 'A few plain words', 'Motor bracket'],
   ['Quantity per build', 'How many one unit needs', '4'],
   ['Total quantity', 'Per build × builds, plus spares', '210'],
   ['Material and finish', 'Grade and surface treatment', 'Al 6061-T6, clear anodised'],
   ['Drawing and revision', 'File name and revision', 'DRG-104-RevB.pdf'],
   ['Alternative allowed', 'Yes, no, or ask', 'Ask'],
   ['Needed by', 'The date you need it at your dock', '30-Jan'],
   ['Notes', 'Certificates, packing, target price', 'Material certificate']])),
 ('Common mistakes', 'Five things that slow a quote.', ul(
   '<b>Short part numbers.</b> A missing suffix can mean a different package, seal or coating.',
   '<b>One quantity only.</b> Ask for two or three quantities to see where the price drops.',
   '<b>Old drawings.</b> If the model and the PDF differ, say which one is right.',
   '<b>No mating part.</b> A connector needs its other half and its contacts.',
   '<b>"Urgent" with no date.</b> A real date helps us choose between suppliers.')),
 ('Then', 'How to send it.', p('Attach the list on the <a href="/catalogue/#requirement">requirement form</a>, up to 4 MB, and add drawings in a ZIP file. For anything larger, send the form without files and reply to the confirmation email with a link. If you have no list yet, a photo or a few part numbers is enough to begin.')),
 ], [
 ('Can I send my own format?', 'Yes. Any Excel or CSV file with part numbers and quantities works. The template only helps you avoid missing details.'),
 ('Can I leave out the target price?', 'Yes. It is optional. If you share one, we tell you whether it can be met.'),
 ('Should custom parts be on the same list?', 'Yes. Mark them as custom and add the drawing file name, so everything is quoted together.')],
 ['Bill of materials', 'BOM template', 'Request for quotation'], 'delivered.jpg')

(ROOT / 'media' / 'ordershed-parts-list-template.csv').write_text('\ufeff' + '\r\n'.join([
 'Line,Type (Catalogue/Custom),Part number or drawing number,Maker,Description,Quantity per build,Total quantity,Material and finish,Drawing file and revision,Alternative allowed (Yes/No/Ask),Needed by,Notes',
 '10,Custom,DRG-104,,EXAMPLE - Motor bracket,4,210,"Al 6061-T6, clear anodised",DRG-104-RevB.pdf,No,30-Jan-2027,Material certificate',
 '20,Catalogue,6204-2RSH,SKF,EXAMPLE - Sealed ball bearing,2,105,,,Ask,30-Jan-2027,', '']), encoding='utf-8')
print('ok')
