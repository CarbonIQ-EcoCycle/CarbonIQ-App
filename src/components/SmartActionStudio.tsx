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
  const [snapshotsExpanded, setSnapshotsExpanded] = useState(false);

  const [scenarioId, setScenarioId] = useState<SweepScenarioId>("rush_hour");
  const [batchSize, setBatchSize] = useState<number>(16);
  const [humidityFilterOn, setHumidityFilterOn] = useState<boolean>(true);
  const [sweepSeed, setSweepSeed] = useState<number>(1042);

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

  const chartGeom = useMemo(() => {
    const pts = planResult.history;
    if (pts.length === 0) {
      return { smartLine: "", smartArea: "", greedyY: 56 };
    }
    let minC = planResult.greedyCost;
    let maxC = planResult.greedyCost;
    for (const p of pts) {
      if (p.smartCost < minC) minC = p.smartCost;
      if (p.smartCost > maxC) maxC = p.smartCost;
    }
    const span = Math.max(0.5, maxC - minC);
    const padMin = Math.max(0, minC - span * 0.14);
    const padMax = maxC + span * 0.14;
    const fullSpan = Math.max(1e-3, padMax - padMin);

    const w = 460;
    const h = 132;
    const left = 14;
    const right = w - 14;
    const top = 14;
    const bottom = h - 16;

    const toY = (v: number) =>
      Number((bottom - ((v - padMin) / fullSpan) * (bottom - top)).toFixed(1));

    const coords = pts.map((p, idx) => {
      const x =
        pts.length === 1
          ? (left + right) / 2
          : left + (idx / (pts.length - 1)) * (right - left);
      return { x: Number(x.toFixed(1)), y: toY(p.smartCost) };
    });

    const smartLine = coords.map((c) => `${c.x},${c.y}`).join(" ");
    const smartArea = `${left},${bottom} ${smartLine} ${right},${bottom}`;

    return {
      smartLine,
      smartArea,
      greedyY: toY(planResult.greedyCost),
    };
  }, [planResult]);

  return (
    <section
      id="smart-action-studio"
      aria-label="CarbonIQ Offline Action Studio"
      className="ciq-sas-shell"
    >
      <div className="ciq-sas-gold-bar" aria-hidden="true" />

      <header className="ciq-sas-header">
        <div className="ciq-sas-title-group">
          <div className="ciq-sas-kicker">
            <span className="ciq-sas-kicker-dot" aria-hidden="true" />
            <span>100% OFFLINE ON-DEVICE ENGINE · ZERO CLOUD SERVER</span>
          </div>
          <h2 className="ciq-sas-title">CarbonIQ Live Action Studio</h2>
          <p className="ciq-sas-subtitle">
            Run live street-air anomaly checks and clean-corridor or solar-shift planning
            directly inside your browser or offline Android app—with zero internet required.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Choose offline action tool"
          className="ciq-sas-tabs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "hotspot"}
            aria-label="Open Clean-Air Hotspot Spotter"
            onClick={() => setActiveTab("hotspot")}
            className={`ciq-sas-tab ${activeTab === "hotspot" ? "is-active" : ""}`}
          >
            <svg viewBox="0 0 20 20" className="ciq-sas-icon" aria-hidden="true">
              <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="10" cy="10" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M10 10L15 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span>Hotspot Spotter</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "planner"}
            aria-label="Open Clean Route and Solar Planner"
            onClick={() => setActiveTab("planner")}
            className={`ciq-sas-tab ${activeTab === "planner" ? "is-active" : ""}`}
          >
            <svg viewBox="0 0 20 20" className="ciq-sas-icon" aria-hidden="true">
              <path
                d="M4 15.5C4 13 6 11.5 10 11.5C14 11.5 16 10 16 7.5V4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="4" cy="15.5" r="2" fill="currentColor" />
              <circle cx="16" cy="4.5" r="2" fill="currentColor" />
            </svg>
            <span>Route &amp; Solar Planner</span>
          </button>
        </div>
      </header>

      {activeTab === "hotspot" && (
        <div className="ciq-sas-body">
          <div className="ciq-sas-scenarios" role="group" aria-label="Street sweep scenarios">
            {SWEEP_SCENARIOS.map((sc) => {
              const isSelected = sc.id === scenarioId;
              return (
                <button
                  key={sc.id}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`Load scenario: ${sc.title}`}
                  onClick={() => {
                    setScenarioId(sc.id);
                    setSweepSeed((s) => s + 13);
                  }}
                  className={`ciq-sas-scenario-card ${isSelected ? "is-selected" : ""}`}
                >
                  <div className="ciq-sas-scenario-title">{sc.title}</div>
                  <div className="ciq-sas-scenario-sub">{sc.subtitle}</div>
                </button>
              );
            })}
          </div>

          <div className="ciq-sas-toolbar">
            <label className="ciq-sas-slider-wrap">
              <span className="ciq-sas-slider-label">
                Street Snapshots in Batch:{" "}
                <strong className="ciq-sas-num">{batchSize} locations</strong>
              </span>
              <input id="ciq-smartactionstudio-number-of-street-snapshots-i" name="ciq-smartactionstudio-number-of-street-snapshots-i"
                type="range"
                min={5}
                max={30}
                value={batchSize}
                aria-label="Number of street snapshots in sweep batch"
                onChange={(e) => setBatchSize(Number(e.target.value))}
                className="ciq-sas-range"
              />
            </label>

            <div className="ciq-sas-actions">
              <button
                type="button"
                aria-pressed={humidityFilterOn}
                aria-label={`Coastal humidity filter is ${humidityFilterOn ? "on" : "off"}`}
                onClick={() => setHumidityFilterOn((v) => !v)}
                className={`ciq-sas-btn ${humidityFilterOn ? "ciq-sas-btn-primary" : "ciq-sas-btn-ghost"}`}
              >
                <svg viewBox="0 0 20 20" className="ciq-sas-icon" aria-hidden="true">
                  <path
                    d="M10 3C10 3 5 8.6 5 12.2A5 5 0 0 0 15 12.2C15 8.6 10 3 10 3Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Humidity Filter: {humidityFilterOn ? "ON" : "OFF"}</span>
              </button>

              <button
                type="button"
                aria-label="Run fresh offline street sweep scan"
                onClick={() => setSweepSeed((s) => s + 29)}
                className="ciq-sas-btn ciq-sas-btn-gold"
              >
                <svg viewBox="0 0 20 20" className="ciq-sas-icon" aria-hidden="true">
                  <path
                    d="M15.8 10A5.8 5.8 0 1 1 14.1 5.9M14.5 3.5V6.5H11.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Rescan Sweep</span>
              </button>
            </div>
          </div>

          <div className="ciq-sas-verdict-grid" aria-live="polite">
            <article className="ciq-sas-verdict-card is-primary">
              <div className="ciq-sas-card-eyebrow">Smart Focus Spotter (On-Device)</div>
              <div className="ciq-sas-verdict-row">
                <span className="ciq-sas-verdict-main">
                  {sweepResult.smartDetected ? "Hotspot Flagged" : "Corridor Clear"}
                </span>
                <span className="ciq-sas-badge ciq-sas-badge-ink ciq-sas-num">
                  {Math.round(sweepResult.smartConfidence * 100)}% score
                </span>
              </div>
              <p className="ciq-sas-card-copy">
                Locked onto{" "}
                <strong>
                  #{sweepResult.topIndex + 1} {sweepResult.topZone}
                </strong>{" "}
                (<span className="ciq-sas-num">{Math.round((sweepResult.focusShares[sweepResult.topIndex] ?? 0) * 100)}%</span>{" "}
                focus share) in <span className="ciq-sas-num">{sweepResult.runtimeMs} ms</span>.
              </p>
            </article>

            <article className="ciq-sas-verdict-card">
              <div className="ciq-sas-card-eyebrow">Basic Average Check (Baseline)</div>
              <div className="ciq-sas-verdict-row">
                <span className="ciq-sas-verdict-main">
                  {sweepResult.averageDetected ? "Hotspot Flagged" : "Missed / Clear"}
                </span>
                <span className="ciq-sas-badge ciq-sas-badge-muted ciq-sas-num">
                  {Math.round(sweepResult.averageConfidence * 100)}% score
                </span>
              </div>
              <p className="ciq-sas-card-copy">
                Simple averaging dilutes one toxic spike across all{" "}
                <span className="ciq-sas-num">{batchSize}</span> snapshots. Slide batch size to
                25&ndash;30 to watch basic averaging lose the signal while Smart Focus stays locked.
              </p>
            </article>

            <article className="ciq-sas-verdict-card is-callout">
              <div className="ciq-sas-card-eyebrow">Recommended Field Action</div>
              <p className="ciq-sas-callout-text">{sweepResult.recommendedAction}</p>
            </article>
          </div>

          {(() => {
            const peakIdx = Math.max(
              0,
              Math.min(sweepResult.topIndex, sweepResult.snapshots.length - 1)
            );
            const peakSnap = sweepResult.snapshots[peakIdx];
            const peakShare = Math.round((sweepResult.focusShares[peakIdx] ?? 0) * 100);
            const peakPm = peakSnap
              ? humidityFilterOn
                ? peakSnap.pm25Corrected
                : peakSnap.pm25Raw
              : 0;

            return (
              <div className="ciq-sas-panel">
                <div className="ciq-sas-panel-head">
                  <div>
                    <h3 className="ciq-sas-panel-title">
                      Live Focus Share Across Street Snapshots
                    </h3>
                    <span className="ciq-sas-panel-note">
                      {snapshotsExpanded
                        ? "Higher bar = stronger exhaust & idling spike"
                        : peakSnap && sweepResult.smartDetected
                          ? `Peak: #${peakSnap.id} ${peakSnap.zoneLabel} · PM2.5 ${peakPm} ug/m3 · ${peakShare}% focus`
                          : `${sweepResult.snapshots.length} street snapshots collapsed — tap Expand to inspect`}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-expanded={snapshotsExpanded}
                    aria-controls="ciq-sas-snap-grid"
                    onClick={() => setSnapshotsExpanded((prev) => !prev)}
                    className="ciq-sas-btn ciq-sas-btn-ghost"
                  >
                    <span>
                      {snapshotsExpanded
                        ? "Collapse"
                        : `Expand (${sweepResult.snapshots.length})`}
                    </span>
                    <svg
                      viewBox="0 0 20 20"
                      className={`ciq-sas-icon transition-transform duration-150 ${
                        snapshotsExpanded ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    >
                      <path
                        d="M5 7.5L10 12.5L15 7.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>

                {snapshotsExpanded && (
                  <div id="ciq-sas-snap-grid" className="ciq-sas-snap-grid">
                    {sweepResult.snapshots.map((snap, idx) => {
                      const sharePct = Math.round((sweepResult.focusShares[idx] ?? 0) * 100);
                      const isPeak = idx === sweepResult.topIndex && sweepResult.smartDetected;
                      const shownPm = humidityFilterOn ? snap.pm25Corrected : snap.pm25Raw;
                      const barWidth = Math.max(4, Math.min(100, sharePct));

                      return (
                        <div
                          key={snap.id}
                          className={`ciq-sas-snap-card ${isPeak ? "is-peak" : ""}`}
                        >
                          <div className="ciq-sas-snap-top">
                            <span className="ciq-sas-snap-zone">
                              #{snap.id} {snap.zoneLabel}
                            </span>
                            <span
                              className={`ciq-sas-snap-share ciq-sas-num ${isPeak ? "is-peak" : ""}`}
                            >
                              {sharePct}%
                            </span>
                          </div>

                          <svg
                            viewBox="0 0 100 6"
                            preserveAspectRatio="none"
                            className="ciq-sas-meter"
                            aria-hidden="true"
                          >
                            <rect
                              x="0"
                              y="0"
                              width="100"
                              height="6"
                              rx="3"
                              className="ciq-sas-meter-bg"
                            />
                            <rect
                              x="0"
                              y="0"
                              width={barWidth}
                              height="6"
                              rx="3"
                              className={
                                isPeak ? "ciq-sas-meter-fill-peak" : "ciq-sas-meter-fill"
                              }
                            />
                          </svg>

                          <div className="ciq-sas-snap-meta ciq-sas-num">
                            <span>PM<sub>2.5</sub> {shownPm} ug/m3</span>
                            <span>Idle {Math.round(snap.idleRatio * 100)}%</span>
                            <span>RH {snap.humidityPct}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {activeTab === "planner" && (
        <div className="ciq-sas-body">
          <div className="ciq-sas-toolbar">
            <div className="ciq-sas-actions" role="group" aria-label="Choose planning task">
              <button
                type="button"
                aria-pressed={taskId === "clean_corridor"}
                aria-label="Select Accra Clean-Air Corridor planning task"
                onClick={() => {
                  setTaskId("clean_corridor");
                  setPlanSeed((s) => s + 7);
                }}
                className={`ciq-sas-btn ${taskId === "clean_corridor" ? "ciq-sas-btn-primary" : "ciq-sas-btn-ghost"}`}
              >
                <svg viewBox="0 0 20 20" className="ciq-sas-icon" aria-hidden="true">
                  <path
                    d="M3 14L8 9L11.5 12.5L17 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Accra Clean-Air Corridor</span>
              </button>

              <button
                type="button"
                aria-pressed={taskId === "solar_shift"}
                aria-label="Select Midday Solar Load Shifting planning task"
                onClick={() => {
                  setTaskId("solar_shift");
                  setPlanSeed((s) => s + 7);
                }}
                className={`ciq-sas-btn ${taskId === "solar_shift" ? "ciq-sas-btn-primary" : "ciq-sas-btn-ghost"}`}
              >
                <svg viewBox="0 0 20 20" className="ciq-sas-icon" aria-hidden="true">
                  <circle cx="10" cy="10" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <path
                    d="M10 2.5V4.5M10 15.5V17.5M2.5 10H4.5M15.5 10H17.5M4.7 4.7L6.1 6.1M13.9 13.9L15.3 15.3M15.3 4.7L13.9 6.1M6.1 13.9L4.7 15.3"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <span>Midday Solar Load Shift</span>
              </button>
            </div>

            <div className="ciq-sas-actions">
              <div className="ciq-sas-depth-group" role="group" aria-label="Refinement depth">
                {(["quick", "balanced", "deep"] as PlannerDepthId[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={depth === d}
                    aria-label={`Set planning depth to ${d}`}
                    onClick={() => setDepth(d)}
                    className={`ciq-sas-depth-btn ${depth === d ? "is-active" : ""}`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-label="Re-run offline adaptive planner"
                onClick={() => setPlanSeed((s) => s + 31)}
                className="ciq-sas-btn ciq-sas-btn-gold"
              >
                <span>Optimize Now</span>
              </button>

              <button
                type="button"
                aria-label="Export offline dispatch plan as JSON"
                onClick={handleDownloadPlan}
                className="ciq-sas-btn ciq-sas-btn-ghost"
              >
                <svg viewBox="0 0 20 20" className="ciq-sas-icon" aria-hidden="true">
                  <path
                    d="M10 3.5V12.5M10 12.5L6.5 9M10 12.5L13.5 9M4 15.5H16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Export .json</span>
              </button>
            </div>
          </div>

          <div className="ciq-sas-kpi-grid" aria-live="polite">
            <div className="ciq-sas-kpi is-accent">
              <div className="ciq-sas-kpi-label">{planResult.primaryMetricLabel}</div>
              <div className="ciq-sas-kpi-val ciq-sas-num">{planResult.primaryMetricValue}</div>
            </div>
            <div className="ciq-sas-kpi">
              <div className="ciq-sas-kpi-label">{planResult.secondaryMetricLabel}</div>
              <div className="ciq-sas-kpi-val ciq-sas-num">{planResult.secondaryMetricValue}</div>
            </div>
            <div className="ciq-sas-kpi">
              <div className="ciq-sas-kpi-label">Overall Cost Reduction</div>
              <div className="ciq-sas-kpi-val ciq-sas-num is-gold">
                -{planResult.improvementPct}%
              </div>
            </div>
            <div className="ciq-sas-kpi">
              <div className="ciq-sas-kpi-label">On-Device Runtime</div>
              <div className="ciq-sas-kpi-val ciq-sas-num">{planResult.runtimeMs} ms</div>
            </div>
          </div>

          <div className="ciq-sas-split">
            <div className="ciq-sas-panel">
              <div className="ciq-sas-panel-head">
                <h3 className="ciq-sas-panel-title">Live On-Device Refinement Curve</h3>
                <span className="ciq-sas-badge ciq-sas-badge-ink">
                  {planResult.constraintsSatisfied ? "All Rules Met" : "Refining"}
                </span>
              </div>
              <p className="ciq-sas-panel-sub">{planResult.constraintSummary}</p>

              <div className="ciq-sas-chart-box">
                <svg
                  viewBox="0 0 460 132"
                  className="ciq-sas-chart-svg"
                  role="img"
                  aria-label="Chart showing smart plan cost dropping below baseline cost"
                >
                  <line x1="14" y1="24" x2="446" y2="24" className="ciq-sas-chart-grid" />
                  <line x1="14" y1="70" x2="446" y2="70" className="ciq-sas-chart-grid" />
                  <line x1="14" y1="116" x2="446" y2="116" className="ciq-sas-chart-grid" />

                  <line
                    x1="14"
                    y1={chartGeom.greedyY}
                    x2="446"
                    y2={chartGeom.greedyY}
                    className="ciq-sas-chart-base"
                  />

                  <polygon points={chartGeom.smartArea} className="ciq-sas-chart-area" />
                  <polyline points={chartGeom.smartLine} className="ciq-sas-chart-line" />
                </svg>

                <div className="ciq-sas-chart-legend ciq-sas-num">
                  <span className="ciq-sas-legend-item">
                    <span className="ciq-sas-swatch-base" aria-hidden="true" />
                    {planResult.baselineLabel}: {planResult.greedyCost}
                  </span>
                  <span className="ciq-sas-legend-item is-strong">
                    <span className="ciq-sas-swatch-smart" aria-hidden="true" />
                    Smart Plan: {planResult.smartCost}
                  </span>
                </div>
              </div>
            </div>

            <div className="ciq-sas-panel">
              <div className="ciq-sas-panel-head">
                <h3 className="ciq-sas-panel-title">Recommended Dispatch Actions</h3>
                <span className="ciq-sas-panel-note">{planResult.taskTitle}</span>
              </div>

              <div className="ciq-sas-decision-list">
                {planResult.items.map((item) => (
                  <div
                    key={item.id}
                    className={`ciq-sas-decision-row ${item.selected ? "is-selected" : ""}`}
                  >
                    <div className="ciq-sas-decision-main">
                      <div className="ciq-sas-decision-title">{item.label}</div>
                      <div className="ciq-sas-decision-detail">{item.detail}</div>
                    </div>
                    <span
                      className={`ciq-sas-tag ${
                        item.selected ? "ciq-sas-tag-ink" : "ciq-sas-tag-gold"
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

      <footer className="ciq-sas-footnote">
        Runs 100% locally in your browser or offline Android app with zero cloud traffic.
        Scenarios use calibrated Greater Accra planning models (pre-co-location humidity prior
        kappa = 0.24) for operational preview rather than live street-sensor feeds.
      </footer>
    </section>
  );
}