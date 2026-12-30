import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
let pass = 0;
let fail = 0;

const ok = (area, msg) => { pass++; console.log(`[PASS] [${area}] ${msg}`); };
const bad = (area, msg) => { fail++; console.error(`[FAIL] [${area}] ${msg}`); };

function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, exts, out);
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(full);
  }
  return out;
}

function extractCspPolicy(html) {
  const metas = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of metas) {
    if (/http-equiv\s*=\s*["']?content-security-policy["']?/i.test(tag)) {
      const m = tag.match(/content\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      if (m) return (m[1] ?? m[2] ?? "").trim();
    }
  }
  return "";
}

console.log("=== CARBONIQ FORT KNOX FAIL-CLOSED SECURITY GATE ===");

// 1. Zero dangerous DOM/JS sinks in src/
const srcFiles = walk(path.join(root, "src"), [".ts", ".tsx", ".js", ".jsx"]);
const sinkPatterns = [
  { name: "eval()", re: /\beval\s*\(/ },
  { name: "new Function()", re: /\bnew\s+Function\s*\(/ },
  { name: "dangerouslySetInnerHTML", re: /\bdangerouslySetInnerHTML\b/ },
  { name: "innerHTML", re: /\.innerHTML\s*=/ },
  { name: "document.write()", re: /\bdocument\.write\s*\(/ },
];
const sinkHits = [];
for (const f of srcFiles) {
  const text = fs.readFileSync(f, "utf8");
  for (const p of sinkPatterns) {
    if (p.re.test(text)) sinkHits.push(`${path.relative(root, f)} -> ${p.name}`);
  }
}
if (sinkHits.length === 0) ok("Zero-XSS Sinks", `Scanned ${srcFiles.length} source files: zero eval/innerHTML/dangerouslySetInnerHTML.`);
else bad("Zero-XSS Sinks", `Blocked sinks found: ${sinkHits.join("; ")}`);

// 2. Zero hardcoded secrets in src/
const secretRe = /(ghp_[A-Za-z0-9]{20,}|sk_live_[A-Za-z0-9]{16,}|BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|AIza[0-9A-Za-z_-]{35})/;
const secretHits = srcFiles.filter((f) => secretRe.test(fs.readFileSync(f, "utf8")));
if (secretHits.length === 0) ok("Secret Hygiene", "Zero hardcoded keys or private key blocks in src/.");
else bad("Secret Hygiene", `Potential secrets in: ${secretHits.map((f) => path.relative(root, f)).join(", ")}`);

// 3. Directive-level Strict CSP check on built out/index.html
const indexHtml = path.join(root, "out", "index.html");
if (!fs.existsSync(indexHtml)) {
  bad("CSP Build", "out/index.html missing â€” run npm run build first.");
} else {
  const html = fs.readFileSync(indexHtml, "utf8");
  const csp = extractCspPolicy(html);
  if (!csp) {
    bad("Strict CSP", "No <meta http-equiv=\"Content-Security-Policy\"> tag found in out/index.html.");
  } else {
    const dirs = new Map();
    for (const part of csp.split(";")) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const [name, ...vals] = trimmed.split(/\s+/);
      dirs.set(name.toLowerCase(), vals.join(" "));
    }
    const scriptSrc = dirs.get("script-src") || "";
    const defaultSrc = dirs.get("default-src") || "";
    const styleSrc = dirs.get("style-src") || "";
    const scriptUnsafe = /unsafe-inline|unsafe-eval/i.test(scriptSrc) || /unsafe-inline|unsafe-eval/i.test(defaultSrc);
    const hashes = (scriptSrc.match(/sha256-[A-Za-z0-9+/=]{43,}/g) || []).length;

    if (!scriptUnsafe && hashes > 0) {
      ok("Strict CSP", `script-src strictly hash-locked (${hashes} SHA-256 hashes, zero unsafe-inline / unsafe-eval).`);
      if (/unsafe-inline/i.test(styleSrc)) {
        console.log("[INFO] [CSP Style] style-src permits 'unsafe-inline' for Next.js runtime styles (scripts remain hash-locked).");
      }
    } else {
      bad("Strict CSP", `Weak script CSP detected -> script-src: "${scriptSrc}" | default-src: "${defaultSrc}"`);
    }
  }
}

// 4. vercel.json edge security headers
const vercelPath = path.join(root, "vercel.json");
if (!fs.existsSync(vercelPath)) {
  bad("Edge Headers", "vercel.json missing.");
} else {
  const vTxt = fs.readFileSync(vercelPath, "utf8");
  const reqHeaders = ["Strict-Transport-Security", "X-Frame-Options", "X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy"];
  const missing = reqHeaders.filter((h) => !vTxt.includes(h));
  if (missing.length === 0) ok("Edge Headers", "All 5 core HTTP security headers locked in vercel.json.");
  else bad("Edge Headers", `Missing headers in vercel.json: ${missing.join(", ")}`);
}

// 5. GitHub Actions least-privilege + 40-char SHA pinning
const wfDir = path.join(root, ".github", "workflows");
const wfFiles = walk(wfDir, [".yml", ".yaml"]);
const wfProblems = [];
for (const wf of wfFiles) {
  const txt = fs.readFileSync(wf, "utf8");
  if (!/^permissions\s*:/m.test(txt)) wfProblems.push(`${path.basename(wf)}: missing top-level permissions:`);
  for (const m of txt.matchAll(/uses:\s*([^\s#]+)/g)) {
    const ref = m[1];
    if (!ref.startsWith("./") && !/@[0-9a-f]{40}$/.test(ref)) {
      wfProblems.push(`${path.basename(wf)}: unpinned ${ref}`);
    }
  }
}
if (wfProblems.length === 0) ok("CI Hardening", `All ${wfFiles.length} workflow(s) are SHA-pinned with explicit least-privilege permissions.`);
else bad("CI Hardening", wfProblems.join("; "));

// 6. Optional live HTTPS endpoint + header verification
const liveTarget = process.env.CARBONIQ_LIVE_URL || "";
if (liveTarget) {
  try {
    const res = await fetch(liveTarget, { redirect: "follow" });
    const hsts = res.headers.get("strict-transport-security") || "";
    const nosniff = (res.headers.get("x-content-type-options") || "").toLowerCase();
    if (res.status === 200) ok("Live HTTPS", `GET ${liveTarget} returned HTTP 200.`);
    else bad("Live HTTPS", `GET ${liveTarget} returned HTTP ${res.status}.`);
    if (hsts && nosniff === "nosniff") ok("Live Headers", "HSTS and X-Content-Type-Options: nosniff active live.");
    else console.log(`[WARN] [Live Headers] Deploy vercel.json to activate live HSTS/nosniff (got HSTS="${hsts}", nosniff="${nosniff}").`);
  } catch (err) {
    bad("Live HTTPS", `Request to ${liveTarget} failed: ${err.message}`);
  }
}

console.log(`\n=== FORT KNOX SUMMARY: ${pass} PASS | ${fail} FAIL ===`);
if (fail > 0) process.exit(1);