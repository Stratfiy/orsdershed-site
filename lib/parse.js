// Turns one uploaded file into part lines, choosing the cheapest way that works for its type.
import * as XLSX from 'xlsx';
import { kindOf, claude, MODEL_FAST, MODEL_SMART } from './common.js';

const MEDIA = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };
const ROWS_PER_CHUNK = 150;

function sheetText(buf, name) {
  const wb = XLSX.read(buf, { type: 'buffer' });
  const out = [];
  for (const sn of wb.SheetNames) {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, blankrows: false, defval: '' })
      .filter(r => r.some(c => String(c).trim() !== ''));
    if (rows.length) out.push({ sheet: sn, rows });
  }
  return out;
}

function cadText(buf, name) {
  const t = buf.toString('latin1');
  const bits = new Set();
  for (const m of t.matchAll(/FILE_NAME\s*\(\s*'([^']*)'/g)) bits.add('File name: ' + m[1]);
  for (const m of t.matchAll(/PRODUCT\s*\(\s*'([^']*)'\s*,\s*'([^']*)'/g)) bits.add('Product: ' + m[1] + (m[2] && m[2] !== m[1] ? ' / ' + m[2] : ''));
  for (const m of t.matchAll(/\n\s*(?:1|3)\s*\r?\n([^\r\n]{3,120})/g)) if (/[A-Za-z]{3}/.test(m[1])) bits.add('Text: ' + m[1].trim());
  return [...bits].slice(0, 120).join('\n') || '(no readable text)';
}

export async function parseFile(buf, name) {
  const kind = kindOf(name);
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (kind === 'sheet') {
    const sheets = sheetText(buf, name);
    const parts = [];
    for (const s of sheets) {
      const head = s.rows[0];
      for (let i = 1; i < Math.max(s.rows.length, 2); i += ROWS_PER_CHUNK) {
        const chunk = [head, ...s.rows.slice(i, i + ROWS_PER_CHUNK)];
        const csv = chunk.map(r => r.map(c => String(c).replace(/[\r\n,]+/g, ' ')).join(',')).join('\n');
        parts.push(await claude(MODEL_FAST, [{ type: 'text', text: `File "${name}", sheet "${s.sheet}", rows ${i + 1} onward (first row is the header). Each data row is usually one part:\n\n${csv}` }]));
      }
    }
    return merge(parts, 'Spreadsheet read directly' + (sheets.length > 1 ? `, ${sheets.length} sheets` : ''));
  }
  if (kind === 'text') {
    return claude(MODEL_FAST, [{ type: 'text', text: `Text the buyer typed or sent as "${name}":\n\n${buf.toString('utf8').slice(0, 60000)}` }]);
  }
  if (kind === 'pdf') {
    return claude(MODEL_SMART, [
      { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: buf.toString('base64') } },
      { type: 'text', text: `This is "${name}". It may be a BOM, a drawing, a quote request or a scanned page. Record every part line.` }]);
  }
  if (kind === 'image') {
    return claude(MODEL_SMART, [
      { type: 'image', source: { type: 'base64', media_type: MEDIA[ext], data: buf.toString('base64') } },
      { type: 'text', text: `This image is "${name}". It may be a drawing, a scanned page, a hand-drawn sketch, a photo of a parts list, or a photo of a physical part. Say which in file_notes, then record the part lines.` }]);
  }
  if (kind === 'cad') {
    if (ext === 'dwg') return { lines: [{ description: name.replace(/\.[^.]+$/, ''), part_number: '', quantity: null, unit: 'pcs', type: 'made', category: 'Other', confidence: 'low', questions: ['DWG files need our engineer to open them. Please also send a PDF of the drawing if you have one.', 'What quantity do you need?'], source: name }], file_notes: 'AutoCAD DWG file: kept for engineer review.' };
    return claude(MODEL_FAST, [{ type: 'text', text: `Text found inside the CAD file "${name}" (${ext.toUpperCase()}). It is one custom part unless names show an assembly:\n\n${cadText(buf, name)}` }], 3000);
  }
  throw new Error('File type not supported: ' + name);
}

function merge(parts, note) {
  return { lines: parts.flatMap(p => p.lines || []), file_notes: [note, ...parts.map(p => p.file_notes).filter(Boolean).slice(0, 1)].join('. '), usage: parts.map(p => p.usage) };
}
