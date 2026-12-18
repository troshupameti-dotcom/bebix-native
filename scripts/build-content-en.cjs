/* global __dirname */
/**
 * Ndërton content/i18n/content-en.json: çelësi është hash-i i tekstit shqip, vlera përkthimi anglisht.
 *
 *   node scripts/build-content-en.cjs <dosja>
 *
 * Dosja ka çifte skedarësh: `<emri>.json` (lista e teksteve shqip) dhe `en/<emri>.txt` (një përkthim për rresht, në të
 * njëjtën radhë). Përkthimet e reja u shtohen atyre që ekzistojnë.
 */
const fs = require("fs");
const path = require("path");

// E njëjta llogari si lib/i18n/contentHash.ts.
function contentHash(text) {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    a = Math.imul(a ^ ch, 2654435761);
    b = Math.imul(b ^ ch, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

const dir = process.argv[2];
if (!dir) throw new Error("Jep dosjen me tekstet: node scripts/build-content-en.cjs <dosja>");
const out = path.join(__dirname, "..", "content", "i18n", "content-en.json");
const dict = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")) : {};
const source = new Map();

for (const file of fs.readdirSync(path.join(dir, "en")).filter((f) => f.endsWith(".txt")).sort()) {
  const name = file.slice(0, -4);
  const sq = JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), "utf8"));
  const en = fs.readFileSync(path.join(dir, "en", file), "utf8").replace(/\r/g, "").replace(/\n$/, "").split("\n");
  if (sq.length !== en.length) throw new Error(`${name}: ${sq.length} tekste, ${en.length} përkthime`);
  sq.forEach((text, i) => {
    const key = contentHash(text);
    if (source.has(key) && source.get(key) !== text) throw new Error(`Dy tekste me të njëjtin çelës: ${text}`);
    if (!en[i].trim()) throw new Error(`${name}: përkthim bosh për "${text}"`);
    source.set(key, text);
    if (en[i].trim() !== text) dict[key] = en[i].trim();
  });
}

const sorted = Object.fromEntries(Object.entries(dict).sort(([a], [b]) => (a < b ? -1 : 1)));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify(sorted, null, 0).replace(/","/g, '",\n"')}\n`);
console.log(`${Object.keys(sorted).length} përkthime → ${path.relative(process.cwd(), out)}`);
