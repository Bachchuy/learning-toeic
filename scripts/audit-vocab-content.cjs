/* Read-only source audit. Counts are structural indicators, not linguistic certification. */
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "../src/data/curated-decks");
const signatures = new Set(["factor|element|aspect|component", "handle|manage|perform|execute", "suitable|standard|proper|effective"]);
const pending = [];
const summary = fs.readdirSync(root).filter(name => name.endsWith(".json")).sort().map(file => {
  const rows = JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
  let missingIpa = 0, flagged = 0;
  rows.forEach((item, row) => {
    if (!String(item.phonetic ?? "").trim()) missingIpa++;
    if (Array.isArray(item.synonyms) && signatures.has(item.synonyms.join("|"))) {
      flagged++;
      pending.push({ file, row, word: item.word, pos: item.part_of_speech, topic: item.topic, meaning: item.meaning });
    }
  });
  return { file, rows: rows.length, missingIpa, flagged };
});
console.log(JSON.stringify({ summary, totalRows: summary.reduce((sum, x) => sum + x.rows, 0), flagged: pending.length, ...(process.argv.includes("--queue") ? { pending } : {}) }, null, 2));
