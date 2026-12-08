import { NextResponse, connection } from 'next/server';
import { ORBITAL_FLEET } from '../../../lib/orbital/fleet';
import type { TleRecord } from '../../../lib/orbital/satellitePropagation';

/**
 * TLEs oficiais (CelesTrak) da frota do Globo 3D.
 * Cache em memória de 6 h (os TLEs mudam ~1x/dia; respeita a política de uso do CelesTrak).
 * Se o CelesTrak falhar: serve o último TLE válido (marcado como "cache-antigo")
 * ou devolve lista vazia com origem "indisponivel". Nunca inventa órbita.
 */
export interface OrbitalTleResponse {
  origem: 'celestrak-live' | 'celestrak-cache-antigo' | 'indisponivel';
  atualizadoEm: string | null;
  fonte: string;
  satelites: Array<TleRecord & { missao: string; cor: string }>;
}

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
let cache: { data: OrbitalTleResponse; expiresAt: number } | null = null;

async function fetchTle(norad: number): Promise<TleRecord | null> {
  const res = await fetch(`https://celestrak.org/NORAD/elements/gp.php?CATNR=${norad}&FORMAT=TLE`, {
    signal: AbortSignal.timeout(6000),
    headers: { 'User-Agent': 'MVP29-NASA-Stack-Globe/1.0' },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const lines = (await res.text())
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter(Boolean);
  const i = lines.findIndex((l) => l.startsWith('1 '));
  if (i < 1 || !lines[i + 1]?.startsWith('2 ')) return null;
  return { nome: lines[i - 1].trim(), norad, line1: lines[i], line2: lines[i + 1] };
}

export async function GET() {
  await connection();

  if (cache && Date.now() < cache.expiresAt) {
    return NextResponse.json(cache.data, { headers: { 'X-MVP29-Cache': 'HIT-MEMORY' } });
  }

  const results = await Promise.allSettled(ORBITAL_FLEET.map((s) => fetchTle(s.norad)));
  const satelites: OrbitalTleResponse['satelites'] = [];
  results.forEach((r, idx) => {
    if (r.status === 'fulfilled' && r.value) {
      const meta = ORBITAL_FLEET[idx];
      satelites.push({ ...r.value, nome: meta.nome, missao: meta.missao, cor: meta.cor });
    }
  });

  if (satelites.length === 0) {
    if (cache) {
      const stale = { ...cache.data, origem: 'celestrak-cache-antigo' as const };
      cache = { data: stale, expiresAt: Date.now() + 10 * 60 * 1000 };
      return NextResponse.json(stale, { headers: { 'X-MVP29-Cache': 'STALE' } });
    }
    return NextResponse.json(
      { origem: 'indisponivel', atualizadoEm: null, fonte: 'CelesTrak (indisponível agora)', satelites: [] },
      { headers: { 'X-MVP29-Cache': 'MISS-EMPTY' } }
    );
  }

  const data: OrbitalTleResponse = {
    origem: 'celestrak-live',
    atualizadoEm: new Date().toISOString(),
    fonte: 'CelesTrak (TLE oficial, NORAD) • propagação SGP4 no navegador',
    satelites,
  };
  cache = { data, expiresAt: Date.now() + CACHE_TTL_MS };
  return NextResponse.json(data, { headers: { 'X-MVP29-Cache': 'MISS-POPULATED' } });
}
