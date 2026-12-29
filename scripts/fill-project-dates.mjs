#!/usr/bin/env node
// Fills the Start and Target date fields on a GitHub Projects board from roadmap-dates.csv.
//
//   node scripts/fill-project-dates.mjs --dry-run   # show what would change
//   node scripts/fill-project-dates.mjs             # write the dates
//
// Needs the GitHub CLI signed in with project access:  gh auth refresh -s project
// Options: --owner bromso --project 40 --repo bromso/uxcel-roadmap
//          --start-field Start --target-field Target --csv roadmap-dates.csv

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const dryRun = args.includes("--dry-run");
const owner = opt("owner", "bromso");
const project = opt("project", "40");
const repo = opt("repo", "bromso/uxcel-roadmap");
const startName = opt("start-field", "Start");
const targetName = opt("target-field", "Target");
const csvPath = opt("csv", "roadmap-dates.csv");

const gh = (...a) => execFileSync("gh", a, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const ghJson = (...a) => JSON.parse(gh(...a, "--format", "json"));
const fail = (msg) => { console.error(`Error: ${msg}`); process.exit(1); };

// Minimal CSV reader: handles quoted fields with commas and doubled quotes.
function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((v) => v !== ""));
}

const [header, ...lines] = parseCsv(readFileSync(csvPath, "utf8"));
const col = (name) => {
  const i = header.indexOf(name);
  if (i < 0) fail(`${csvPath} has no "${name}" column`);
  return i;
};
const [cIssue, cStart, cTarget] = [col("Issue"), col("Start"), col("Target")];
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const dates = new Map();
for (const r of lines) {
  const [start, target] = [r[cStart], r[cTarget]];
  if (!isDate(start) || !isDate(target)) fail(`issue ${r[cIssue]} has a missing or malformed date in ${csvPath}`);
  dates.set(Number(r[cIssue]), { start, target });
}

const projectId = ghJson("project", "view", project, "--owner", owner).id;
const fields = ghJson("project", "field-list", project, "--owner", owner, "--limit", "100").fields;
const fieldId = (name) => {
  const f = fields.find((x) => x.name.toLowerCase() === name.toLowerCase());
  if (!f) fail(`the project has no field named "${name}". Fields: ${fields.map((x) => x.name).join(", ")}`);
  return f.id;
};
const startId = fieldId(startName);
const targetId = fieldId(targetName);

const items = ghJson("project", "item-list", project, "--owner", owner, "--limit", "1000").items;
const byNumber = new Map();
for (const item of items) {
  const c = item.content ?? {};
  const itemRepo = typeof c.repository === "string" ? c.repository.replace("https://github.com/", "") : "";
  if (c.type === "Issue" && itemRepo.toLowerCase() === repo.toLowerCase()) byNumber.set(c.number, item.id);
}

let done = 0;
const missing = [];
for (const [number, { start, target }] of [...dates].sort((a, b) => a[0] - b[0])) {
  const itemId = byNumber.get(number);
  if (!itemId) { missing.push(number); continue; }
  console.log(`${dryRun ? "would set" : "setting"} #${number}: ${start} to ${target}`);
  if (!dryRun) {
    for (const [id, value] of [[startId, start], [targetId, target]]) {
      gh("project", "item-edit", "--id", itemId, "--project-id", projectId, "--field-id", id, "--date", value);
    }
  }
  done++;
}

console.log(`\n${dryRun ? "Would update" : "Updated"} ${done} of ${dates.size} issues.`);
if (missing.length) console.log(`Not on the board, skipped: ${missing.map((n) => `#${n}`).join(", ")}`);
