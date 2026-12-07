export interface MannKendallSenResult {
  n: number;
  s: number;
  varS: number;
  z: number;
  tau: number;
  pValue: number;
  senSlope: number;
  significant: boolean;
  direction: 'ASCENDENTE' | 'DESCENDENTE' | 'ESTACIONARIA_OU_RUIDO';
}

/**
 * Standard normal cumulative distribution function Φ(x)
 * via Abramowitz & Stegun 7.1.26 approximation (error < 1.5e-7).
 */
function normalCdf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * absX);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t) *
      Math.exp(-absX * absX);
  return 0.5 * (1 + sign * y);
}

/**
 * Computes exact Mann-Kendall trend test (S, Var(S) with tie correction, Z, Kendall's tau, two-sided p-value)
 * and Theil-Sen median slope estimator on an ordered numeric time series.
 */
export function computeMannKendallSen(values: number[]): MannKendallSenResult {
  const clean = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  const n = clean.length;

  if (n < 4) {
    return {
      n,
      s: 0,
      varS: 0,
      z: 0,
      tau: 0,
      pValue: 1,
      senSlope: 0,
      significant: false,
      direction: 'ESTACIONARIA_OU_RUIDO',
    };
  }

  let s = 0;
  const slopes: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    for (let j = i + 1; j < n; j++) {
      const diff = clean[j] - clean[i];
      if (diff > 0) s += 1;
      else if (diff < 0) s -= 1;
      slopes.push(diff / (j - i));
    }
  }

  // Tie correction for Var(S)
  const counts = new Map<number, number>();
  for (const v of clean) {
    counts.set(v, (counts.get(v) || 0) + 1);
  }
  let tieCorrection = 0;
  for (const t of counts.values()) {
    if (t > 1) {
      tieCorrection += t * (t - 1) * (2 * t + 5);
    }
  }

  const varS = (n * (n - 1) * (2 * n + 5) - tieCorrection) / 18;
  const z =
    varS > 0 ? (s > 0 ? (s - 1) / Math.sqrt(varS) : s < 0 ? (s + 1) / Math.sqrt(varS) : 0) : 0;

  const pValue = Math.min(1, Math.max(0, 2 * (1 - normalCdf(Math.abs(z)))));
  const tau = s / ((n * (n - 1)) / 2);

  slopes.sort((a, b) => a - b);
  const mid = Math.floor(slopes.length / 2);
  const senSlope =
    slopes.length % 2 === 0 ? (slopes[mid - 1] + slopes[mid]) / 2 : slopes[mid];

  const significant = pValue < 0.05;
  const direction = !significant
    ? 'ESTACIONARIA_OU_RUIDO'
    : senSlope > 0
    ? 'ASCENDENTE'
    : senSlope < 0
    ? 'DESCENDENTE'
    : 'ESTACIONARIA_OU_RUIDO';

  return {
    n,
    s,
    varS: Number(varS.toFixed(4)),
    z: Number(z.toFixed(4)),
    tau: Number(tau.toFixed(4)),
    pValue: Number(pValue.toFixed(6)),
    senSlope: Number(senSlope.toFixed(6)),
    significant,
    direction,
  };
}
