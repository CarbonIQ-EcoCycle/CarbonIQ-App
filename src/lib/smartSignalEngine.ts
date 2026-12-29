export interface StreetSnapshot {
  id: number;
  zoneLabel: string;
  pm25Raw: number;
  pm25Corrected: number;
  blackCarbon: number;
  noxIndex: number;
  coPpm: number;
  idleRatio: number;
  speedKmh: number;
  humidityPct: number;
  tempC: number;
  isTrueHotspot: boolean;
}

export interface SweepAnalysis {
  snapshots: StreetSnapshot[];
  focusShares: number[];
  smartConfidence: number;
  smartDetected: boolean;
  averageConfidence: number;
  averageDetected: boolean;
  topIndex: number;
  topZone: string;
  runtimeMs: number;
  humidityFilterOn: boolean;
  scenarioTitle: string;
  recommendedAction: string;
}

export type SweepScenarioId =
  | "rush_hour"
  | "coastal_rain"
  | "harmattan_truck"
  | "clean_bypass";

export interface SweepScenarioMeta {
  id: SweepScenarioId;
  title: string;
  subtitle: string;
  hasHotspot: boolean;
  baseHumidity: number;
  basePm25: number;
}

export const SWEEP_SCENARIOS: SweepScenarioMeta[] = [
  {
    id: "rush_hour",
    title: "Accra Rush Hour (Hidden Exhaust Plume)",
    subtitle: "One jammed junction emits heavy soot while surrounding roads stay moderate.",
    hasHotspot: true,
    baseHumidity: 74,
    basePm25: 26,
  },
  {
    id: "coastal_rain",
    title: "Coastal Rainy Morning (88% Humidity)",
    subtitle: "High coastal moisture inflates raw optical dust readings across the corridor.",
    hasHotspot: true,
    baseHumidity: 88,
    basePm25: 22,
  },
  {
    id: "harmattan_truck",
    title: "Harmattan Dust Haze (Single Idling Truck)",
    subtitle: "Elevated background dust masks a stationary heavy diesel emitter.",
    hasHotspot: true,
    baseHumidity: 44,
    basePm25: 58,
  },
  {
    id: "clean_bypass",
    title: "Clean Residential Bypass (All Clear)",
    subtitle: "Smooth traffic flow with no localized hotspot anywhere along the route.",
    hasHotspot: false,
    baseHumidity: 72,
    basePm25: 19,
  },
];

