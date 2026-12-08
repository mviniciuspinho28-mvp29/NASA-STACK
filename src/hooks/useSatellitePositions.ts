'use client';

import { useEffect, useRef, useState } from 'react';
import { groundTrack, propagateTle, type SatelliteState, type TleRecord } from '../lib/orbital/satellitePropagation';

/**
 * Fonte de dados orbitais do Globo 3D (Banca: Martin Fowler — separar dados do motor gráfico).
 * Busca os TLEs em /api/orbital-tle e propaga com SGP4 no navegador.
 * As posições ficam em refs (sem re-render do React a cada quadro); o motor lê os refs.
 */
export interface FleetEntry extends TleRecord {
  missao: string;
  cor: string;
}

export type OrbitalStatus = 'carregando' | 'ao-vivo' | 'cache-antigo' | 'indisponivel';

const POSITION_INTERVAL_MS = 500;
const TRACK_INTERVAL_MS = 60_000;
const TLE_REFRESH_MS = 6 * 60 * 60 * 1000;
const TRACK_SAMPLES = 120;

export function useSatellitePositions() {
  const [status, setStatus] = useState<OrbitalStatus>('carregando');
  const [fleet, setFleet] = useState<FleetEntry[]>([]);
  const [atualizadoEm, setAtualizadoEm] = useState<string | null>(null);
  const positionsRef = useRef<Map<number, SatelliteState>>(new Map());
  const tracksRef = useRef<Map<number, SatelliteState[]>>(new Map());
  const tracksVersionRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch('/api/orbital-tle');
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as {
          origem: 'celestrak-live' | 'celestrak-cache-antigo' | 'indisponivel';
          atualizadoEm: string | null;
          satelites: FleetEntry[];
        };
        if (cancelled) return;
        setFleet(json.satelites ?? []);
        setAtualizadoEm(json.atualizadoEm);
        setStatus(
          json.origem === 'celestrak-live' ? 'ao-vivo' : json.origem === 'celestrak-cache-antigo' ? 'cache-antigo' : 'indisponivel'
        );
      } catch {
        if (!cancelled) setStatus((s) => (s === 'carregando' ? 'indisponivel' : s));
      }
    };
    load();
    const timer = setInterval(load, TLE_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (fleet.length === 0) {
      positionsRef.current = new Map();
      tracksRef.current = new Map();
      tracksVersionRef.current++;
      return;
    }
    const updatePositions = () => {
      const now = new Date();
      const next = new Map<number, SatelliteState>();
      for (const sat of fleet) {
        const s = propagateTle(sat, now);
        if (s) next.set(sat.norad, s);
      }
      positionsRef.current = next;
    };
    const updateTracks = () => {
      const now = new Date();
      const next = new Map<number, SatelliteState[]>();
      for (const sat of fleet) next.set(sat.norad, groundTrack(sat, now, TRACK_SAMPLES));
      tracksRef.current = next;
      tracksVersionRef.current++;
    };
    updatePositions();
    updateTracks();
    const p = setInterval(updatePositions, POSITION_INTERVAL_MS);
    const t = setInterval(updateTracks, TRACK_INTERVAL_MS);
    return () => {
      clearInterval(p);
      clearInterval(t);
    };
  }, [fleet]);

  return { status, fleet, atualizadoEm, positionsRef, tracksRef, tracksVersionRef };
}
