// Fetch ~20 calligraphy objects from The Met (CC0) and save images + metadata
import fs from "fs";
import path from "path";
import fetch from "node-fetch";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUT_JSON = path.join(__dirname, "..", "data", "works.json");
const IMG_DIR = path.join(__dirname, "..", "public", "images");
fs.mkdirSync(IMG_DIR, { recursive: true });

const SEARCH_URL = "https://collectionapi.metmuseum.org/public/collection/v1/search";
const OBJ_URL = "https://collectionapi.metmuseum.org/public/collection/v1/objects/";

const MAX = 24;

function guessScript(o) {
  const s = `${o.department} ${o.culture} ${o.title} ${o.objectName}`.toLowerCase();
  if (s.includes("islamic") || s.includes("arabic")) return "Arabic";
  if (s.includes("chinese")) return "Chinese";
  if (s.includes("japanese")) return "Japanese";
  if (s.includes("iran") || s.includes("persian")) return "Persian";
  if (s.includes("latin") || s.includes("european")) return "Latin";
  return "";
}

async function main() {
  const qs = new URLSearchParams({ q: "calligraphy", hasImages: "true" });
  const searchRes = await fetch(`${SEARCH_URL}?${qs.toString()}`);
  const search = await searchRes.json();
  const ids = (search.objectIDs || []).slice(0, 150);

  const out = [];
  for (const id of ids) {
    if (out.length >= MAX) break;
    const r = await fetch(OBJ_URL + id);
    if (!r.ok) continue;
    const obj = await r.json();
    if (!obj.primaryImageSmall) continue;

    const keep = /calligra/i.test(`${obj.title} ${obj.objectName}`) ||
                 /(Islamic Art|Asian Art)/i.test(obj.department || "");
    if (!keep) continue;

    const localName = `${obj.objectID}.jpg`;
    const localPath = path.join(IMG_DIR, localName);
    try {
      const img = await fetch(obj.primaryImageSmall);
      const buf = await img.arrayBuffer();
      fs.writeFileSync(localPath, Buffer.from(buf));
    } catch {}

    out.push({
      objectID: obj.objectID,
      title: obj.title,
      artist: obj.artistDisplayName || obj.artistDisplayBio || "Unknown",
      objectDate: obj.objectDate || "",
      department: obj.department || "",
      primaryImageSmall: obj.primaryImageSmall || "",
      primaryImage: obj.primaryImage || "",
      objectURL: obj.objectURL || "",
      script: guessScript(obj),
      localThumb: `./images/${localName}`
    });
  }

  fs.writeFileSync(OUT_JSON, JSON.stringify(out, null, 2));
  console.log(`Wrote ${out.length} works.`);
}
main().catch(err => { console.error(err); process.exit(1); });
