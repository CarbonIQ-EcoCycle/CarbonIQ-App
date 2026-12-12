"use client";

import { useEffect } from "react";
import {
  FALLBACK_LOCALES,
  FALLBACK_PHRASES,
  FALLBACK_SDG_WORD,
  FALLBACK_TARGETS_WORD,
  type FallbackLocaleCode,
} from "../lib/i18nFallbackDict";

const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "CODE",
  "PRE",
  "SVG",
  "MATH",
  "TEXTAREA",
  "OPTION",
]);

function normalizeLocale(raw: string | null | undefined): FallbackLocaleCode {
  if (!raw) return "en";
  const lower = raw.toLowerCase().split("-")[0];
  return (FALLBACK_LOCALES as readonly string[]).includes(lower)
    ? (lower as FallbackLocaleCode)
    : "en";
}

function readCurrentLocale(): FallbackLocaleCode {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem("ciq_locale_v1");
    if (stored) return normalizeLocale(stored);
  } catch {
    // Ignore storage read errors
  }
  return normalizeLocale(document.documentElement.lang);
}

function normalizeSpace(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

function translateSinglePhrase(trimmed: string, locale: Exclude<FallbackLocaleCode, "en">): string | null {
  const dict = FALLBACK_PHRASES[locale];

  // 1. Direct exact match
  if (dict[trimmed]) return dict[trimmed];

  // 2. Normalized whitespace match (handles multi-line JSX literals)
  const norm = normalizeSpace(trimmed);
  if (dict[norm]) return dict[norm];

  // 3. Pattern: "(Targets 13.2 & 13.3)" or "Targets 13.2 & 13.3"
  const targetsMatch = norm.match(/^(\(?)Targets(\s+.+\)?)$/);
  if (targetsMatch) {
    return `${targetsMatch[1]}${FALLBACK_TARGETS_WORD[locale]}${targetsMatch[2]}`;
  }

  // 4. Pattern: "Active Module: Global Coordinate Engine · QUBO Optimizer · Offset MRV"
  const colonIdx = norm.indexOf(":");
  if (colonIdx > 1 && colonIdx < 32) {
    const head = norm.slice(0, colonIdx).trim();
    const tail = norm.slice(colonIdx + 1).trim();
    const trHead = dict[head];
    if (trHead) {
      const trTail = translateCompound(tail, locale) ?? tail;
      return `${trHead}: ${trTail}`;
    }
  }

  // 5. Pattern: "01 · EVERYDAY CITIZENRY" or "SDG 13 · Climate Action"
  const numDot = norm.match(/^(\d{2})\s*[·•]\s*(.+)$/);
  if (numDot) {
    const trRight = dict[numDot[2].trim()];
    if (trRight) return `${numDot[1]} · ${trRight}`;
  }

  const sdgDot = norm.match(/^SDG\s+(\d+)\s*[·•]\s*(.+)$/);
  if (sdgDot) {
    const trRight = dict[sdgDot[2].trim()];
    if (trRight) return `${FALLBACK_SDG_WORD[locale]} ${sdgDot[1]} · ${trRight}`;
  }

  return null;
}

function translateCompound(text: string, locale: Exclude<FallbackLocaleCode, "en">): string | null {
  const direct = translateSinglePhrase(text, locale);
  if (direct) return direct;

  // Try splitting on middle-dot separator " · "
  if (text.includes("·")) {
    const parts = text.split(/\s*·\s*/);
    let hit = false;
    const mapped = parts.map((p) => {
      const tr = translateSinglePhrase(p.trim(), locale);
      if (tr) {
        hit = true;
        return tr;
      }
      return p.trim();
    });
    if (hit) return mapped.join(" · ");
  }

  return null;
}

function isSkippable(node: Node): boolean {
  let el: HTMLElement | null = node.parentElement;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.getAttribute("data-no-translate") === "true") return true;
    if (el.isContentEditable) return true;
    el = el.parentElement;
  }
  return false;
}

