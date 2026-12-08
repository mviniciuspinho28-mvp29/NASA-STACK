import { NextResponse, connection } from 'next/server';

/**
 * Imagem global mais recente da NASA (MODIS Terra, cor real) via NASA GIBS (domínio público).
 * O GIBS publica com atraso de alguns dias e, antes disso, devolve um mapa vazio.
 * Esta rota testa os últimos 14 dias numa resolução pequena e escolhe o dia mais recente
 * que tem imagem de verdade. A data é exibida na tela: o usuário sabe exatamente de quando é a foto.
 */
export interface NasaGibsLatestResponse {
  origem: 'nasa-gibs' | 'indisponivel';
  data: string | null;
  camada: string;
  url: string | null;
  credito: string;
}

const LAYER = 'MODIS_Terra_CorrectedReflectance_TrueColor';
const BASE = 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi';
const MIN_BYTES_REAL_IMAGE = 10_000; // mapa vazio ~1 KB; imagem real ~40 KB em 512x256
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const CREDITO = 'Imagem: NASA GIBS / MODIS Terra — Domínio Público (sem endosso da NASA)';

let cache: { data: NasaGibsLatestResponse; expiresAt: number } | null = null;

function wmsUrl(date: string, width: number, height: number): string {
  const q = new URLSearchParams({
    SERVICE: 'WMS',
    REQUEST: 'GetMap',
    VERSION: '1.3.0',
    LAYERS: LAYER,
    CRS: 'EPSG:4326',
    BBOX: '-90,-180,90,180',
    WIDTH: String(width),
    HEIGHT: String(height),
    FORMAT: 'image/jpeg',
    TIME: date,
  });
  return `${BASE}?${q.toString()}`;
}

async function hasRealImage(date: string): Promise<boolean> {
  try {
    const res = await fetch(wmsUrl(date, 512, 256), { signal: AbortSignal.timeout(8000), cache: 'no-store' });
    if (!res.ok) return false;
    const buf = await res.arrayBuffer();
    return buf.byteLength >= MIN_BYTES_REAL_IMAGE;
  } catch {
    return false;
  }
}

export async function GET() {
  await connection();

  if (cache && Date.now() < cache.expiresAt) {
    return NextResponse.json(cache.data, { headers: { 'X-MVP29-Cache': 'HIT-MEMORY' } });
  }

  const today = Date.now();
  const dates = Array.from({ length: 14 }, (_, k) =>
    new Date(today - (k + 1) * 86400000).toISOString().slice(0, 10)
  );
  const checks = await Promise.all(dates.map(hasRealImage));
  const latest = dates.find((_, i) => checks[i]) ?? null;

  const data: NasaGibsLatestResponse = latest
    ? { origem: 'nasa-gibs', data: latest, camada: LAYER, url: wmsUrl(latest, 2048, 1024), credito: CREDITO }
    : { origem: 'indisponivel', data: null, camada: LAYER, url: null, credito: CREDITO };

  // Sem imagem: tenta de novo em 30 min, em vez de 6 h
  cache = { data, expiresAt: Date.now() + (latest ? CACHE_TTL_MS : 30 * 60 * 1000) };
  return NextResponse.json(data, { headers: { 'X-MVP29-Cache': 'MISS-POPULATED' } });
}
