/**
 * Propagação orbital real (SGP4, via satellite.js) a partir de TLEs oficiais do CelesTrak.
 * Regra da casa ("Noite do Não Sei"): se o TLE for inválido ou a propagação falhar,
 * devolve null. Nunca inventa posição.
 */
import { twoline2satrec, propagate, gstime, eciToGeodetic, degreesLat, degreesLong } from 'satellite.js';
import type { SatRec } from 'satellite.js';

export interface TleRecord {
  nome: string;
  norad: number;
  line1: string;
  line2: string;
}

export interface SatelliteState {
  lat: number;
  lon: number;
  altKm: number;
  velKms: number;
}

function toSatrec(tle: TleRecord): SatRec | null {
  try {
    const satrec = twoline2satrec(tle.line1.trim(), tle.line2.trim());
    if (!satrec || satrec.error !== 0 || !Number.isFinite(satrec.no) || satrec.no <= 0) return null;
    return satrec;
  } catch {
    return null;
  }
}

function stateAt(satrec: SatRec, date: Date): SatelliteState | null {
  const pv = propagate(satrec, date);
  if (!pv) return null;
  const pos = pv.position as unknown;
  const vel = pv.velocity as unknown;
  if (!pos || typeof pos !== 'object' || !vel || typeof vel !== 'object') return null;
  const p = pv.position;
  const v = pv.velocity;
  if (![p.x, p.y, p.z, v.x, v.y, v.z].every(Number.isFinite)) return null;

  const geo = eciToGeodetic(p, gstime(date));
  const state = {
    lat: degreesLat(geo.latitude),
    lon: degreesLong(geo.longitude),
    altKm: geo.height,
    velKms: Math.hypot(v.x, v.y, v.z),
  };
  return Number.isFinite(state.lat) && Number.isFinite(state.lon) && state.altKm > 80 ? state : null;
}

export function propagateTle(tle: TleRecord, date: Date): SatelliteState | null {
  const satrec = toSatrec(tle);
  return satrec ? stateAt(satrec, date) : null;
}

/** Período orbital em minutos (satrec.no = movimento médio em rad/min). */
export function orbitalPeriodMinutes(tle: TleRecord): number {
  const satrec = toSatrec(tle);
  return satrec ? (2 * Math.PI) / satrec.no : NaN;
}

/**
 * Rastro orbital no referencial da Terra: meia órbita para trás e meia para frente.
 * É o caminho real que o satélite percorre sobre o globo, que não fecha em anel
 * porque a Terra gira por baixo dele.
 */
export function groundTrack(tle: TleRecord, center: Date, samples: number): SatelliteState[] {
  const satrec = toSatrec(tle);
  if (!satrec || samples < 2) return [];
  const periodMs = ((2 * Math.PI) / satrec.no) * 60000;
  const start = center.getTime() - periodMs / 2;
  const step = periodMs / (samples - 1);
  const out: SatelliteState[] = [];
  for (let i = 0; i < samples; i++) {
    const s = stateAt(satrec, new Date(start + i * step));
    if (s) out.push(s);
  }
  return out;
}
