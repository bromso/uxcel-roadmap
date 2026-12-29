#!/usr/bin/env node
// Fills the Start, Target, Phase, Type, Confidence and Estimate fields on a GitHub Projects board
// from roadmap-dates.csv.
//
//   node scripts/fill-project-fields.mjs --dry-run   # show what would change
//   node scripts/fill-project-fields.mjs             # write the values
//
// Needs the GitHub CLI signed in with project access:  gh auth refresh -s project
// Options: --owner bromso --project 40 --repo bromso/uxcel-roadmap --csv roadmap-dates.csv
//          --start-field Start --target-field Target
//          --phase-field Phase --type-field Type --confidence-field Confidence
//          --estimate-field Estimate
//
// Start and Target must be date fields. Phase, Type and Confidence may be single-select
// or text fields. Estimate is a number field holding person-weeks. Any of these four that
// does not exist on the board is skipped with a warning.
// Blank values in the file are left untouched on the board.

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
const estimateName = opt("estimate-field", "Estimate");
const extraNames = {
  Phase: opt("phase-field", "Phase"),
  Type: opt("type-field", "Type"),
  Confidence: opt("confidence-field", "Confidence"),
};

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
  const extra = {};
  for (const column of Object.keys(extraNames)) extra[column] = (r[col(column)] ?? "").trim();
  const cEstimate = header.indexOf("Estimate");
  const estimate = cEstimate >= 0 ? (r[cEstimate] ?? "").trim() : "";
  if (estimate && !(Number(estimate) >= 0)) fail(`issue ${r[cIssue]} has a malformed estimate in ${csvPath}: "${estimate}"`);
  dates.set(Number(r[cIssue]), { start, target, extra, estimate });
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

// "0 · Discovery" matches an option named "0 · Discovery", "Discovery" or "discovery".
const norm = (v) => v.toLowerCase().replace(/[^a-z0-9]+/g, "");
const wordsOnly = (v) => norm(v).replace(/^\d+/, "");
const extras = []; // { column, id, isSelect, optionFor(value) }
for (const [column, name] of Object.entries(extraNames)) {
  const f = fields.find((x) => x.name.toLowerCase() === name.toLowerCase());
  if (!f) { console.warn(`Warning: no field named "${name}" on the board; skipping ${column}.`); continue; }
  const options = f.options ?? null;
  const optionFor = (value) =>
    options.find((o) => norm(o.name) === norm(value)) ??
    options.find((o) => wordsOnly(o.name) === wordsOnly(value));
  if (options) {
    const wanted = [...new Set([...dates.values()].map((d) => d.extra[column]).filter(Boolean))];
    const unmatched = wanted.filter((v) => !optionFor(v));
    if (unmatched.length) {
      fail(`field "${f.name}" has no option for: ${unmatched.join(", ")}. ` +
        `Its options are: ${options.map((o) => o.name).join(", ") || "(none)"}. Add the missing options and run again.`);
    }
  }
  extras.push({ column, id: f.id, isSelect: Boolean(options), optionFor });
}

const items = ghJson("project", "item-list", project, "--owner", owner, "--limit", "1000").items;
const byNumber = new Map();
for (const item of items) {
  const c = item.content ?? {};
  const itemRepo = typeof c.repository === "string" ? c.repository.replace("https://github.com/", "") : "";
  if (c.type === "Issue" && itemRepo.toLowerCase() === repo.toLowerCase()) byNumber.set(c.number, item.id);
}

const estimateField = fields.find((x) => x.name.toLowerCase() === estimateName.toLowerCase());
if (!estimateField) console.warn(`Warning: no field named "${estimateName}" on the board; skipping Estimate.`);
else if (estimateField.options) fail(`field "${estimateField.name}" is a single-select field; Estimate needs a number field.`);

let done = 0;
const missing = [];
for (const [number, { start, target, extra, estimate }] of [...dates].sort((a, b) => a[0] - b[0])) {
  const itemId = byNumber.get(number);
  if (!itemId) { missing.push(number); continue; }
  const edits = [[startId, "--date", start], [targetId, "--date", target]];
  const shown = [`${start} to ${target}`];
  for (const { column, id, isSelect, optionFor } of extras) {
    const value = extra[column];
    if (!value) continue;
    if (isSelect) {
      const option = optionFor(value);
      edits.push([id, "--single-select-option-id", option.id]);
      shown.push(`${column}: ${option.name}`);
    } else {
      edits.push([id, "--text", value]);
      shown.push(`${column}: ${value}`);
    }
  }
  if (estimateField && estimate) {
    edits.push([estimateField.id, "--number", estimate]);
    shown.push(`Estimate: ${estimate}`);
  }
  console.log(`${dryRun ? "would set" : "setting"} #${number}: ${shown.join(", ")}`);
  if (!dryRun) {
    for (const [id, flag, value] of edits) {
      gh("project", "item-edit", "--id", itemId, "--project-id", projectId, "--field-id", id, flag, value);
    }
  }
  done++;
}

console.log(`\n${dryRun ? "Would update" : "Updated"} ${done} of ${dates.size} issues.`);
if (missing.length) console.log(`Not on the board, skipped: ${missing.map((n) => `#${n}`).join(", ")}`);
