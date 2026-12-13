// Builds data/lmia/lmia-data.json from every spreadsheet in data/lmia/raw/.
// It runs the site's own reader (index.html → window.LMIA.parse / pack), so the
// data file always matches what the page would get from a manual upload.
//   cd tools && npm install && npm run build-data
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const XLSX = require('xlsx');

const ROOT = path.resolve(__dirname, '..');
const RAW = path.join(ROOT, 'data', 'lmia', 'raw');
const OUT = path.join(ROOT, 'data', 'lmia', 'lmia-data.json');

// Load the page without its CDN scripts; give it the npm copy of SheetJS.
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
  .replace(/<script src="(https?:)?\/\/[^"]+"><\/script>/g, '')
  .replace(/<script src="topojson-client\.js"><\/script>/, '');
const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  beforeParse(w) {
    w.XLSX = XLSX;
    w.fetch = () => Promise.reject(new Error('offline build'));
    w.ResizeObserver = class { observe() {} };
  },
});
const { LMIA } = dom.window;
if (!LMIA) throw new Error('index.html did not expose window.LMIA');

const names = fs.readdirSync(RAW).filter(n => /\.(xlsx|xls|csv)$/i.test(n)).sort();
if (!names.length) throw new Error('No spreadsheets in ' + RAW);

const lists = [];
for (const n of names) {
  const b = fs.readFileSync(path.join(RAW, n));
  const f = LMIA.parse(n, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  const lid = f.q ? `${f.y}Q${f.q}` : `${f.y}`;
  console.log(`${n.padEnd(32)} ${lid.padEnd(7)} ${String(f.rows.length).padStart(6)} rows`);
  lists.push(f);
}
lists.sort((a, b) => a.y - b.y || (a.q || 0) - (b.q || 0));

const dupes = lists.map(f => `${f.y}Q${f.q}`).filter((v, i, a) => a.indexOf(v) !== i);
if (dupes.length) console.warn('WARNING: more than one file for', [...new Set(dupes)].join(', '));

const packed = LMIA.pack(lists);
packed.built = new Date().toISOString().slice(0, 10);
fs.writeFileSync(OUT, JSON.stringify(packed));
const rows = lists.reduce((s, f) => s + f.rows.length, 0);
console.log(`\n${lists.length} lists, ${rows} rows → ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1e6).toFixed(1)} MB)`);
