// Writes index.json listing every pack: id, iso codes, cells, size.
// A pack without its .meta.json (one kept from an earlier month) is read to make one.
// Usage: node tools/index.mjs <dir with *.json.gz and *.meta.json>
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
const dir = process.argv[2];
const packs = [];
for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.json.gz'))) {
  const id = f.slice(0, -'.json.gz'.length);
  const meta = path.join(dir, `${id}.meta.json`);
  if (fs.existsSync(meta)) packs.push(JSON.parse(fs.readFileSync(meta, 'utf8')));
  else {
    const p = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir, f))));
    packs.push({ id: p.id, iso: p.iso, cells: p.cells, count: p.elements.length });
  }
}
packs.sort((a, b) => a.id.localeCompare(b.id));
fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify({ v: 1, built: new Date().toISOString().slice(0, 10), packs }));
console.log(`${packs.length} packs, ${packs.reduce((a, p) => a + p.count, 0)} elements`);
