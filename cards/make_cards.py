# Makes a card page, a contact file (.vcf) and a QR code for each person in people.json.
# Run: python3 cards/make_cards.py   (then node build.mjs)
import json, qrcode, qrcode.image.svg, os
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
SITE = 'https://www.ordershed.com'
for p in json.load(open(os.path.join(here, 'people.json'))):
    s = p['slug']; url = f"{SITE}/card/{s}/"
    tel = p['phone'].replace(' ', '')
    first, _, last = p['name'].partition(' ')
    vcf = "\r\n".join(["BEGIN:VCARD","VERSION:3.0",f"N:{last};{first};;;",f"FN:{p['name']}","ORG:OrderShed",f"TITLE:{p['role']}",
        f"TEL;TYPE=WORK,VOICE:{tel}",f"EMAIL;TYPE=WORK:{p['email']}",f"URL:{SITE}/",f"NOTE:Card: {url}","END:VCARD",""])
    open(os.path.join(root, 'media', f'card-{s}.vcf'), 'w').write(vcf)
    img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, border=2, box_size=10)
    img.save(os.path.join(root, 'media', f'qr-{s}.svg'))
    wa = tel.lstrip('+')
    meta = {"path": f"/card/{s}/", "nav": "", "title": f"{p['name']}, {p['role']} | OrderShed", "description": f"Contact card for {p['name']}, {p['role']} at OrderShed.", "close": "none", "noindex": True}
    html = f'''<!--{json.dumps(meta)}-->
<section class="x-sec card-page"><div class="wrap">
<div class="x-card vcard">
<img class="vlogo" src="/logo.svg" alt="OrderShed" width="174" height="40">
<h1>{p['name']}</h1><p class="vrole">{p['role']}, OrderShed</p>
<div class="vlinks">
<a class="btn" href="/media/card-{s}.vcf" download>Save contact</a>
<a class="btn alt" href="tel:{tel}">Call</a>
<a class="btn alt" href="https://wa.me/{wa}">WhatsApp</a>
<a class="btn alt" href="mailto:{p['email']}">Email</a>
</div>
<dl class="vdl"><div><dt>Phone</dt><dd>{p['phone']}</dd></div><div><dt>Email</dt><dd>{p['email']}</dd></div><div><dt>Web</dt><dd><a href="/">ordershed.com</a></dd></div></dl>
<div class="vqr"><img src="/media/qr-{s}.svg" alt="QR code for this card" width="160" height="160"><span>Scan to open this card</span></div>
<p class="vabout">One supplier for every part on your BOM, custom and standard. <a href="/how-it-works/">How it works</a></p>
</div>
</div></section>
'''
    open(os.path.join(root, 'pages', f'card-{s}.html'), 'w').write(html)
    print('made', s)
