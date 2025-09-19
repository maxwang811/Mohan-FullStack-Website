import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, "public")));

// Dataset
let WORKS = [];
const DATA_PATH = path.join(__dirname, "data", "works.json");
function loadWorks() {
  try {
    const txt = fs.readFileSync(DATA_PATH, "utf8");
    WORKS = JSON.parse(txt);
  } catch (e) {
    console.error("Could not read data/works.json — using empty list.", e.message);
    WORKS = [];
  }
}
loadWorks();

// API
app.get("/api/works", (_req, res) => res.json(WORKS));

app.get("/api/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  const script = (req.query.script || "").toLowerCase();
  const out = WORKS.filter(w => {
    const hay = `${w.title} ${w.artist} ${w.script}`.toLowerCase();
    const qok = q ? hay.includes(q) : true;
    const sok = script ? (w.script || "").toLowerCase().includes(script) : true;
    return qok && sok;
  });
  res.json(out);
});

// Root
app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => console.log(`✅ http://localhost:${PORT}`));
