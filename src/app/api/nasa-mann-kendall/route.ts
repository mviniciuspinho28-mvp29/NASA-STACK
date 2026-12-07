import { NextRequest, NextResponse } from 'next/server';
import { computeMannKendallSen } from '@/lib/mannKendallSen';
import { verificarRateLimitSeguranca } from '@/lib/nasaStackService';

const ALLOWED_PARAMETERS = new Set([
  'T2M',
  'PRECTOTCORR',
  'ALLSKY_SFC_SW_DWN',
  'RH2M',
  'WS2M',
]);

const PARAMETER_UNITS: Record<string, string> = {
  T2M: '°C',
  PRECTOTCORR: 'mm/dia',
  ALLSKY_SFC_SW_DWN: 'kWh/m²/dia',
  RH2M: '%',
  WS2M: 'm/s',
};

export async function GET(request: NextRequest) {
  const ipOrigem =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  const rateLimit = verificarRateLimitSeguranca(ipOrigem, 60);
  if (!rateLimit.permitido) {
    return NextResponse.json({ erro: 'Rate limit excedido.' }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const latRaw = Number(searchParams.get('lat') ?? -23.5);
  const lonRaw = Number(searchParams.get('lon') ?? -47.61);
  const paramRaw = (searchParams.get('parameter') ?? 'T2M').toUpperCase();

  const lat = Number.isFinite(latRaw) && latRaw >= -90 && latRaw <= 90 ? latRaw : -23.5;
  const lon = Number.isFinite(lonRaw) && lonRaw >= -180 && lonRaw <= 180 ? lonRaw : -47.61;
  const parameter = ALLOWED_PARAMETERS.has(paramRaw) ? paramRaw : 'T2M';

  const currentYear = new Date().getUTCFullYear() - 1; // último ano completo fechado
  const powerUrl = `https://power.larc.nasa.gov/api/temporal/monthly/point?parameters=${parameter}&community=AG&longitude=${lon}&latitude=${lat}&start=1981&end=${currentYear}&format=JSON`;

  try {
    const res = await fetch(powerUrl, {
      signal: AbortSignal.timeout(8500),
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          sucesso: false,
          erro: `NASA POWER retornou HTTP ${res.status}`,
          fonteUrl: powerUrl,
        },
        { status: 502 }
      );
    }

    const json = await res.json();
    const rawSeries: Record<string, number> | undefined =
      json?.properties?.parameter?.[parameter];

    if (!rawSeries || typeof rawSeries !== 'object') {
      return NextResponse.json(
        {
          sucesso: false,
          erro: 'Estrutura de série mensal ausente na resposta da NASA POWER.',
          fonteUrl: powerUrl,
        },
        { status: 502 }
      );
    }

    // Extrai médias anuais oficiais (chaves YYYY13) ou média dos 12 meses quando YYYY13 não estiver presente
    const byYear = new Map<number, number[]>();
    const annualDirect = new Map<number, number>();

    for (const [key, val] of Object.entries(rawSeries)) {
      if (typeof val !== 'number' || !Number.isFinite(val) || val <= -900) continue;
      const year = Number(key.slice(0, 4));
      const month = key.slice(4, 6);
      if (!Number.isFinite(year)) continue;
      if (month === '13') {
        annualDirect.set(year, val);
      } else {
        const arr = byYear.get(year) || [];
        arr.push(val);
        byYear.set(year, arr);
      }
    }

    const years = Array.from(new Set([...annualDirect.keys(), ...byYear.keys()])).sort(
      (a, b) => a - b
    );

    const serieAnual: { ano: number; valor: number }[] = [];
    for (const y of years) {
      const direct = annualDirect.get(y);
      if (typeof direct === 'number') {
        serieAnual.push({ ano: y, valor: Number(direct.toFixed(3)) });
      } else {
        const months = byYear.get(y) || [];
        if (months.length >= 10) {
          const avg = months.reduce((a, b) => a + b, 0) / months.length;
          serieAnual.push({ ano: y, valor: Number(avg.toFixed(3)) });
        }
      }
    }

    const estatistica = computeMannKendallSen(serieAnual.map((p) => p.valor));

    return NextResponse.json({
      sucesso: true,
      origem: 'NASA_POWER_TEMPORAL_MONTHLY_LIVE',
      fonteUrl: powerUrl,
      parametros: {
        lat,
        lon,
        parameter,
        unidade: PARAMETER_UNITS[parameter] || '',
        inicio: serieAnual[0]?.ano ?? 1981,
        fim: serieAnual[serieAnual.length - 1]?.ano ?? currentYear,
      },
      estatistica,
      serieAnual,
      metodologia: 'Mann-Kendall (com correção de empates em Var(S)) + Declive de Theil-Sen',
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Falha ao consultar NASA POWER';
    return NextResponse.json(
      {
        sucesso: false,
        erro: msg,
        fonteUrl: powerUrl,
      },
      { status: 503 }
    );
  }
}