export default function CarbonIQFallbackTranslator() {
  useEffect(() => {
    const originals = new WeakMap<Text, string>();
    const lastApplied = new WeakMap<Text, string>();
    const attrOriginals = new WeakMap<Element, Map<string, string>>();
    let rafId = 0;

    const processTextNode = (node: Text, locale: FallbackLocaleCode) => {
      if (isSkippable(node)) return;
      const current = node.nodeValue ?? "";
      if (!current.trim()) return;

      // Track original English text safely; if React updated the text node to something new, refresh baseline
      if (!originals.has(node)) {
        originals.set(node, current);
      } else if (lastApplied.has(node) && current !== lastApplied.get(node)) {
        originals.set(node, current);
        lastApplied.delete(node);
      }

      const base = originals.get(node) ?? current;

      if (locale === "en") {
        if (node.nodeValue !== base) {
          node.nodeValue = base;
        }
        lastApplied.delete(node);
        return;
      }

      const trimmed = base.trim();
      if (!trimmed) return;

      const translated = translateCompound(trimmed, locale);
      if (!translated) return;

      const lead = base.slice(0, base.indexOf(trimmed));
      const trail = base.slice(base.indexOf(trimmed) + trimmed.length);
      const nextVal = `${lead}${translated}${trail}`;

      if (node.nodeValue !== nextVal) {
        node.nodeValue = nextVal;
      }
      lastApplied.set(node, nextVal);
    };

    const processAttributes = (root: ParentNode, locale: FallbackLocaleCode) => {
      const elements = root.querySelectorAll<HTMLElement>("[aria-label], [title], [placeholder]");
      elements.forEach((el) => {
        if (el.getAttribute("data-no-translate") === "true") return;
        let map = attrOriginals.get(el);
        if (!map) {
          map = new Map<string, string>();
          attrOriginals.set(el, map);
        }
        for (const attr of ["aria-label", "title", "placeholder"]) {
          const val = el.getAttribute(attr);
          if (!val || !val.trim()) continue;
          if (!map.has(attr)) map.set(attr, val);
          const orig = map.get(attr) ?? val;

          if (locale === "en") {
            if (val !== orig) el.setAttribute(attr, orig);
          } else {
            const tr = translateCompound(orig.trim(), locale);
            if (tr && val !== tr) el.setAttribute(attr, tr);
          }
        }
      });
    };

    const runPass = (forcedLocale?: FallbackLocaleCode) => {
      const locale = forcedLocale ?? readCurrentLocale();
      document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
      if (!document.body) return;

      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let current = walker.nextNode();
      while (current) {
        processTextNode(current as Text, locale);
        current = walker.nextNode();
      }
      processAttributes(document.body, locale);
    };

    const schedulePass = (forcedLocale?: FallbackLocaleCode) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        runPass(forcedLocale);
      });
    };

    runPass();

    const domObserver = new MutationObserver(() => {
      schedulePass();
    });
    if (document.body) {
      domObserver.observe(document.body, { childList: true, subtree: true });
    }

    const langObserver = new MutationObserver(() => {
      schedulePass(normalizeLocale(document.documentElement.lang));
    });
    langObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });

    const onLocaleEvent = (ev: Event) => {
      const custom = ev as CustomEvent<string | { locale?: string }>;
      const detail = custom.detail;
      if (typeof detail === "string") {
        schedulePass(normalizeLocale(detail));
      } else if (detail && typeof detail.locale === "string") {
        schedulePass(normalizeLocale(detail.locale));
      } else {
        schedulePass();
      }
    };

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === "ciq_locale_v1") {
        schedulePass(normalizeLocale(ev.newValue));
      }
    };

    const onHashChange = () => schedulePass();

    window.addEventListener("ciq:locale-change", onLocaleEvent);
    window.addEventListener("storage", onStorage);
    window.addEventListener("hashchange", onHashChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      domObserver.disconnect();
      langObserver.disconnect();
      window.removeEventListener("ciq:locale-change", onLocaleEvent);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  return null;
}
