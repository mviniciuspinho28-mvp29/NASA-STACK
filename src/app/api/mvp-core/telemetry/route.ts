import { NextRequest, NextResponse } from 'next/server';
import {
  REGISTRO_DIREITO_INTELECTUAL_MVP29,
  verificarRateLimitSeguranca,
  sanitizarInputSeguranca
} from '../../../../lib/nasaStackService';

/**
 * 🛰️ MVP CORE — TELEMETRY REST ENDPOINT
 * Envio e Recebimento de Telemetria de Satélites & Sensores Terrestres
 * Cliente: NASA Space Apps Challenge & Agentes Autônomos
 */

interface PacoteTelemetria {
  sensorId: string;
  satelite: string;
  regiao: string;
  valor: number;
  unidade: string;
  pValue?: number;
  confianca?: number;
  timestamp?: string;
}

const TELEMETRIA_PADRAO_6_SATELITES = [
  {
    id: 'TEL-01-MODIS',
    satelite: 'Terra & Aqua MODIS',
    sensor: 'Aerosol Optical Depth (AOD)',
    regiao: 'Corredor Pantanal-Amazônia',
    valorAtual: 0.84,
    unidade: 'AOD 550nm',
    pValue: 0.0018,
    significativo: true,
    status: 'ILUSTRATIVO_PLUMA_QUEIMADA'
  },
  {
    id: 'TEL-02-POWER',
    satelite: 'NASA POWER Agroclimatology',
    sensor: 'Soil Moisture 0-10cm & Solar Irradiance',
    regiao: 'Sorocaba / Cinturão Agrícola SP',
    valorAtual: 0.28,
    unidade: 'm³/m³',
    pValue: 0.0004,
    significativo: true,
    status: 'ESTRESSE_HIDRICO_MONITORADO'
  },
  {
    id: 'TEL-03-EMIT',
    satelite: 'NASA JPL EMIT (ISS)',
    sensor: '285 Hyperspectral Bands (Vessel Spec)',
    regiao: 'Maciço Alcalino / Faixa Nióbio-Terras Raras',
    valorAtual: 68.4,
    unidade: 'ppm Ce/Nd',
    pValue: 0.0001,
    significativo: true,
    status: 'ILUSTRATIVO_ASSINATURA_MINERAL'
  },
  {
    id: 'TEL-04-NISAR',
    satelite: 'NASA-ISRO NISAR',
    sensor: 'InSAR Dual Frequency L & S Bands',
    regiao: 'Taludes e Vertentes Geotécnicas',
    valorAtual: -0.82,
    unidade: 'cm/ano subsidência',
    pValue: 0.0008,
    significativo: true,
    status: 'DEFORMACAO_CRUSTAL_DETECTADA'
  },
  {
    id: 'TEL-05-GRACE',
    satelite: 'GRACE-FO & SWOT',
    sensor: 'Terrestrial Water Storage (TWS)',
    regiao: 'Bacia do Aquífero Guarani',
    valorAtual: 4.2,
    unidade: 'cm recarga líquida',
    pValue: 0.0032,
    significativo: true,
    status: 'MONITORAMENTO_AQUIFERO_NOMINAL'
  },
  {
    id: 'TEL-06-PACE',
    satelite: 'NASA GSFC PACE & ICESat-2',
    sensor: 'Ocean Color & Phytoplankton Carbon',
    regiao: 'Plataforma Atlântico Sul',
    valorAtual: 0.42,
    unidade: 'mg/m³ Clorofila-a',
    pValue: 0.142,
    significativo: false,
    status: 'CONTROLE_CIENTIFICO_RUIDO_CICLICO'
  }
];

export async function GET(request: NextRequest) {
  const ipOrigem =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  const rateLimit = verificarRateLimitSeguranca(ipOrigem, 120);
  if (!rateLimit.permitido) {
    return NextResponse.json(
      { erro: 'Limite de requisições de telemetria excedido.' },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const filtroSatelite = sanitizarInputSeguranca(searchParams.get('satelite'));
  const apenasSignificativos = searchParams.get('significativo') === 'true';

  let telemetria = [...TELEMETRIA_PADRAO_6_SATELITES];
  if (filtroSatelite) {
    telemetria = telemetria.filter((t) =>
      t.satelite.toLowerCase().includes(filtroSatelite.toLowerCase())
    );
  }
  if (apenasSignificativos) {
    telemetria = telemetria.filter((t) => t.significativo);
  }

  return NextResponse.json(
    {
      sucesso: true,
      timestamp: new Date().toISOString(),
      fonteDados: 'NASA Open Data (SPD-41a • 17 U.S.C. § 105)',
      tipoDado: 'SERIE_REFERENCIA_EXEMPLO_DIDATICO',
      avisoMetodologico: 'Valores de referência ilustrativos para demonstração de estrutura. Para cálculo real sobre série mensal NASA POWER (1981–atual), utilize /api/nasa-mann-kendall.',
      totalSensores: telemetria.length,
      protocoloEstatistico: "Série de referência (exemplo didático) — Mann-Kendall Tau + Sen's Slope",
      limiarSignificancia: 'p < 0.05',
      dados: telemetria,
      propriedadeIntelectual: REGISTRO_DIREITO_INTELECTUAL_MVP29
    },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  const ipOrigem =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  const rateLimit = verificarRateLimitSeguranca(ipOrigem, 60);
  if (!rateLimit.permitido) {
    return NextResponse.json({ erro: 'Rate limit de telemetria excedido.' }, { status: 429 });
  }

  const payload: PacoteTelemetria = await request.json().catch(() => null);
  if (!payload || !payload.sensorId || !payload.satelite) {
    return NextResponse.json(
      {
        erro: 'Payload de telemetria incompleto. Campos obrigatórios: sensorId, satelite, regiao, valor, unidade.'
      },
      { status: 400 }
    );
  }

  const pValueInformado =
    typeof payload.pValue === 'number' && Number.isFinite(payload.pValue)
      ? payload.pValue
      : null;
  const ehSignificativo = pValueInformado !== null ? pValueInformado < 0.05 : null;

  const recibo = {
    sucesso: true,
    telemetriaId: `TEL-IN-${Date.now()}`,
    sensorId: sanitizarInputSeguranca(payload.sensorId),
    satelite: sanitizarInputSeguranca(payload.satelite),
    regiao: sanitizarInputSeguranca(payload.regiao || 'GLOBAL_SCAN'),
    valorRegistrado: payload.valor,
    unidade: sanitizarInputSeguranca(payload.unidade || 'SI'),
    analiseEstatistica: {
      pValue: pValueInformado,
      significativo: ehSignificativo,
      diagnostico:
        ehSignificativo === null
          ? 'PENDENTE_CALCULO_SERIE_HISTORICA'
          : ehSignificativo
          ? 'TENDENCIA_ESTATISTICA_DETECTADA'
          : 'SEM_TENDENCIA_SIGNIFICATIVA_P_MAIOR_IGUAL_0_05',
      metodo: 'Mann-Kendall / Limiar p < 0.05'
    },
    gravadoEm: new Date().toISOString(),
    status: 'ACEITO_E_INDEXADO'
  };

  return NextResponse.json(recibo, { status: 201 });
}
