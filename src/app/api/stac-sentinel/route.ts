import { NextRequest, NextResponse } from 'next/server';
import { verificarRateLimitSeguranca } from '@/lib/nasaStackService';
import { buildStacSearchBody, parseStacLatest, STAC_EARTH_SEARCH_URL } from '@/lib/geo/stacSentinel';

/** Sorocaba (SP). Área fixa: a rota não aceita bbox livre do cliente. */
const BBOX_SOROCABA: [number, number, number, number] = [-47.6, -23.6, -47.3, -23.4];

export async function GET(request: NextRequest) {
  const ipOrigem =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';
  if (!verificarRateLimitSeguranca(ipOrigem, 60).permitido) {
    return NextResponse.json({ sucesso: false, erro: 'Rate limit excedido.' }, { status: 429 });
  }

  try {
    const resp = await fetch(STAC_EARTH_SEARCH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/geo+json' },
      body: JSON.stringify(buildStacSearchBody({ bbox: BBOX_SOROCABA, maxCloud: 40 })),
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(15_000),
    });
    if (!resp.ok) throw new Error(`STAC HTTP ${resp.status}`);
    const cena = parseStacLatest(await resp.json());
    if (!cena) throw new Error('STAC sem cena válida');
    return NextResponse.json(
      { sucesso: true, fonte: 'Copernicus Sentinel-2 L2A via STAC Earth Search (Element 84)', cena },
      { headers: { 'Cache-Control': 'public, max-age=900, s-maxage=3600' } },
    );
  } catch (e) {
    return NextResponse.json(
      { sucesso: false, cena: null, erro: e instanceof Error ? e.message : 'falha STAC' },
      { status: 200 },
    );
  }
}
