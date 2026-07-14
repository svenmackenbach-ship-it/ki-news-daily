#!/usr/bin/env node
// add-day.mjs – fügt ein Tages-Objekt vorne in data.json ein und pusht es.
//
// Aufruf:  node add-day.mjs pfad/zum/tag.json
//          node add-day.mjs pfad/zum/tag.json --no-push   (nur lokal schreiben)
//
// Die übergebene JSON-Datei muss ein Tages-Objekt sein:
//   { "date": "2026-07-15", "items": [ { topic, title, summary, source, url }, ... ] }

import { readFile, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const run = promisify(execFile);
const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = resolve(__dirname, "data.json");

const VALID_TOPICS = [
  "Praxis & Tools",
  "Forschung & Modelle",
  "Business & DACH",
  "Regulierung & Gesellschaft",
];

async function main() {
  const args = process.argv.slice(2);
  const noPush = args.includes("--no-push");
  const inputPath = args.find((a) => !a.startsWith("--"));

  if (!inputPath) {
    console.error("❌  Bitte den Pfad zur Tages-JSON angeben.\n    Beispiel: node add-day.mjs neuer-tag.json");
    process.exit(1);
  }

  // 1) Neues Tages-Objekt einlesen & validieren
  const day = JSON.parse(await readFile(resolve(process.cwd(), inputPath), "utf8"));
  validateDay(day);

  // 2) Bestehende data.json laden
  let data = [];
  try {
    data = JSON.parse(await readFile(DATA_PATH, "utf8"));
    if (!Array.isArray(data)) throw new Error("data.json ist kein Array");
  } catch (err) {
    if (err.code === "ENOENT") data = [];
    else throw err;
  }

  // 3) Duplikat desselben Datums entfernen, dann vorne einfügen
  const before = data.length;
  data = data.filter((d) => d.date !== day.date);
  const replaced = data.length < before;
  data.unshift(day);

  // 4) Nach Datum sortieren (neueste zuerst) & speichern
  data.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  await writeFile(DATA_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");

  console.log(`✅  ${replaced ? "Ersetzt" : "Hinzugefügt"}: ${day.date} (${day.items.length} News). data.json hat jetzt ${data.length} Ausgaben.`);

  // 5) Optional committen & pushen
  if (noPush) {
    console.log("↩️  --no-push gesetzt: nichts committet.");
    return;
  }

  try {
    await git(["add", "data.json"]);
    await git(["commit", "-m", `news: ${day.date}`]);
    await git(["push"]);
    console.log("🚀  Committet und gepusht. In 1–2 Minuten ist die Seite aktualisiert.");
  } catch (err) {
    console.error("⚠️  Git-Schritt fehlgeschlagen (data.json ist lokal aber gespeichert):");
    console.error(err.stderr || err.message);
    process.exit(1);
  }
}

function validateDay(day) {
  if (!day || typeof day !== "object" || Array.isArray(day)) {
    throw new Error("Eingabe muss ein Objekt sein.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day.date || "")) {
    throw new Error('Feld "date" fehlt oder ist nicht im Format YYYY-MM-DD.');
  }
  if (!Array.isArray(day.items) || day.items.length === 0) {
    throw new Error('Feld "items" muss ein nicht-leeres Array sein.');
  }
  day.items.forEach((it, i) => {
    for (const field of ["topic", "title", "summary", "source"]) {
      if (!it[field] || typeof it[field] !== "string") {
        throw new Error(`items[${i}]: Feld "${field}" fehlt oder ist kein Text.`);
      }
    }
    if (!VALID_TOPICS.includes(it.topic)) {
      console.warn(`⚠️  items[${i}]: unbekanntes Thema "${it.topic}" (wird trotzdem angezeigt, aber ohne Themenfarbe).`);
    }
  });
}

function git(cmdArgs) {
  return run("git", cmdArgs, { cwd: __dirname });
}

main().catch((err) => {
  console.error("❌  Fehler:", err.message);
  process.exit(1);
});
