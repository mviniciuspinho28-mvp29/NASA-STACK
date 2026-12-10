import { NextRequest, NextResponse } from 'next/server';
import { computeMannKendallSen } from '@/lib/mannKendallSen';
import { sanitizarInputSeguranca, verificarRateLimitSeguranca } from '@/lib/nasaStackService';
import { limparSaidaCore, validarTraducaoCore } from '@/lib/visual/mvpCoreTraducao';

interface RegionMatch {
  nomePt: string;
  nomeEn: string;
  lat: number;
  lon: number;
}

interface ParamMatch {
  id: string;
  nomePt: string;
  nomeEn: string;
  unidade: string;
}

function detectRegion(q: string): RegionMatch {
  const lower = q.toLowerCase();
  if (lower.includes('amaz') || lower.includes('rond') || lower.includes('manaus')) {
    return { nomePt: 'Amazônia / Rondônia', nomeEn: 'Amazon / Rondônia', lat: -9.8, lon: -63.0 };
  }
  if (lower.includes('pantanal') || lower.includes('mato grosso')) {
    return { nomePt: 'Pantanal Norte (MT)', nomeEn: 'Northern Pantanal', lat: -17.65, lon: -56.92 };
  }
  if (lower.includes('wisconsin') || lower.includes('eua') || lower.includes('usa')) {
    return { nomePt: 'Wisconsin (EUA)', nomeEn: 'Wisconsin (USA)', lat: 44.5, lon: -89.5 };
  }
  return { nomePt: 'Sorocaba / Araçoiaba (SP)', nomeEn: 'Sorocaba / Araçoiaba (BR)', lat: -23.5, lon: -47.61 };
}

function detectParameter(q: string): ParamMatch {
  const lower = q.toLowerCase();
  if (lower.includes('chuva') || lower.includes('rain') || lower.includes('precip') || lower.includes('lluvia') || lower.includes('seca')) {
    return { id: 'PRECTOTCORR', nomePt: 'Precipitação', nomeEn: 'Precipitation', unidade: 'mm/dia' };
  }
  if (lower.includes('sol') || lower.includes('radia') || lower.includes('solar') || lower.includes('irrad')) {
    return { id: 'ALLSKY_SFC_SW_DWN', nomePt: 'Radiação Solar', nomeEn: 'Solar Irradiance', unidade: 'kWh/m²/dia' };
  }
  return { id: 'T2M', nomePt: 'Temperatura 2m', nomeEn: '2m Air Temperature', unidade: '°C' };
}

function isEarthClimateScope(q: string): boolean {
  const lower = q.toLowerCase();
  const keywords = [
    'temp', 'calor', 'frio', 'chuva', 'rain', 'precip', 'sol', 'solar', 'radia',
    'clima', 'climate', 'terra', 'earth', 'amaz', 'pantanal', 'sorocaba', 'wisconsin',
    'tend', 'trend', 'nasa', 'satel', 'satél', 'seca', 'drought', 'aquec', 'warm',
    'lluvia', 'calentamiento', 'agua', 'water', 'floresta', 'forest',
  ];
  return keywords.some((k) => lower.includes(k));
}

