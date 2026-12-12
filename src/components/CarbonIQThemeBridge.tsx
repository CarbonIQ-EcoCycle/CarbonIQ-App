"use client";

import { useEffect, useRef } from "react";

type ThemeMode = "light" | "dark";

const STORAGE_KEYS = ["ciq_theme_v1", "carboniq-theme", "carboniq_theme", "theme"] as const;

declare global {
  interface Window {
    __ciqSetTheme?: (mode: ThemeMode) => void;
    __ciqToggleTheme?: () => ThemeMode;
    __ciqGetTheme?: () => ThemeMode;
  }
}

function readSavedTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    for (const key of STORAGE_KEYS) {
      const val = window.localStorage.getItem(key);
      if (val === "dark" || val === "light") return val;
    }
  } catch {
    // Ignore storage access restrictions
  }
  const html = document.documentElement;
  if (html.classList.contains("dark") || html.getAttribute("data-theme") === "dark") {
    return "dark";
  }
  return "light";
}

function writeSavedTheme(mode: ThemeMode): void {
  try {
    for (const key of STORAGE_KEYS) {
      window.localStorage.setItem(key, mode);
    }
  } catch {
    // Ignore storage write restrictions
  }
}

export default function CarbonIQThemeBridge() {
  const syncingRef = useRef(false);

  useEffect(() => {
    const html = document.documentElement;

    const applyTheme = (mode: ThemeMode, persist = true) => {
      syncingRef.current = true;
      try {
        const isDark = mode === "dark";
        html.classList.toggle("dark", isDark);
        html.classList.toggle("light", !isDark);
        html.setAttribute("data-theme", mode);
        html.style.colorScheme = mode;
        if (document.body) {
          document.body.classList.toggle("dark", isDark);
          document.body.setAttribute("data-theme", mode);
        }
        if (persist) {
          writeSavedTheme(mode);
        }
        window.dispatchEvent(new CustomEvent("ciq:theme-change", { detail: mode }));
      } finally {
        // Release guard on next microtask so MutationObserver ignores our own writes
        queueMicrotask(() => {
          syncingRef.current = false;
        });
      }
    };

    const getCurrentTheme = (): ThemeMode =>
      html.classList.contains("dark") || html.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";

    // Expose global helpers
    window.__ciqGetTheme = getCurrentTheme;
    window.__ciqSetTheme = (mode: ThemeMode) => applyTheme(mode, true);
    window.__ciqToggleTheme = () => {
      const next: ThemeMode = getCurrentTheme() === "dark" ? "light" : "dark";
      applyTheme(next, true);
      return next;
    };

    // Hydrate saved theme immediately on mount
    applyTheme(readSavedTheme(), false);

    // Keep .dark and data-theme bidirectionally synchronized whenever any component changes either one
    const observer = new MutationObserver((mutations) => {
      if (syncingRef.current) return;
      for (const m of mutations) {
        if (m.attributeName === "data-theme") {
          const attr = html.getAttribute("data-theme");
          if (attr === "dark" || attr === "light") {
            applyTheme(attr, true);
            return;
          }
        }
        if (m.attributeName === "class") {
          const hasDark = html.classList.contains("dark");
          const expected: ThemeMode = hasDark ? "dark" : "light";
          if (html.getAttribute("data-theme") !== expected) {
            applyTheme(expected, true);
            return;
          }
        }
      }
    });
    observer.observe(html, { attributes: true, attributeFilter: ["class", "data-theme"] });

    // Cross-tab sync
    const onStorage = (ev: StorageEvent) => {
      if (ev.key && (STORAGE_KEYS as readonly string[]).includes(ev.key)) {
        if (ev.newValue === "dark" || ev.newValue === "light") {
          applyTheme(ev.newValue, false);
        }
      }
    };
    window.addEventListener("storage", onStorage);

    // Fail-safe click listener specifically for the tagged CarbonIQThemeToggle button
    // (Only acts if the button's own onClick did not already change the DOM theme)
    const onDocumentClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const btn = target?.closest<HTMLElement>(
        '[data-ciq-theme-toggle="true"], button[aria-label*="dark mode" i], button[aria-label*="light mode" i], button[title*="dark mode" i], button[title*="light mode" i]'
      );
      if (!btn) return;
      const before = getCurrentTheme();
      window.setTimeout(() => {
        const after = getCurrentTheme();
        if (after === before) {
          applyTheme(before === "dark" ? "light" : "dark", true);
        }
      }, 24);
    };
    document.addEventListener("click", onDocumentClick, true);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("click", onDocumentClick, true);
    };
  }, []);

  return null;
}
