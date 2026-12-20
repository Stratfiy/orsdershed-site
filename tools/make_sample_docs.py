# Sample documents in the OrderShed look: Figtree, deep blue #0B2A5B. Content is illustrative.
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor, white
from reportlab.graphics.barcode import code128
from reportlab.graphics import renderPDF
from svglib.svglib import svg2rlg
import sys
OUT = sys.argv[1]
pdfmetrics.registerFont(TTFont('F9', '/home/claude/dl/figtree-900.ttf'))
pdfmetrics.registerFont(TTFont('F5', '/home/claude/dl/figtree-500.ttf'))
BLUE, PALE, MUTED, LINE = HexColor('#0B2A5B'), HexColor('#EEF3FA'), HexColor('#56657A'), HexColor('#DCE6F5')
W, H = A4
M = 40

def head(c, title, sub):
    c.setFillColor(BLUE); c.rect(0, H - 118, W, 118, stroke=0, fill=1)
    logo = svg2rlg('/home/claude/orsdershed-site/logo-on-dark.svg'); s = 30 / logo.height
    logo.scale(s, s); logo.width *= s; logo.height *= s
    renderPDF.draw(logo, c, W - M - logo.width, H - 70)
    c.setFillColor(white); c.setFont('F9', 24); c.drawString(M, H - 62, title)
    c.setFont('F5', 10); c.setFillColor(HexColor('#C9D6EC')); c.drawString(M, H - 82, sub)
    c.setFillColor(HexColor('#BFD3F2')); c.setFont('F9', 54)
    c.saveState(); c.translate(W / 2, H / 2 - 60); c.rotate(30); c.setFillColor(HexColor('#EEF3FA')); c.drawCentredString(0, 0, 'SAMPLE'); c.restoreState()

