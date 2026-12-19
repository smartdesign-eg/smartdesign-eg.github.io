// Reads and writes the site's own files with the control panel's code (shared.js), for the automatic builder.
//   node _tools/site.js read  <site folder>              → the site's data as JSON
//   node _tools/site.js write <site folder> < patch.json  → applies the changes, writes content.js (and the home tiles in index.html)
// patch: { versions: {key: number|null}, works: {id: {set: {...}, unset: [...]}}, tiles: true }
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const [cmd, root = "."] = process.argv.slice(2);
const file = n => path.join(root, n);
vm.runInThisContext(fs.readFileSync(path.join(__dirname, "shared.js"), "utf8"));
const api = vm.runInThisContext("({readData, writeData, tilesHtml, between})");
globalThis.exists = p => fs.existsSync(file(p));
const src = fs.readFileSync(file("content.js"), "utf8");
const D = api.readData(src);
globalThis.D = D;
if (cmd === "read") {
  process.stdout.write(JSON.stringify(D));
} else if (cmd === "write") {
  const patch = JSON.parse(fs.readFileSync(0, "utf8") || "{}");
  for (const [k, v] of Object.entries(patch.versions || {})) { if (v == null) delete D.VERSIONS[k]; else D.VERSIONS[k] = v; }
  for (const [id, ch] of Object.entries(patch.works || {})) {
    const w = D.WORKS.find(x => x.id === id);
    if (!w) { console.error("no work " + id); continue; }
    Object.assign(w, ch.set || {});
    for (const f of ch.unset || []) delete w[f];
  }
  // keep the panel's own "last published" line as it was: this is not a publish from the panel
  const m = src.match(/^\/\/ آخر نشر من لوحة التحكم: (.*)\n/);
  const out = api.writeData(src, D, m ? m[1] : new Date().toISOString());
  api.readData(out); // must read back cleanly
  if (out !== src) fs.writeFileSync(file("content.js"), out);
  const html = fs.readFileSync(file("index.html"), "utf8");
  let h2 = html;
  if (patch.tiles) h2 = api.between(h2, "tiles", api.tilesHtml());
  // a design that turns round the logo got a new cover: the ring asks for the new one
  for (const id of patch.floaters || []) {
    const a = h2.indexOf("<!--sd:floaters-->"), b = h2.indexOf("<!--/sd:floaters-->"), v = D.VERSIONS[id];
    if (a < 0 || b < a || !v) continue;
    const ring = h2.slice(a, b).replace(new RegExp(`(img/work/${id}/cover\\.webp)(\\?v=\\d+)?"`, "g"), `$1?v=${v}"`);
    h2 = h2.slice(0, a) + ring + h2.slice(b);
  }
  if (h2 !== html) {
    if (!h2.includes("<!--sd:tiles-->") || !h2.includes("<!--sd:floaters-->") || !/<\/html>\s*$/.test(h2)) throw new Error("index.html");
    fs.writeFileSync(file("index.html"), h2);
  }
  console.log("written");
} else {
  console.error("use: read|write <folder>"); process.exit(2);
}
