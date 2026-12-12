import fs from "node:fs";
import path from "node:path";

// Windows-1252 code points 0x80..0x9F (C1 holes 0x81,0x8D,0x8F,0x90,0x9D stay 0x81..0x9D)
const CP1252_EXT = new Map([
  [0x20ac, 0x80], [0x201a, 0x82], [0x0192, 0x83], [0x201e, 0x84], [0x2026, 0x85],
  [0x2020, 0x86], [0x2021, 0x87], [0x02c6, 0x88], [0x2030, 0x89], [0x0160, 0x8a],
  [0x2039, 0x8b], [0x0152, 0x8c], [0x017d, 0x8e], [0x2018, 0x91], [0x2019, 0x92],
  [0x201c, 0x93], [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97],
  [0x02dc, 0x98], [0x2122, 0x99], [0x0161, 0x9a], [0x203a, 0x9b], [0x0153, 0x9c],
  [0x017e, 0x9e], [0x0178, 0x9f],
]);

const CONT = "[\\u0080-\\u00bf\\u0152\\u0153\\u0160\\u0161\\u0178\\u017d\\u017e\\u0192\\u02c6\\u02dc\\u2013-\\u203a\\u20ac\\u2122]";
const MOJIBAKE_RE = new RegExp(
  `(?:[\\u00c2\\u00c3\\u00c6\\u00c9\\u00d8\\u00d9]${CONT})|(?:[\\u00e0-\\u00ef]${CONT}{2})|(?:\\u00f0${CONT}{3})|[\\u0080-\\u009f]`
);
const SPAN_RE = /[\u0080-\u00ff\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u0192\u02c6\u02dc\u2013-\u203a\u20ac\u2122]+/g;
const utf8Decoder = new TextDecoder("utf-8", { fatal: true });

function decodeOnce(str) {
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    const cp = str.charCodeAt(i);
    if (cp <= 0xff) bytes[i] = cp;
    else if (CP1252_EXT.has(cp)) bytes[i] = CP1252_EXT.get(cp);
    else return null;
  }
  try { return utf8Decoder.decode(bytes); } catch { return null; }
}

function unwind(seg) {
  let cur = seg;
  for (let pass = 0; pass < 6; pass++) {
    if (!MOJIBAKE_RE.test(cur)) break;
    const next = decodeOnce(cur);
    if (!next || next === cur) break;
    cur = next;
  }
  return cur;
}

function repairLine(line) {
  if (!MOJIBAKE_RE.test(line)) return line;
  const whole = unwind(line);
  if (whole !== line && !MOJIBAKE_RE.test(whole)) return whole;
  return line.replace(SPAN_RE, (span) => unwind(span));
}

let totalFiles = 0, totalLines = 0, leftover = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { walk(full); continue; }
    if (!/\.(ts|tsx)$/.test(entry.name)) continue;

    const raw = fs.readFileSync(full, "utf8").replace(/^\uFEFF/, "");
    const lines = raw.split(/\r?\n/);
    let changed = 0;
    const fixed = lines.map((line) => {
      const out = repairLine(line);
      if (out !== line) changed++;
      if (MOJIBAKE_RE.test(out)) leftover++;
      return out;
    });

    if (changed > 0) {
      const eol = raw.includes("\r\n") ? "\r\n" : "\n";
      fs.writeFileSync(full, fixed.join(eol), "utf8");
      totalFiles++;
      totalLines += changed;
      console.log(`[REPAIRED] ${full} (${changed} lines)`);
    }
  }
}

walk("src");
console.log(`\nSummary: repaired ${totalLines} lines across ${totalFiles} files. Remaining mojibake lines: ${leftover}`);