def fields(c, y, pairs):
    colw = (W - 2 * M) / 2
    for i, (k, v) in enumerate(pairs):
        x = M + (i % 2) * (colw + 0) ; yy = y - (i // 2) * 24
        c.setFont('F5', 9.5); c.setFillColor(MUTED); c.drawString(x, yy, k)
        c.setFont('F9', 10); c.setFillColor(BLUE); c.drawRightString(x + colw - 14, yy, v)
        c.setStrokeColor(LINE); c.setLineWidth(.7); c.line(x, yy - 8, x + colw - 14, yy - 8)
    return y - ((len(pairs) + 1) // 2) * 24 - 10

def table(c, y, cols, widths, rows, last_pass=False):
    x0 = M; tw = sum(widths)
    c.setFillColor(BLUE); c.roundRect(x0, y - 6, tw, 22, 6, stroke=0, fill=1)
    c.setFillColor(white); c.setFont('F9', 9)
    x = x0
    for t, w in zip(cols, widths): c.drawString(x + 8, y + 1, t); x += w
    y -= 22
    for r, row in enumerate(rows):
        if r % 2 == 0: c.setFillColor(PALE); c.rect(x0, y - 6, tw, 20, stroke=0, fill=1)
        x = x0
        for i, (t, w) in enumerate(zip(row, widths)):
            bold = last_pass and i == len(row) - 1
            c.setFont('F9' if bold else 'F5', 9); c.setFillColor(BLUE if bold or i == 1 else MUTED if i == 0 else BLUE)
            c.drawString(x + 8, y, str(t)); x += w
        y -= 20
    return y - 6

def note(c, y, text):
    c.setFont('F5', 8.5); c.setFillColor(MUTED)
    for line in text: c.drawString(M, y, line); y -= 12
    return y

def sign(c, y, a, b):
    c.setStrokeColor(BLUE); c.setLineWidth(.8)
    c.line(M, y, M + 220, y); c.line(W - M - 220, y, W - M, y)
    c.setFont('F5', 9); c.setFillColor(MUTED); c.drawString(M, y - 14, a); c.drawString(W - M - 220, y - 14, b)

def foot(c):
    c.setFont('F5', 8); c.setFillColor(MUTED)
    c.drawString(M, 28, 'OrderShed, a product of NAutomation Labs Private Limited · office@nautomationlabs.com · ordershed.com')

# Inspection report
c = canvas.Canvas(f'{OUT}/sample-inspection-report.pdf', pagesize=A4)
head(c, 'Dimensional inspection report', 'Sample document. Shows the format you receive with a custom order.')
y = fields(c, H - 150, [('Order', 'OS-0000 (sample)'), ('Customer', 'Sample Buyer Ltd'), ('Part', 'Motor housing, rev C'), ('Material', 'AL 6061-T6'),
                         ('Quantity made', '120'), ('Tier', 'Precision (ISO 2768-f)'), ('Sample size', 'Critical features, every part'), ('Gauges', 'Micrometers, bore and thread')])
y = table(c, y - 10, ['Balloon', 'Feature', 'Nominal', 'Tolerance', 'Min found', 'Max found', 'Result'], [50, 120, 70, 85, 65, 65, 60], [
    (1, 'Bore diameter', 'Ø 47.000', 'H7 (+0.025/0)', '47.006', '47.019', 'Pass'), (2, 'Overall length', '62.00', '±0.05', '61.98', '62.03', 'Pass'),
    (3, 'Face B flatness', '—', '0.02', '0.006', '0.014', 'Pass'), (4, 'Mounting holes PCD', 'Ø 80.00', '±0.03', '79.98', '80.02', 'Pass'),
    (5, 'Thread, 4 places', 'M6 × 1', '6H', 'Go / no-go', '', 'Pass'), (6, 'Surface finish, bore', 'Ra 1.6', 'max', '0.8', '1.2', 'Pass'),
    (7, 'Anodise thickness', '15 µm', '±5', '13', '18', 'Pass')], last_pass=True)
y = note(c, y - 6, ['Balloon numbers match the ballooned drawing sent with the report. Real reports carry the order number, inspector and date.', 'Figures on this page are illustrative only.'])
sign(c, y - 50, 'Inspected by', 'Released by, OrderShed quality'); foot(c); c.save()

# Certificate of conformance
c = canvas.Canvas(f'{OUT}/sample-certificate-of-conformance.pdf', pagesize=A4)
head(c, 'Certificate of conformance', 'Sample document. Shows the format you receive with every custom order.')
y = fields(c, H - 150, [('Order', 'OS-0000 (sample)'), ('Customer PO', 'PO-0000'), ('Part', 'Motor housing, rev C'), ('Quantity shipped', '120'), ('Material', 'AL 6061-T6'), ('Finish', 'Clear anodise')])
c.setFont('F5', 10.5); c.setFillColor(BLUE)
for i, line in enumerate(['We certify that the parts listed above were made and inspected to the drawing, revision and purchase',
                          'order stated, and conform to those requirements. Inspection records and material certificates are kept',
                          'on file and are available on request.']):
    c.drawString(M, y - 10 - i * 15, line)
y = table(c, y - 70, ['Document', 'Reference', 'Included'], [230, 180, 105], [('Dimensional inspection report', 'IR-0000', 'Yes'), ('Material certificate (EN 10204 3.1)', 'From the material maker', 'On request'), ('Finish certificate', 'From the finisher', 'On request')])
y = note(c, y - 6, ['Figures on this page are illustrative only.'])
sign(c, y - 60, 'Authorised signatory, OrderShed', 'Date'); foot(c); c.save()

# Packing list with carton barcodes
c = canvas.Canvas(f'{OUT}/sample-packing-list.pdf', pagesize=A4)
head(c, 'Packing list', 'Sample document. Shows the format that travels with every shipment.')
y = fields(c, H - 150, [('Order', 'OS-0000 (sample)'), ('Ship to', 'Sample Buyer Ltd, Leeds, UK'), ('Cartons', '3'), ('Gross weight', '38 kg')])
y = table(c, y - 10, ['Line', 'Description', 'Type', 'Qty', 'Carton'], [45, 250, 110, 50, 60], [(1, 'Motor housing, rev C, AL 6061-T6', 'Made to drawing', 120, '1–2'), (2, 'Bearing 6204-2RS', 'Catalogue', 240, 3), (3, 'Socket screw M6 × 16, A2', 'Catalogue', 960, 3)])
c.setFont('F9', 12); c.setFillColor(BLUE); c.drawString(M, y - 14, 'Carton labels'); y -= 34
for i, (code, what) in enumerate([('OS-0000-C01', 'Housing × 60'), ('OS-0000-C02', 'Housing × 60'), ('OS-0000-C03', 'Bearings × 240, screws × 960')]):
    x = M + i * 175
    c.setFillColor(PALE); c.roundRect(x, y - 92, 165, 100, 10, stroke=0, fill=1)
    c.setFont('F9', 9.5); c.setFillColor(BLUE); c.drawString(x + 10, y - 8, f'Carton {i + 1} of 3')
    c.setFont('F5', 8.5); c.setFillColor(MUTED); c.drawString(x + 10, y - 22, what)
    bc = code128.Code128(code, barHeight=34, barWidth=0.95, quiet=False); bc.drawOn(c, x + 10, y - 66)
    c.setFont('F9', 8.5); c.setFillColor(BLUE); c.drawString(x + 10, y - 82, code)
y = note(c, y - 112, ['Each carton is labelled with the order and line numbers; scan the label to see the order and its inspection report.', 'Exports also carry the commercial invoice, certificate of origin and shipping documents. Figures on this page are illustrative only.'])
foot(c); c.save()
print('done')