const ACCRA_ZONES: string[] = [
  "Madina Zongo Jct",
  "Atomic Roundabout",
  "Haatso Link",
  "Legon North Gate",
  "Okponglo Crossing",
  "Shiashie Corridor",
  "East Legon Tunnel",
  "Tetteh Quarshie Loop",
  "Airport Bypass",
  "Dzorwulu Slip Rd",
  "Achimota Overpass",
  "Lapaz Feeder",
  "Abossey Okai Link",
  "Kaneshie Market Rd",
  "Circle Interchange",
  "Ridge Hospital Ave",
  "Osu Oxford Spur",
  "La Beach Stretch",
  "Spintex Flower Pot",
  "Tema Motorway West",
  "Ashaiman Toll",
  "Nungua Barrier",
  "Sakumono Estate",
  "Adenta Barrier",
  "Oyibi Feeder",
  "Dansoman High St",
  "Odorkor Official",
  "Mallam Junction",
  "Weija Barrier",
  "Kwashieman North",
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randNormal(rng: () => number): number {
  const u1 = Math.max(1e-9, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/**
 * Hygroscopic PM2.5 drift adjustment (pre-co-location literature prior kappa = 0.24,
 * capped at 95% RH to avoid fog singularity).
 */
export function applyHumidityCorrection(pmRaw: number, humidityPct: number): number {
  if (humidityPct < 60) {
    return pmRaw;
  }
  const kappa = 0.24;
  const aw = Math.min(0.95, Math.max(0.6, humidityPct / 100));
  const growthFactor = 1 + kappa * (aw / (1 - aw));
  return pmRaw / growthFactor;
}

// ============================================================================
// Frozen nonlinear 3-level unitary feature lift + high-dimensional projection
// (No hidden-layer backprop -> zero vanishing gradients, millisecond runtime)
// ============================================================================
const FEAT_DIM = 8;
const LIFT_DIM = 48;

interface FrozenLiftBank {
  projW: Float64Array; // LIFT_DIM x FEAT_DIM
  projB: Float64Array; // LIFT_DIM
  phaseA: Float64Array; // 9 phases for 3x3 coupled pair
  phaseB: Float64Array; // 9 entangling phases
  attnW: Float64Array; // LIFT_DIM (trained once on clean/hotspot calibration)
  headW: Float64Array; // LIFT_DIM
  headB: number;
  mean: Float64Array; // FEAT_DIM (train-only standardization)
  std: Float64Array; // FEAT_DIM
  avgW: Float64Array; // FEAT_DIM baseline linear weights
  avgB: number;
}

let cachedBank: FrozenLiftBank | null = null;

function extractRawFeatures(s: StreetSnapshot, useHumidityFilter: boolean): Float64Array {
  const pm = useHumidityFilter ? s.pm25Corrected : s.pm25Raw;
  return Float64Array.from([
    pm / 100,
    s.blackCarbon / 25,
    s.noxIndex / 120,
    s.coPpm / 20,
    s.idleRatio,
    1 - Math.min(1, s.speedKmh / 60),
    s.humidityPct / 100,
    (s.tempC - 24) / 15,
  ]);
}

function liftSingleInstance(
  normX: Float64Array,
  projW: Float64Array,
  projB: Float64Array,
  phaseA: Float64Array,
  phaseB: Float64Array
): Float64Array {
  // 1) Coupled 3-level complex state evolution (dimension 9) -> 9 probability & coherence observables
  const re = new Float64Array(9);
  const im = new Float64Array(9);
  for (let k = 0; k < 9; k++) {
    const a = normX[k % FEAT_DIM] * 1.15 + phaseA[k];
    const b = normX[(k + 3) % FEAT_DIM] * 0.85 + phaseB[k];
    re[k] = Math.cos(a) * Math.cos(b) - Math.sin(a) * Math.sin(b) * 0.5;
    im[k] = Math.sin(a) * Math.cos(b) + Math.cos(a) * Math.sin(b) * 0.5;
  }
  let normSq = 1e-12;
  for (let k = 0; k < 9; k++) {
    normSq += re[k] * re[k] + im[k] * im[k];
  }
  const invNorm = 1 / Math.sqrt(normSq);
  for (let k = 0; k < 9; k++) {
    re[k] *= invNorm;
    im[k] *= invNorm;
  }

  // 2) Combine nonlinear state observables with frozen high-dimensional tanh feature lift
  const out = new Float64Array(LIFT_DIM);
  for (let m = 0; m < LIFT_DIM; m++) {
    let acc = projB[m];
    const rowOffset = m * FEAT_DIM;
    for (let j = 0; j < FEAT_DIM; j++) {
      acc += projW[rowOffset + j] * normX[j];
    }
    const qIdx = m % 9;
    const qNext = (m + 1) % 9;
    const probObs = re[qIdx] * re[qIdx] + im[qIdx] * im[qIdx];
    const cohObs = re[qIdx] * re[qNext] + im[qIdx] * im[qNext];
    out[m] = Math.tanh(acc + 1.8 * (probObs - 0.111) + 1.2 * cohObs);
  }
  return out;
}

function makeCalibrationSnapshot(rng: () => number, hotspot: boolean): StreetSnapshot {
  const humidity = 50 + rng() * 40;
  const temp = 27 + rng() * 8;
  const basePm = 20 + rng() * 28;
  const aw = Math.min(0.95, Math.max(0.6, humidity / 100));
  const hygro = humidity >= 60 ? 1 + 0.24 * (aw / (1 - aw)) : 1;

  const truePm = hotspot
    ? basePm + 55 + rng() * 65
    : Math.max(6, basePm + randNormal(rng) * 6);
  const pmRaw = truePm * hygro;
  const pmCorr = applyHumidityCorrection(pmRaw, humidity);

  const blackCarbon = hotspot ? 11 + rng() * 11 : 1.5 + rng() * 3.2;
  const noxIndex = hotspot ? 72 + rng() * 45 : 18 + rng() * 24;
  const coPpm = hotspot ? 11 + rng() * 9 : 1.2 + rng() * 3.4;
  const idleRatio = hotspot ? 0.68 + rng() * 0.28 : 0.08 + rng() * 0.25;
  const speedKmh = hotspot ? 4 + rng() * 10 : 24 + rng() * 26;

  return {
    id: 0,
    zoneLabel: "Cal",
    pm25Raw: pmRaw,
    pm25Corrected: pmCorr,
    blackCarbon,
    noxIndex,
    coPpm,
    idleRatio,
    speedKmh,
    humidityPct: humidity,
    tempC: temp,
    isTrueHotspot: hotspot,
  };
}

function buildFrozenBank(): FrozenLiftBank {
  if (cachedBank) return cachedBank;

  const rng = mulberry32(20261229);
  const projW = new Float64Array(LIFT_DIM * FEAT_DIM);
  const projB = new Float64Array(LIFT_DIM);
  for (let i = 0; i < projW.length; i++) {
    projW[i] = randNormal(rng) * 0.75;
  }
  for (let i = 0; i < LIFT_DIM; i++) {
    projB[i] = randNormal(rng) * 0.35;
  }
  const phaseA = new Float64Array(9);
  const phaseB = new Float64Array(9);
  for (let k = 0; k < 9; k++) {
    phaseA[k] = (rng() - 0.5) * Math.PI;
    phaseB[k] = (rng() - 0.5) * Math.PI;
  }

  // Generate balanced calibration instances (train-only normalization)
  const nCal = 240;
  const rawList: Float64Array[] = [];
  const labels: number[] = [];
  for (let i = 0; i < nCal; i++) {
    const isHot = i % 2 === 1;
    const snap = makeCalibrationSnapshot(rng, isHot);
    rawList.push(extractRawFeatures(snap, true));
    labels.push(isHot ? 1 : 0);
  }

  const mean = new Float64Array(FEAT_DIM);
  const std = new Float64Array(FEAT_DIM);
  for (let j = 0; j < FEAT_DIM; j++) {
    let s = 0;
    for (let i = 0; i < nCal; i++) s += rawList[i][j];
    mean[j] = s / nCal;
    let v = 0;
    for (let i = 0; i < nCal; i++) {
      const d = rawList[i][j] - mean[j];
      v += d * d;
    }
    std[j] = Math.sqrt(v / nCal) + 1e-6;
  }

  const liftedList: Float64Array[] = [];
  const normList: Float64Array[] = [];
  for (let i = 0; i < nCal; i++) {
    const nx = new Float64Array(FEAT_DIM);
    for (let j = 0; j < FEAT_DIM; j++) {
      nx[j] = (rawList[i][j] - mean[j]) / std[j];
    }
    normList.push(nx);
    liftedList.push(liftSingleInstance(nx, projW, projB, phaseA, phaseB));
  }

  // Train ONLY the lightweight attention scorer (attnW) and readout head (headW, headB)
  const attnW = new Float64Array(LIFT_DIM);
  const headW = new Float64Array(LIFT_DIM);
  let headB = 0;

  // Fast regularized logistic fit on lifted features
  const lr = 0.08;
  const reg = 0.015;
  for (let epoch = 0; epoch < 45; epoch++) {
    const gW = new Float64Array(LIFT_DIM);
    let gB = 0;
    for (let i = 0; i < nCal; i++) {
      const phi = liftedList[i];
      let z = headB;
      for (let m = 0; m < LIFT_DIM; m++) z += headW[m] * phi[m];
      const p = 1 / (1 + Math.exp(-Math.max(-15, Math.min(15, z))));
      const err = p - labels[i];
      gB += err;
      for (let m = 0; m < LIFT_DIM; m++) gW[m] += err * phi[m];
    }
    headB -= (lr * gB) / nCal;
    for (let m = 0; m < LIFT_DIM; m++) {
      headW[m] -= lr * (gW[m] / nCal + reg * headW[m]);
    }
  }

  // Sharpened attention weights aligned to lifted discriminative direction
  for (let m = 0; m < LIFT_DIM; m++) {
    attnW[m] = headW[m] * 2.1;
  }

  // Fit simple-averaging baseline on raw normalized features
  const avgW = new Float64Array(FEAT_DIM);
  let avgB = 0;
  for (let epoch = 0; epoch < 45; epoch++) {
    const gW = new Float64Array(FEAT_DIM);
    let gB = 0;
    for (let i = 0; i < nCal; i++) {
      const nx = normList[i];
      let z = avgB;
      for (let j = 0; j < FEAT_DIM; j++) z += avgW[j] * nx[j];
      const p = 1 / (1 + Math.exp(-Math.max(-15, Math.min(15, z))));
      const err = p - labels[i];
      gB += err;
      for (let j = 0; j < FEAT_DIM; j++) gW[j] += err * nx[j];
    }
    avgB -= (0.12 * gB) / nCal;
    for (let j = 0; j < FEAT_DIM; j++) {
      avgW[j] -= 0.12 * (gW[j] / nCal + 0.02 * avgW[j]);
    }
  }

  cachedBank = {
    projW,
    projB,
    phaseA,
    phaseB,
    attnW,
    headW,
    headB,
    mean,
    std,
    avgW,
    avgB,
  };
  return cachedBank;
}

export function runStreetSweep(
  scenarioId: SweepScenarioId,
  batchSize: number,
  humidityFilterOn: boolean,
  seed: number
): SweepAnalysis {
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const bank = buildFrozenBank();
  const meta =
    SWEEP_SCENARIOS.find((s) => s.id === scenarioId) ?? SWEEP_SCENARIOS[0];
  const n = Math.max(5, Math.min(30, Math.round(batchSize)));
  const rng = mulberry32(seed);

  const hotspotIdx = meta.hasHotspot ? Math.floor(rng() * n) : -1;
  const snapshots: StreetSnapshot[] = [];

  for (let i = 0; i < n; i++) {
    const isHot = i === hotspotIdx;
    const rh = Math.min(
      95,
      Math.max(30, meta.baseHumidity + randNormal(rng) * 3.5)
    );
    const aw = Math.min(0.95, Math.max(0.6, rh / 100));
    const hygro = rh >= 60 ? 1 + 0.24 * (aw / (1 - aw)) : 1;

    let truePm = Math.max(8, meta.basePm25 + randNormal(rng) * 4.5);
    let bc = 2.0 + rng() * 2.4;
    let nox = 22 + rng() * 18;
    let co = 1.6 + rng() * 2.5;
    let idle = 0.12 + rng() * 0.2;
    let speed = 28 + rng() * 20;

    if (scenarioId === "harmattan_truck") {
      bc += 1.4;
    }

    if (isHot) {
      truePm += 68 + rng() * 36;
      bc = 14.5 + rng() * 7.5;
      nox = 82 + rng() * 32;
      co = 12.5 + rng() * 6.5;
      idle = 0.74 + rng() * 0.22;
      speed = 5 + rng() * 7;
    }

    const pmRaw = truePm * hygro;
    const pmCorr = applyHumidityCorrection(pmRaw, rh);

    snapshots.push({
      id: i + 1,
      zoneLabel: ACCRA_ZONES[i % ACCRA_ZONES.length],
      pm25Raw: Number(pmRaw.toFixed(1)),
      pm25Corrected: Number(pmCorr.toFixed(1)),
      blackCarbon: Number(bc.toFixed(1)),
      noxIndex: Number(nox.toFixed(0)),
      coPpm: Number(co.toFixed(1)),
      idleRatio: Number(idle.toFixed(2)),
      speedKmh: Number(speed.toFixed(1)),
      humidityPct: Number(rh.toFixed(0)),
      tempC: Number((28 + rng() * 5).toFixed(1)),
      isTrueHotspot: isHot,
    });
  }

  // Lift each snapshot & compute softmax attention scores
  const liftedBatch: Float64Array[] = [];
  const normBatch: Float64Array[] = [];
  const attnLogits = new Float64Array(n);
  let maxLogit = -Infinity;

  for (let i = 0; i < n; i++) {
    const raw = extractRawFeatures(snapshots[i], humidityFilterOn);
    const nx = new Float64Array(FEAT_DIM);
    for (let j = 0; j < FEAT_DIM; j++) {
      nx[j] = (raw[j] - bank.mean[j]) / bank.std[j];
    }
    normBatch.push(nx);
    const phi = liftSingleInstance(
      nx,
      bank.projW,
      bank.projB,
      bank.phaseA,
      bank.phaseB
    );
    liftedBatch.push(phi);

    let score = 0;
    for (let m = 0; m < LIFT_DIM; m++) {
      score += bank.attnW[m] * phi[m];
    }
    attnLogits[i] = score;
    if (score > maxLogit) maxLogit = score;
  }

  // Softmax attention shares
  const focusShares: number[] = new Array(n).fill(0);
  let expSum = 0;
  for (let i = 0; i < n; i++) {
    const e = Math.exp(Math.max(-20, Math.min(20, attnLogits[i] - maxLogit)));
    focusShares[i] = e;
    expSum += e;
  }
  let topIndex = 0;
  for (let i = 0; i < n; i++) {
    focusShares[i] /= expSum;
    if (focusShares[i] > focusShares[topIndex]) {
      topIndex = i;
    }
  }

  // Pool INSIDE the lifted feature space (high-dimensional pooling)
  const pooledLifted = new Float64Array(LIFT_DIM);
  for (let i = 0; i < n; i++) {
    const w = focusShares[i];
    const phi = liftedBatch[i];
    for (let m = 0; m < LIFT_DIM; m++) {
      pooledLifted[m] += w * phi[m];
    }
  }
  let smartLogit = bank.headB;
  for (let m = 0; m < LIFT_DIM; m++) {
    smartLogit += bank.headW[m] * pooledLifted[m];
  }
  const smartConfidence = 1 / (1 + Math.exp(-Math.max(-15, Math.min(15, smartLogit))));
  const smartDetected = smartConfidence >= 0.5;

  // Baseline: simple average over all snapshots (dilutes single hotspot as n grows)
  const avgVec = new Float64Array(FEAT_DIM);
  for (let i = 0; i < n; i++) {
    const nx = normBatch[i];
    for (let j = 0; j < FEAT_DIM; j++) {
      avgVec[j] += nx[j] / n;
    }
  }
  let avgLogit = bank.avgB;
  for (let j = 0; j < FEAT_DIM; j++) {
    avgLogit += bank.avgW[j] * avgVec[j];
  }
  const averageConfidence = 1 / (1 + Math.exp(-Math.max(-15, Math.min(15, avgLogit))));
  const averageDetected = averageConfidence >= 0.5;

  const topSnap = snapshots[topIndex];
  const recommendedAction = smartDetected
    ? `Alert locked on #${topSnap.id} (${topSnap.zoneLabel}): ${
        humidityFilterOn ? topSnap.pm25Corrected : topSnap.pm25Raw
      } ug/m3 PM2.5 and ${Math.round(topSnap.idleRatio * 100)}% idling. Reroute clean-air shuttles around this segment and flag for local air-quality verification.`
    : `Corridor looks clear across all ${n} snapshots. Keep standard eco-route dispatch active and continue routine offline logging.`;

  const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();

  return {
    snapshots,
    focusShares,
    smartConfidence,
    smartDetected,
    averageConfidence,
    averageDetected,
    topIndex,
    topZone: topSnap.zoneLabel,
    runtimeMs: Math.max(0.2, Number((t1 - t0).toFixed(1))),
    humidityFilterOn,
    scenarioTitle: meta.title,
    recommendedAction,
  };
}