export async function POST(request: NextRequest) {
  const ipOrigem =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  const rateLimit = verificarRateLimitSeguranca(ipOrigem, 40);
  if (!rateLimit.permitido) {
    return NextResponse.json({ erro: 'Rate limit excedido.' }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const rawQuestion = typeof body?.question === 'string' ? body.question : '';
  const question = sanitizarInputSeguranca(rawQuestion).slice(0, 280);
  const lang = body?.lang === 'EN-US' ? 'EN-US' : 'PT-BR';
  const isEn = lang === 'EN-US';

  if (!question || question.length < 4) {
    return NextResponse.json(
      {
        sucesso: false,
        erro: isEn ? 'Please enter a climate question.' : 'Digite uma pergunta climática válida.',
      },
      { status: 400 }
    );
  }

  if (!isEarthClimateScope(question)) {
    return NextResponse.json({
      sucesso: true,
      escopo: 'OUT_OF_SCOPE',
      motorResposta: 'GUARDRAIL_HONESTIDADE',
      resposta: isEn
        ? 'I do not have data for that topic. I only answer questions grounded in NASA POWER climate series (temperature, rainfall, and solar irradiance from 1981 to present).'
        : 'Não sei responder sobre esse assunto. Respondo apenas com base nos dados climáticos reais da NASA POWER (temperatura, chuva e radiação solar de 1981 até hoje).',
    });
  }

  const region = detectRegion(question);
  const param = detectParameter(question);
  const currentYear = new Date().getUTCFullYear() - 1;
  const powerUrl = `https://power.larc.nasa.gov/api/temporal/monthly/point?parameters=${param.id}&community=AG&longitude=${region.lon}&latitude=${region.lat}&start=1981&end=${currentYear}&format=JSON`;

  try {
    const res = await fetch(powerUrl, {
      signal: AbortSignal.timeout(8500),
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(`NASA POWER HTTP ${res.status}`);
    }

    const json = await res.json();
    const rawSeries: Record<string, number> | undefined = json?.properties?.parameter?.[param.id];
    if (!rawSeries) {
      throw new Error('NASA POWER series unavailable');
    }

    const serieAnual: { ano: number; valor: number }[] = [];
    for (const [key, val] of Object.entries(rawSeries)) {
      if (typeof val !== 'number' || !Number.isFinite(val) || val <= -900) continue;
      if (key.endsWith('13')) {
        serieAnual.push({ ano: Number(key.slice(0, 4)), valor: Number(val.toFixed(3)) });
      }
    }
    serieAnual.sort((a, b) => a.ano - b.ano);

    const stats = computeMannKendallSen(serieAnual.map((s) => s.valor));
    const inicio = serieAnual[0];
    const fim = serieAnual[serieAnual.length - 1];

    const deterministicAnswer = isEn
      ? `In ${region.nomeEn} (${inicio?.ano}–${fim?.ano}, n=${stats.n} years), NASA POWER ${param.nomeEn} shows ${
          stats.significant
            ? `a statistically significant ${stats.direction === 'ASCENDENTE' ? 'upward' : 'downward'} trend`
            : 'no statistically significant trend (cyclical/stationary variation)'
        } with p = ${stats.pValue.toFixed(4)}, Kendall τ = ${stats.tau.toFixed(4)}, and Sen's slope = ${stats.senSlope.toFixed(4)} ${param.unidade}/year (from ${inicio?.valor} to ${fim?.valor} ${param.unidade}).`
      : `Em ${region.nomePt} (${inicio?.ano}–${fim?.ano}, n=${stats.n} anos), a série real da NASA POWER para ${param.nomePt} indica ${
          stats.significant
            ? `tendência estatisticamente significativa (${stats.direction})`
            : 'ausência de tendência estatisticamente significativa (variação cíclica/estacionária)'
        }, com p = ${stats.pValue.toFixed(4)}, τ = ${stats.tau.toFixed(4)} e declive de Sen = ${stats.senSlope.toFixed(4)} ${param.unidade}/ano (de ${inicio?.valor} para ${fim?.valor} ${param.unidade}).`;

    // Tenta síntese natural pela IA local MVP Core (Ollama) sem inventar números
    let finalAnswer = deterministicAnswer;
    let motorResposta: 'MVP_CORE_OLLAMA_LOCAL' | 'MOTOR_DETERMINISTICO_NASA' =
      'MOTOR_DETERMINISTICO_NASA';

    try {
      const ollamaRes = await fetch('http://127.0.0.1:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5500),
        body: JSON.stringify({
          model: 'mvp-core',
          stream: false,
          options: { temperature: 0.2, num_predict: 140 },
          messages: [
            {
              role: 'system',
              content:
                'You are MVP Core. Explain the NASA POWER Mann-Kendall result in 2 short sentences using ONLY the numbers provided. Do not invent any numbers. Match the user language.',
            },
            {
              role: 'user',
              content: `Question: "${question}"\nLanguage: ${lang}\nVerified NASA Result: ${deterministicAnswer}`,
            },
          ],
        }),
      });
      if (ollamaRes.ok) {
        const oJson = await ollamaRes.json();
        const content = limparSaidaCore(oJson?.message?.content ?? '');
        // Trava D6 (BUG-PROD002-20261210-03): a frase da Core só passa sem número fora do resultado NASA.
        if (content.length > 20 && validarTraducaoCore([deterministicAnswer], content).ok) {
          finalAnswer = content;
          motorResposta = 'MVP_CORE_OLLAMA_LOCAL';
        }
      }
    } catch {
      // Mantém deterministicAnswer com 100% de precisão científica
    }

    return NextResponse.json({
      sucesso: true,
      escopo: 'NASA_POWER_GROUNDED',
      motorResposta,
      regiao: isEn ? region.nomeEn : region.nomePt,
      parametro: isEn ? param.nomeEn : param.nomePt,
      unidade: param.unidade,
      fonteUrl: powerUrl,
      estatistica: stats,
      resposta: finalAnswer,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'NASA POWER unavailable';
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
