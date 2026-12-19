// Lists Geofabrik's country extracts (entries with an ISO 3166-1 code) and
// splits them into balanced chunks for the build matrix.
// Usage: node tools/plan.mjs <chunks>  -> prints JSON {include:[{chunk, items}]}
const chunks = Number(process.argv[2] ?? 8);
// Geofabrik can refuse connections for a while: retry with growing pauses.
let index;
for (let i = 0; ; i++) {
  try {
    const res = await fetch('https://download.geofabrik.de/index-v1-nogeom.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    index = await res.json();
    break;
  } catch (e) {
    if (i >= 7) throw e;
    console.error(`index: ${e.message}, retrying`);
    await new Promise((r) => setTimeout(r, 30_000 * (i + 1)));
  }
}
const items = index.features
  .map((f) => f.properties)
  .filter((p) => p['iso3166-1:alpha2'] && p.urls?.pbf)
  .map((p) => ({ id: p.id, iso: p['iso3166-1:alpha2'], name: p.name, url: p.urls.pbf }));
// Round-robin keeps big and small countries spread over the chunks.
const out = Array.from({ length: chunks }, (_, i) => ({ chunk: i, items: [] }));
items.forEach((it, i) => out[i % chunks].items.push(it));
process.stdout.write(JSON.stringify({ include: out.map((c) => ({ chunk: c.chunk, items: JSON.stringify(c.items) })) }));
console.error(`${items.length} extracts in ${chunks} chunks`);
