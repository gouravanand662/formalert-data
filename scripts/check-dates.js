// Checks dates.json before it reaches students' phones. Run:  node scripts/check-dates.js
// GitHub runs it automatically on every change (see .github/workflows/check.yml), and a
// change that fails must not be merged.
//
// The app checks the same rules again (src/lib/officialDates.js in the app), and skips
// any entry that fails — so a mistake here means students silently get NO date.
const fs = require('fs');
const path = require('path');

// The exam ids the app knows (POPULAR_FORMS in the app's src/data/catalog.js).
// Keep this list in sync when exams are added to the app.
const KNOWN_IDS = [
  'jee-main', 'jee-advanced', 'bitsat',
  'mht-cet', 'kcet', 'comedk', 'wbjee', 'ap-eapcet', 'ts-eapcet', 'keam',
  'viteee', 'srmjeee', 'met',
  'josaa', 'csab', 'jac-delhi',
  'neet-ug', 'cuet-ug', 'clat', 'cat',
  'upsc-cse', 'nda', 'ssc-cgl', 'ssc-chsl', 'ibps-po', 'nsp',
];

const errors = [];
const warnings = [];

function isValidDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}
const sensible = (s) => isValidDate(s) && +s.slice(0, 4) >= 2025 && +s.slice(0, 4) <= 2035;
const today = new Date().toISOString().slice(0, 10);

let data;
try {
  data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dates.json'), 'utf8'));
} catch (e) {
  console.error(`✗ dates.json is not valid JSON: ${e.message}`);
  process.exit(1);
}

if (data.version !== 1) errors.push('"version" must be 1');
if (typeof data.exams !== 'object' || data.exams === null || Array.isArray(data.exams)) {
  errors.push('"exams" must be an object like { "jee-main": { ... } }');
} else {
  for (const [id, e] of Object.entries(data.exams)) {
    const bad = (msg) => errors.push(`${id}: ${msg}`);
    if (!KNOWN_IDS.includes(id)) bad('unknown exam id (the app will ignore it)');
    if (typeof e !== 'object' || e === null) { bad('must be an object'); continue; }
    const allowed = ['cycle', 'lastDate', 'examDate', 'source', 'checked'];
    for (const k of Object.keys(e)) if (!allowed.includes(k)) bad(`unknown field "${k}"`);
    if (typeof e.cycle !== 'string' || !e.cycle.trim() || e.cycle.length > 40) bad('"cycle" is required, e.g. "2027 Session 2" (max 40 characters)');
    if (!sensible(e.lastDate)) bad('"lastDate" must be a real date like "2027-02-25"');
    if (e.examDate !== undefined && e.examDate !== '' && !sensible(e.examDate)) bad('"examDate" must be a real date or ""');
    if (e.examDate && e.lastDate && e.examDate < e.lastDate) bad('"examDate" is before "lastDate"');
    if (typeof e.source !== 'string' || !/^https:\/\/[^\s]+$/.test(e.source) || e.source.length > 500) bad('"source" must be the https link to the official notice');
    if (!isValidDate(e.checked)) bad('"checked" must be the date you checked the notice, e.g. "2026-12-03"');
    else if (e.checked > today) bad('"checked" is in the future');
    if (isValidDate(e.lastDate) && e.lastDate < today) warnings.push(`${id}: last date ${e.lastDate} has passed — replace it when the next round is announced`);
  }
}

for (const w of warnings) console.log(`⚠ ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  console.error(`\n${errors.length} problem(s). Fix them before publishing.`);
  process.exit(1);
}
console.log(`✓ dates.json is valid (${Object.keys(data.exams).length} exams).`);
