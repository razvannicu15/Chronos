// node test/atlas_history.js [path/to/refreshed/core.json]
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const d3 = require("../atlas/lib/d3.min.js");
global.window = {};
require("../atlas/data/antiquity.js");
const {entries, dacAreas, dacKings} = window.antiquity;
const ids = new Set(entries.map(a => a.id));
assert.equal(ids.size, entries.length, "Duplicate editorial IDs");
assert.deepEqual(dacKings.map(k => k[2]), ["Q309869", "Q28928"]);
assert.deepEqual(dacAreas.map(f => [f.properties.from, f.properties.to]), [[-82,-44],[-43,86],[87,105]]);
for (const a of entries) {
  assert.ok(a.ro && a.en && a.description && a.english, a.id);
  assert.ok(a.year >= -700 && a.year <= 1859 && a.year !== 0, a.id);
  if (a.start != null) assert.ok(a.start <= a.year && a.year <= a.end, a.id);
  for (const id of a.related) assert.ok(ids.has(id), a.id+" -> "+id);
  if (a.ring) {
    const poly = {type:"Polygon", coordinates:[[...a.ring,a.ring[0]]]};
    assert.ok(d3.geoArea(poly) < 1 && d3.geoContains(poly, a.ll), a.id);
  }
}
for (const id of "thr get dac regia rom tr1 tr2 got gep hun slav avar bul mag pec pliska preslav voiv wall mold dob ioaniti mircea iancu stefan cosmin cumans sax szek speyer mihai calug selim union1600 miras gurus turda matei lupu branc cant fanar bucovina horea basarabia tudor blaj islaz cuza union1859".split(" "))
  assert.ok(ids.has(id), id);
const core = JSON.parse(fs.readFileSync(process.argv[2] || path.join(__dirname,"../atlas/data/core.json"), "utf8"));
const required = {
  people: [1425,36724,43715],
  events: [841211,805050,903378,602880,403416,658731,737655,2292026,4301654,690291,153702,705874,1076246,2237751,212220,2022139,954356,32832,698706,244980,1073358,178510,192303,211395,313349,123227,849286,122442,137847,473716],
  spans: [1366196,28411,193152,203817,1108445,2090473,171150,79965,577867,49683,420759,12560,1649871,655621,958291]
};
for (const [kind, keys] of Object.entries(required)) {
  const available = new Set(core[kind].map(row => row[0]));
  for (const key of keys) assert.ok(available.has(key), "Missing "+kind+" Q"+key);
}
console.log(core.gen, entries.length, "editorial entries and", Object.values(required).flat().length, "imported targets OK");

const lines = [...require("../atlas/maps/modern_borders.json").coordinates,
               ...require("../atlas/maps/north_borders.json").geometry.coordinates];
let north = -90;
for (const line of lines) {
  assert.ok(line.length >= 2);
  for (const [x,y] of line) {
    assert.ok(Number.isFinite(x) && Number.isFinite(y) && Math.abs(x)<=180 && Math.abs(y)<=90);
    north = Math.max(north, y);
  }
}
assert.ok(north > 69);
for (const [west,south,east,north,min] of [[5.9,45.8,10.5,47.9,300],[20,43.5,30,48.5,500]]) {
  let total=0, aligned=0;
  for (const line of lines) for (let i=1; i<line.length; i++) {
    const [x,y]=line[i-1];
    if (x<west || x>east || y<south || y>north) continue;
    total++;
    if (x===line[i][0] || y===line[i][1]) aligned++;
  }
  assert.ok(total>min && aligned<total*.1, "Coarse border geometry near "+west);
}

require("../atlas/ro_names.js");
const roRuler = window.roRuler;
for (const [en,ro] of [
  ["Omurtag of Bulgaria","Omurtag al Bulgariei"],["Peter I of Bulgaria","Petru I al Bulgariei"],
  ["Yaropolk II of Kiev","Iaropolk al II-lea al Kievului"],["Stefan the First-Crowned","Ștefan Întâiul Încoronat"],
  ["Andrew II of Hungary","Andrei al II-lea al Ungariei"],["Charles D. B. King","Charles D. B. King"]
]) assert.equal(roRuler(en,""),ro);
assert.equal(roRuler("Peter I of Bulgaria","Petru I"),"Petru I");
const rulers = Object.values(require("../atlas/data/rulers.json")).flat();
const offices = require("../atlas/data/offices.json").flatMap(o=>o.l);
for (const [,,,en,ro] of [...rulers,...offices]) {
  const name=roRuler(en,ro);
  assert.ok(name && !/\b(?:of|the|Emperor|First-Crowned)\b/.test(name), en+" -> "+name);
  assert.equal(roRuler(en,name),name);
}
console.log(rulers.length+offices.length,"ruler and office labels OK");
