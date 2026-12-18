// Turns an osmium GeoJSON-seq export into one compact pack:
// { v, id, iso, built, cells, elements: [[type, id, lat, lon, tags], ...] }
// Classification happens in the app, which reads the same OpenStreetMap tags.
// Usage: node tools/build.mjs <in.geojsonseq> <out.json> <id> <ISO,ISO>
import fs from 'node:fs';
import readline from 'node:readline';

const [input, out, id, iso] = process.argv.slice(2);
const KEEP = /^(amenity|religion|building|place_of_worship|mosque|mosque:type|office|diet:halal|name|name:[a-z]{2,3}|addr:(full|housenumber|street|suburb|district|city|postcode)|opening_hours|phone|contact:phone|website|contact:website|wheelchair|female|women|female:prayer_room|service:friday_prayer|jumuah|place)$/;
const RELEVANT = (t) =>
  t.religion === 'muslim' || t.building === 'mosque' || t['diet:halal'] === 'yes' || t['diet:halal'] === 'only' ||
  (t.place && /^(city|town|village)$/.test(t.place) && t.name) ||
  ((t.amenity === 'community_centre' || t.office) && /islam|muslim|مركز|جمعية|إسلام|اسلام|dawah/i.test(t.name ?? ''));

function center(geom) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const walk = (c) => {
    if (Array.isArray(c) && typeof c[0] === 'number') {
      minX = Math.min(minX, c[0]); maxX = Math.max(maxX, c[0]); minY = Math.min(minY, c[1]); maxY = Math.max(maxY, c[1]);
    } else if (Array.isArray(c)) c.forEach(walk);
  };
  walk(geom.coordinates);
  return Number.isFinite(minX) ? [(minY + maxY) / 2, (minX + maxX) / 2] : null;
}

const r5 = (n) => Math.round(n * 1e5) / 1e5;
const elements = [];
const cells = new Set();
const seen = new Set();
const rl = readline.createInterface({ input: fs.createReadStream(input) });
for await (const raw of rl) {
  const line = raw.replace(/^\x1e/, '').trim();
  if (!line) continue;
  const f = JSON.parse(line);
  const m = /^([nwra])(\d+)$/.exec(String(f.id ?? ''));
  if (!m || !f.geometry) continue;
  const tags = {};
  for (const [k, v] of Object.entries(f.properties ?? {})) if (typeof v === 'string' && KEEP.test(k)) tags[k] = v.slice(0, 200);
  if (!RELEVANT(tags)) continue;
  const type = m[1] === 'n' ? 'n' : m[1] === 'w' ? 'w' : m[1] === 'r' ? 'r' : Number(m[2]) % 2 ? 'r' : 'w';
  const oid = m[1] === 'a' ? Math.floor(Number(m[2]) / 2) : Number(m[2]);
  const key = type + oid;
  if (seen.has(key)) continue;
  seen.add(key);
  const c = center(f.geometry);
  if (!c) continue;
  elements.push([type, oid, r5(c[0]), r5(c[1]), tags]);
  if (!tags.place) cells.add(Math.floor(c[0] * 2) * 1000 + Math.floor(c[1] * 2));
}
const pack = { v: 1, id, iso: iso.split(','), built: new Date().toISOString().slice(0, 10), cells: [...cells].sort((a, b) => a - b), elements };
fs.writeFileSync(out, JSON.stringify(pack));
fs.writeFileSync(out.replace(/\.json$/, '.meta.json'), JSON.stringify({ id, iso: pack.iso, cells: pack.cells, count: elements.length }));
console.log(`${id}: ${elements.length} elements, ${cells.size} cells, ${(fs.statSync(out).size / 1e6).toFixed(2)} MB`);
