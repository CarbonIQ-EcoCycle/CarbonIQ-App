#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
let failures = 0;

function pass(msg) { console.log(`[PASS] ${msg}`); }
function warn(msg) { console.warn(`[WARN] ${msg}`); }
function fail(msg) { console.error(`[FAIL] ${msg}`); failures += 1; }

function readCleanUtf8(p) {
  return fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "");
}

function writeCleanUtf8(p, content) {
  fs.writeFileSync(p, content.replace(/^\uFEFF/, ""), "utf8");
}

// ----------------------------------------------------------------------------
// 1. Patch src/app/globals.css with Tailwind v4 @custom-variant dark + dark CSS
// ----------------------------------------------------------------------------
const globalsPath = path.join(root, "src", "app", "globals.css");
if (!fs.existsSync(globalsPath)) {
  fail("src/app/globals.css not found. Run from C:\\Projects\\carboniq-web");
} else {
  let css = readCleanUtf8(globalsPath);
  const before = css;
  const eol = css.includes("\r\n") ? "\r\n" : "\n";

  const customVariant = '@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));';
  const darkImport = '@import "../styles/carboniq-dark-mode-fix.css";';

  if (!/@custom-variant\s+dark\b/.test(css)) {
    if (/@import\s+["']tailwindcss["'];?/.test(css)) {
      css = css.replace(
        /(@import\s+["']tailwindcss["'];?)/,
        `$1${eol}${customVariant}`
      );
    } else {
      css = `${customVariant}${eol}${css}`;
    }
  }

  if (!css.includes("carboniq-dark-mode-fix.css")) {
    // Insert right after @custom-variant dark or top @import block
    if (css.includes(customVariant)) {
      css = css.replace(customVariant, `${customVariant}${eol}${darkImport}`);
    } else {
      css = `${darkImport}${eol}${css}`;
    }
  }

  if (css !== before) {
    writeCleanUtf8(globalsPath, css);
    pass("Patched src/app/globals.css with @custom-variant dark + carboniq-dark-mode-fix.css");
  } else {
    pass("src/app/globals.css already wired for dark mode");
  }
}

// ----------------------------------------------------------------------------
// 2. Wire CarbonIQThemeBridge + CarbonIQFallbackTranslator into src/lib/i18n.ts
// ----------------------------------------------------------------------------
const i18nPath = path.join(root, "src", "lib", "i18n.ts");
if (!fs.existsSync(i18nPath)) {
  fail("src/lib/i18n.ts not found.");
} else {
  let src = readCleanUtf8(i18nPath);
  const before = src;
  const eol = src.includes("\r\n") ? "\r\n" : "\n";

  const bridgeImport = 'import CarbonIQThemeBridge from "../components/CarbonIQThemeBridge";';
  const fallbackImport = 'import CarbonIQFallbackTranslator from "../components/CarbonIQFallbackTranslator";';

  if (!src.includes("CarbonIQThemeBridge")) {
    src = src.replace(
      /^("use client";?\r?\n)/,
      `$1${bridgeImport}${eol}`
    );
    if (!src.includes("CarbonIQThemeBridge")) {
      src = `${bridgeImport}${eol}${src}`;
    }
  }

  if (!src.includes("CarbonIQFallbackTranslator")) {
    src = src.replace(
      bridgeImport,
      `${bridgeImport}${eol}${fallbackImport}`
    );
  }

  // Hook both components inside I18nContext.Provider
  const providerPattern = /React\.createElement\(\s*I18nContext\.Provider\s*,\s*\{\s*value\s*\}\s*,\s*children\s*\)/g;
  const hookedProvider =
    "React.createElement(I18nContext.Provider, { value }, React.createElement(CarbonIQThemeBridge), React.createElement(CarbonIQFallbackTranslator), children)";

  if (providerPattern.test(src)) {
    src = src.replace(providerPattern, hookedProvider);
  } else if (
    !src.includes("React.createElement(CarbonIQThemeBridge)") &&
    /<I18nContext\.Provider\s+value=\{value\}>/.test(src)
  ) {
    src = src.replace(
      /<I18nContext\.Provider\s+value=\{value\}>/,
      "<I18nContext.Provider value={value}><CarbonIQThemeBridge /><CarbonIQFallbackTranslator />"
    );
  } else if (!src.includes("CarbonIQThemeBridge)")) {
    warn("Could not auto-locate I18nContext.Provider in src/lib/i18n.ts; check manually.");
  }

  if (src !== before) {
    writeCleanUtf8(i18nPath, src);
    pass("Hooked CarbonIQThemeBridge + CarbonIQFallbackTranslator into src/lib/i18n.ts");
  } else {
    pass("src/lib/i18n.ts already wired");
  }
}

// ----------------------------------------------------------------------------
// 3. Tag src/components/CarbonIQThemeToggle.tsx button with data-ciq-theme-toggle
// ----------------------------------------------------------------------------
const togglePath = path.join(root, "src", "components", "CarbonIQThemeToggle.tsx");
if (fs.existsSync(togglePath)) {
  let tSrc = readCleanUtf8(togglePath);
  const before = tSrc;

  if (!tSrc.includes("data-ciq-theme-toggle")) {
    tSrc = tSrc.replace(/<button\b/, '<button data-ciq-theme-toggle="true"');
  }

  if (tSrc !== before) {
    writeCleanUtf8(togglePath, tSrc);
    pass("Tagged src/components/CarbonIQThemeToggle.tsx with data-ciq-theme-toggle");
  } else {
    pass("src/components/CarbonIQThemeToggle.tsx already tagged");
  }
} else {
  warn("src/components/CarbonIQThemeToggle.tsx not found (CarbonIQThemeBridge still handles html.dark/data-theme).");
}

// ----------------------------------------------------------------------------
// 4. Verify new files exist, have zero UTF-8 BOM, and zero mojibake
// ----------------------------------------------------------------------------
const requiredFiles = [
  "src/styles/carboniq-dark-mode-fix.css",
  "src/lib/i18nFallbackDict.ts",
  "src/components/CarbonIQThemeBridge.tsx",
  "src/components/CarbonIQFallbackTranslator.tsx",
];

const CONT = "[\\u0080-\\u00bf\\u0152\\u0153\\u0160\\u0161\\u0178\\u017d\\u017e\\u0192\\u02c6\\u02dc\\u2013-\\u203a\\u20ac\\u2122]";
const MOJIBAKE_RE = new RegExp(`(?:[\\u00c2\\u00c3\\u00c6\\u00c9]${CONT})|[\\u0080-\\u009f]`);

for (const rel of requiredFiles) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) {
    fail(`Missing file: ${rel}`);
    continue;
  }
  const buf = fs.readFileSync(full);
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    fail(`UTF-8 BOM detected in ${rel}`);
  }
  const text = buf.toString("utf8");
  if (MOJIBAKE_RE.test(text)) {
    fail(`Mojibake detected in ${rel}`);
  }
}

if (failures > 0) {
  console.error(`\n[ERROR] Completed with ${failures} failure(s).`);
  process.exit(1);
}
console.log("\n[OK] Comprehensive Dark/Light Mode + 12-Locale Fallback Translator applied cleanly!");
