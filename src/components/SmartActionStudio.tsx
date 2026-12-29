"use client";

import React, { useMemo, useState } from "react";
import {
  runStreetSweep,
  SWEEP_SCENARIOS,
  type SweepScenarioId,
} from "../lib/smartSignalEngine";
import {
  runAdaptiveDispatchPlan,
  type PlannerDepthId,
  type PlannerTaskId,
} from "../lib/smartDispatchEngine";

type StudioTab = "hotspot" | "planner";

export default function SmartActionStudio() {
  const [activeTab, setActiveTab] = useState<StudioTab>("hotspot");

  // Tab 1: Clean-Air Hotspot Spotter state
  const [scenarioId, setScenarioId] = useState<SweepScenarioId>("rush_hour");
  const [batchSize, setBatchSize] = useState<number>(16);
  const [humidityFilterOn, setHumidityFilterOn] = useState<boolean>(true);
  const [sweepSeed, setSweepSeed] = useState<number>(1042);

  // Tab 2: Clean Route & Solar-Shift Planner state
  const [taskId, setTaskId] = useState<PlannerTaskId>("clean_corridor");
  const [depth, setDepth] = useState<PlannerDepthId>("balanced");
  const [planSeed, setPlanSeed] = useState<number>(3088);

  const sweepResult = useMemo(
    () => runStreetSweep(scenarioId, batchSize, humidityFilterOn, sweepSeed),
    [scenarioId, batchSize, humidityFilterOn, sweepSeed]
  );

  const planResult = useMemo(
    () => runAdaptiveDispatchPlan(taskId, depth, planSeed),
    [taskId, depth, planSeed]
  );

  const handleDownloadPlan = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      mode: "offline-on-device-planning",
      task: planResult.taskTitle,
      metrics: {
        primary: {
          label: planResult.primaryMetricLabel,
          value: planResult.primaryMetricValue,
        },
        secondary: {
          label: planResult.secondaryMetricLabel,
          value: planResult.secondaryMetricValue,
        },
        constraintsSatisfied: planResult.constraintsSatisfied,
        runtimeMs: planResult.runtimeMs,
      },
      decisions: planResult.items,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carboniq-${planResult.taskId}-plan.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Build lightweight SVG polyline coordinates for live refinement curve
  const chartPoints = useMemo(() => {
    const pts = planResult.history;
    if (pts.length === 0) return { smartPath: "", greedyY: 40, minC: 0, maxC: 1 };
    let minC = planResult.greedyCost;
    let maxC = planResult.greedyCost;
    for (const p of pts) {
      if (p.smartCost < minC) minC = p.smartCost;
      if (p.smartCost > maxC) maxC = p.smartCost;
    }
    const span = Math.max(1e-3, maxC - minC);
    const padMin = minC - span * 0.12;
    const padMax = maxC + span * 0.12;
    const fullSpan = padMax - padMin;

    const width = 460;
    const height = 112;
    const toY = (v: number) =>
      Number((height - 10 - ((v - padMin) / fullSpan) * (height - 20)).toFixed(1));

    const smartPath = pts
      .map((p, idx) => {
        const x =
          pts.length === 1
            ? width / 2
            : 12 + (idx / (pts.length - 1)) * (width - 24);
        return `${x.toFixed(1)},${toY(p.smartCost)}`;
      })
      .join(" ");

    return {
      smartPath,
      greedyY: toY(planResult.greedyCost),
      minC: padMin,
      maxC: padMax,
    };
  }, [planResult]);

  return (
    <section
      id="smart-action-studio"
      aria-label="CarbonIQ Offline Action Studio"
      className="my-6 rounded-2xl border border-emerald-900/15 bg-white p-5 shadow-sm dark:border-emerald-400/20 dark:bg-slate-900"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-700">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-900/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            100% OFFLINE ON-DEVICE ENGINE Â· ZERO CLOUD SERVER
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
            CarbonIQ Live Action Studio
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Test two built-in decision tools directly on your phone or browser: spot a single
            hidden pollution spike inside a noisy street sweep, or optimize clean-air corridors
            and midday solar load shifting with zero internet connection.
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Choose offline action tool"
          className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "hotspot"}
            aria-label="Open Clean-Air Hotspot Spotter"
            onClick={() => setActiveTab("hotspot")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === "hotspot"
                ? "bg-emerald-800 text-white shadow-sm"
                : "text-slate-700 hover:bg-white/70 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            Clean-Air Hotspot Spotter
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "planner"}
            aria-label="Open Clean Route and Solar Planner"
            onClick={() => setActiveTab("planner")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === "planner"
                ? "bg-emerald-800 text-white shadow-sm"
                : "text-slate-700 hover:bg-white/70 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            Clean Route &amp; Solar Planner
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: CLEAN-AIR HOTSPOT SPOTTER                                    */}
      {/* =================================================================== */}
      {activeTab === "hotspot" && (
        <div className="mt-4 space-y-4">
          {/* Scenario Preset Pills */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {SWEEP_SCENARIOS.map((sc) => {
              const isSelected = sc.id === scenarioId;
              return (
                <button
                  key={sc.id}
                  type="button"
                  aria-label={`Load scenario: ${sc.title}`}
                  onClick={() => {
                    setScenarioId(sc.id);
                    setSweepSeed((s) => s + 13);
                  }}
                  className={`rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? "border-emerald-700 bg-emerald-50/80 dark:border-emerald-400 dark:bg-emerald-950/40"
                      : "border-slate-200 bg-slate-50/60 hover:border-emerald-500/60 dark:border-slate-700 dark:bg-slate-800/50"
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {sc.title}
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                    {sc.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-700 dark:bg-slate-800/60">
            <label className="flex flex-col gap-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <span>
                Street Snapshots in Batch:{" "}
                <strong className="tabular-nums text-emerald-800 dark:text-emerald-300">
                  {batchSize} locations
                </strong>
              </span>
              <input
                type="range"
                min={5}
                max={30}
                value={batchSize}
                aria-label="Number of street snapshots in sweep batch"
                onChange={(e) => setBatchSize(Number(e.target.value))}
                className="w-52 accent-emerald-700"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                aria-pressed={humidityFilterOn}
                aria-label={`Coastal humidity correction is ${humidityFilterOn ? "on" : "off"}`}
                onClick={() => setHumidityFilterOn((v) => !v)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  humidityFilterOn
                    ? "border-emerald-700 bg-emerald-700 text-white"
                    : "border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                }`}
              >
                Coastal Humidity Filter: {humidityFilterOn ? "ON" : "OFF"}
              </button>

              <button
                type="button"
                aria-label="Run fresh offline street sweep scan"
                onClick={() => setSweepSeed((s) => s + 29)}
                className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                Rescan Street Sweep
              </button>
            </div>
          </div>

          {/* Head-to-Head Practical Verdict Cards */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3" aria-live="polite">
            <div className="rounded-xl border border-emerald-700/30 bg-emerald-50/70 p-4 dark:border-emerald-400/30 dark:bg-emerald-950/30">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">
                Smart Focus Spotter (On-Device)
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {sweepResult.smartDetected ? "Hotspot Flagged" : "Corridor Clear"}
                </span>
                <span className="tabular-nums text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  {Math.round(sweepResult.smartConfidence * 100)}% score
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                Top focus locked onto{" "}
                <strong>
                  #{sweepResult.topIndex + 1} {sweepResult.topZone}
                </strong>{" "}
                ({Math.round((sweepResult.focusShares[sweepResult.topIndex] ?? 0) * 100)}%
                attention share) in{" "}
                <span className="tabular-nums">{sweepResult.runtimeMs} ms</span>.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Basic Average Check (Baseline)
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {sweepResult.averageDetected ? "Hotspot Flagged" : "Missed / Clear"}
                </span>
                <span className="tabular-nums text-sm font-bold text-slate-600 dark:text-slate-300">
                  {Math.round(sweepResult.averageConfidence * 100)}% score
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Equal averaging dilutes one toxic hotspot across all{" "}
                <span className="tabular-nums">{batchSize}</span> snapshotsâ€”slide batch size
                up to 25â€“30 to see averaging go blind while Smart Focus stays sharp.
              </p>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-50/70 p-4 dark:border-amber-400/30 dark:bg-amber-950/25">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                Practical Operator Action
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                {sweepResult.recommendedAction}
              </p>
            </div>
          </div>

          {/* Live Per-Segment Focus Heatmap Strip */}
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Live Focus Share Across Street Snapshots
              </h3>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Higher bar = stronger pollution &amp; idling anomaly signal
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {sweepResult.snapshots.map((snap, idx) => {
                const sharePct = Math.round((sweepResult.focusShares[idx] ?? 0) * 100);
                const isPeak = idx === sweepResult.topIndex && sweepResult.smartDetected;
                const shownPm = humidityFilterOn ? snap.pm25Corrected : snap.pm25Raw;
                return (
                  <div
                    key={snap.id}
                    className={`rounded-lg border px-2.5 py-2 text-xs ${
                      isPeak
                        ? "border-rose-500 bg-rose-50/80 dark:border-rose-400 dark:bg-rose-950/35"
                        : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold text-slate-900 dark:text-white">
                        #{snap.id} {snap.zoneLabel}
                      </span>
                      <span
                        className={`tabular-nums font-bold ${
                          isPeak
                            ? "text-rose-700 dark:text-rose-300"
                            : "text-emerald-800 dark:text-emerald-300"
                        }`}
                      >
                        {sharePct}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className={`h-full rounded-full ${
                          isPeak ? "bg-rose-600" : "bg-emerald-600"
                        }`}
                        style={{ width: `${Math.max(4, Math.min(100, sharePct))}%` }}
                      />
                    </div>
                    <div className="mt-1 flex justify-between text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                      <span>PM2.5: {shownPm} ug/m3</span>
                      <span>Idle: {Math.round(snap.idleRatio * 100)}%</span>
                      <span>RH: {snap.humidityPct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: CLEAN ROUTE & SOLAR-SHIFT PLANNER                            */}
      {/* =================================================================== */}
      {activeTab === "planner" && (
        <div className="mt-4 space-y-4">
          {/* Task & Refinement Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-700 dark:bg-slate-800/60">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-label="Select Clean-Air Fleet Corridor Dispatch task"
                onClick={() => {
                  setTaskId("clean_corridor");
                  setPlanSeed((s) => s + 7);
                }}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  taskId === "clean_corridor"
                    ? "bg-emerald-800 text-white"
                    : "border border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                }`}
              >
                Accra Clean-Air Corridor
              </button>
              <button
                type="button"
                aria-label="Select Midday Solar Load Shifting task"
                onClick={() => {
                  setTaskId("solar_shift");
                  setPlanSeed((s) => s + 7);
                }}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  taskId === "solar_shift"
                    ? "bg-emerald-800 text-white"
                    : "border border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                }`}
              >
                Midday Solar Load Shift
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg border border-slate-300 bg-white p-0.5 dark:border-slate-600 dark:bg-slate-900">
                {(["quick", "balanced", "deep"] as PlannerDepthId[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-label={`Set planning refinement depth to ${d}`}
                    onClick={() => setDepth(d)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize ${
                      depth === d
                        ? "bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-label="Re-run offline adaptive optimization"
                onClick={() => setPlanSeed((s) => s + 31)}
                className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                Optimize Now
              </button>

              <button
                type="button"
                aria-label="Download offline dispatch plan as JSON"
                onClick={handleDownloadPlan}
                className="rounded-lg border border-emerald-700 px-3 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 dark:border-emerald-400 dark:text-emerald-200 dark:hover:bg-emerald-950/40"
              >
                Export Plan (.json)
              </button>
            </div>
          </div>

          {/* Impact KPI Strip */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-live="polite">
            <div className="rounded-xl border border-emerald-700/30 bg-emerald-50/70 p-3.5 dark:border-emerald-400/30 dark:bg-emerald-950/30">
              <div className="text-[11px] font-semibold text-emerald-900 dark:text-emerald-300">
                {planResult.primaryMetricLabel}
              </div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                {planResult.primaryMetricValue}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/60">
              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {planResult.secondaryMetricLabel}
              </div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                {planResult.secondaryMetricValue}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/60">
              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Overall Cost Reduction
              </div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-800 dark:text-emerald-300">
                -{planResult.improvementPct}%
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/60">
              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                On-Device Runtime
              </div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                {planResult.runtimeMs} ms
              </div>
            </div>
          </div>

          {/* Live Convergence Chart + Actionable Decisions */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Live On-Device Refinement Curve
                </h3>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200">
                  {planResult.constraintsSatisfied ? "All Rules Met" : "Refining"}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {planResult.constraintSummary}
              </p>

              <div className="mt-3 overflow-hidden rounded-lg bg-slate-50 p-2 dark:bg-slate-950/60">
                <svg
                  viewBox="0 0 460 112"
                  className="h-32 w-full"
                  role="img"
                  aria-label="Chart comparing adaptive planner cost dropping below baseline cost"
                >
                  <line
                    x1="12"
                    y1={chartPoints.greedyY}
                    x2="448"
                    y2={chartPoints.greedyY}
                    stroke="#94a3b8"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  <polyline
                    fill="none"
                    stroke="#059669"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={chartPoints.smartPath}
                  />
                </svg>
                <div className="mt-1 flex justify-between text-[11px] text-slate-600 dark:text-slate-300">
                  <span>
                    Dashed: {planResult.baselineLabel} ({planResult.greedyCost})
                  </span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                    Green: Smart Plan ({planResult.smartCost})
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Recommended Dispatch Actions
              </h3>
              <div className="mt-2.5 space-y-2">
                {planResult.items.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                      item.selected
                        ? "border-emerald-600/40 bg-emerald-50/70 dark:border-emerald-400/40 dark:bg-emerald-950/30"
                        : "border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-800/40"
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">
                        {item.detail}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        item.selected
                          ? "bg-emerald-700 text-white"
                          : "bg-amber-200 text-amber-950 dark:bg-amber-900/60 dark:text-amber-200"
                      }`}
                    >
                      {item.impactTag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Honest Offline & Calibration Footnote */}
      <p className="mt-4 border-t border-slate-200 pt-3 text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
        Runs 100% locally in your browser or offline Android app with zero cloud traffic.
        Scenarios use calibrated Greater Accra planning models (pre-co-location humidity prior
        kappa = 0.24) for operational preview rather than live street-sensor feeds.
      </p>
    </section>
  );
}