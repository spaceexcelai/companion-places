// Writes index.json listing every pack: id, iso codes, cells, size.
// Usage: node tools/index.mjs <dir with *.json.gz and *.meta.json>
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2];
const packs = fs.readdirSync(dir).filter((f) => f.endsWith('.meta.json')).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
packs.sort((a, b) => a.id.localeCompare(b.id));
fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify({ v: 1, built: new Date().toISOString().slice(0, 10), packs }));
console.log(`${packs.length} packs`);
