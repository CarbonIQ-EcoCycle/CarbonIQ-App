"use client";

import React from "react";

export type EcoGradeLetter = "A" | "B" | "C" | "D" | "E";

export interface EcoGradeInfo {
  grade: EcoGradeLetter;
  label: string;
  bgClass: string;
  softClass: string;
  ringClass: string;
}

const GRADE_META: Record<EcoGradeLetter, EcoGradeInfo> = {
  A: {
    grade: "A",
    label: "Cleanest",
    bgClass: "bg-[#15803D] text-white",
    softClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35",
    ringClass: "ring-emerald-400",
  },
  B: {
    grade: "B",
    label: "Low impact",
    bgClass: "bg-[#65A30D] text-white",
    softClass: "bg-lime-500/15 text-lime-800 dark:text-lime-300 border-lime-500/35",
    ringClass: "ring-lime-400",
  },
  C: {
    grade: "C",
    label: "Moderate",
    bgClass: "bg-[#CA8A04] text-[#111317]",
    softClass: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35",
    ringClass: "ring-amber-400",
  },
  D: {
    grade: "D",
    label: "High impact",
    bgClass: "bg-[#EA580C] text-white",
    softClass: "bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-500/35",
    ringClass: "ring-orange-400",
  },
  E: {
    grade: "E",
    label: "Heavy impact",
    bgClass: "bg-[#DC2626] text-white",
    softClass: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/35",
    ringClass: "ring-red-400",
  },
};

export function getMealEcoGrade(gramsCo2: number): EcoGradeInfo {
  if (gramsCo2 <= 80) return GRADE_META.A;
  if (gramsCo2 <= 150) return GRADE_META.B;
  if (gramsCo2 <= 260) return GRADE_META.C;
  if (gramsCo2 <= 380) return GRADE_META.D;
  return GRADE_META.E;
}

export function getPackEcoGrade(gramsCo2: number): EcoGradeInfo {
  if (gramsCo2 <= 6) return GRADE_META.A;
  if (gramsCo2 <= 13) return GRADE_META.B;
  if (gramsCo2 <= 19) return GRADE_META.C;
  if (gramsCo2 <= 25) return GRADE_META.D;
  return GRADE_META.E;
}

export function getFreightEcoGrade(gramsCo2: number): EcoGradeInfo {
  if (gramsCo2 <= 5) return GRADE_META.A;
  if (gramsCo2 <= 20) return GRADE_META.B;
  if (gramsCo2 <= 50) return GRADE_META.C;
  if (gramsCo2 <= 150) return GRADE_META.D;
  return GRADE_META.E;
}

export function getWholesaleEcoGrade(kgCo2PerKg: number): EcoGradeInfo {
  if (kgCo2PerKg <= 0.4) return GRADE_META.A;
  if (kgCo2PerKg <= 0.9) return GRADE_META.B;
  if (kgCo2PerKg <= 1.5) return GRADE_META.C;
  if (kgCo2PerKg <= 2.4) return GRADE_META.D;
  return GRADE_META.E;
}

const ALL_GRADES: EcoGradeLetter[] = ["A", "B", "C", "D", "E"];

export function EcoGradePill({
  info,
  tooltip,
  compact = false,
}: {
  info: EcoGradeInfo;
  tooltip: string;
  compact?: boolean;
}) {
  return (
    <span
      tabIndex={0}
      title={tooltip}
      aria-label={`Grade ${info.grade} (${info.label}): ${tooltip}`}
      className={`group relative inline-flex items-center gap-1.5 rounded-lg border font-sans cursor-help focus:outline-none focus:ring-2 ${info.ringClass} ${info.softClass} ${
        compact ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-1 text-xs"
      }`}
    >
      <span
        className={`inline-flex items-center justify-center rounded font-mono font-extrabold ${info.bgClass} ${
          compact ? "h-4 w-4 text-[10px]" : "h-5 w-5 text-xs"
        }`}
      >
        {info.grade}
      </span>
      <span className="font-bold whitespace-nowrap">{info.label}</span>
      <span
        role="tooltip"
        className="pointer-events-none hidden sm:block absolute left-1/2 bottom-full z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#111317] px-2.5 py-1 font-mono text-[11px] font-medium text-white opacity-0 shadow-lg ring-1 ring-white/15 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {tooltip}
      </span>
    </span>
  );
}

export function EcoGradeScale({
  info,
  tooltip,
}: {
  info: EcoGradeInfo;
  tooltip: string;
}) {
  return (
    <div
      tabIndex={0}
      title={tooltip}
      aria-label={`Eco-Grade ${info.grade} (${info.label}): ${tooltip}`}
      className="group relative inline-flex items-center gap-1 rounded-xl bg-white/5 p-1.5 cursor-help focus:outline-none focus:ring-2 focus:ring-[#FFCC05]"
    >
      {ALL_GRADES.map((letter) => {
        const meta = GRADE_META[letter];
        const active = letter === info.grade;
        return (
          <span
            key={letter}
            className={`inline-flex items-center justify-center rounded-lg font-mono font-extrabold transition-all ${
              active
                ? `${meta.bgClass} h-9 w-9 text-base shadow-md ring-2 ring-white`
                : `${meta.bgClass} h-7 w-6 text-[11px] opacity-35`
            }`}
          >
            {letter}
          </span>
        );
      })}
      <span
        role="tooltip"
        className="pointer-events-none hidden sm:block absolute right-0 bottom-full z-50 mb-2 whitespace-nowrap rounded-lg bg-[#0A0C10] px-2.5 py-1 font-mono text-[11px] font-medium text-amber-300 opacity-0 shadow-lg ring-1 ring-white/20 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {tooltip}
      </span>
    </div>
  );
}