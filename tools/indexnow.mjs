// Tells Bing (and other IndexNow engines) about new or changed pages. Usage: node tools/indexnow.mjs /path/ /path2/ ...
import { readdirSync } from 'node:fs';
const key = readdirSync(new URL('../dist/', import.meta.url)).find(f => /^[0-9a-f]{32}\.txt$/.test(f)).slice(0, -4);
const host = 'www.ordershed.com';
const urlList = process.argv.slice(2).map(p => `https://${host}${p}`);
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }) });
console.log(res.status, res.statusText, await res.text());
