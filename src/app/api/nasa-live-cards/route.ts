import { NextRequest, NextResponse } from 'next/server';
import { classificarFonteDado, type TipoFonteDado } from '@/lib/visual/fonteDado';

export interface LiveCardTelemetry {
  idSatelite: string;
  statusLeitura: 'LIVE_REAL' | 'SEM_LEITURA_ORBITAL_AO_VIVO';
  fonteReal: string;
  atualizadoEmIso: string;
  atualizadoEmBrt: string;
  janelaPrevisao: string;
  nivelAlerta: 'CHUVA_FORTE_PREVISTA' | 'ATENCAO_HIDRICA' | 'MONITORAMENTO_NOMINAL' | 'INDISPONIVEL';
  valorPrincipal: string;
  serieReal?: number[];
  resumoPt: string;
  resumoEn: string;
  /** Origem honesta do número (D6): satélite, modelo/previsão ou indisponível. */
  tipoFonte?: TipoFonteDado;
}

function formatBrt(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

function formatDateBr(isoDate: string): string {
  const [y, m, d] = isoDate.split('-');
  return y && m && d ? `${d}/${m}/${y}` : isoDate;
}

async function fetchJson(url: string, timeoutMs = 6000) {
  const res = await fetch(url, {
    cache: 'no-store',
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function GET(request: NextRequest) {
  void request.headers.get('host');
  const now = new Date();
  const atualizadoEmIso = now.toISOString();
  const atualizadoEmBrt = `${formatBrt(now)} BRT`;

  const [aqAmazonRes, fcSorocabaRes, fcAraxaRes, fcSerraMarRes, fcGuaraniRes, marineCaboFrioRes] =
    await Promise.allSettled([
      fetchJson(
        'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=-9.02&longitude=-62.80&current=aerosol_optical_depth,pm2_5&hourly=aerosol_optical_depth&forecast_days=3&timezone=America/Sao_Paulo'
      ),
      fetchJson(
        'https://api.open-meteo.com/v1/forecast?latitude=-23.50&longitude=-47.61&current=temperature_2m,precipitation,cloud_cover&daily=precipitation_sum,temperature_2m_max&forecast_days=14&timezone=America/Sao_Paulo'
      ),
      fetchJson(
        'https://api.open-meteo.com/v1/forecast?latitude=-19.59&longitude=-46.94&current=cloud_cover,temperature_2m&timezone=America/Sao_Paulo'
      ),
      fetchJson(
        'https://api.open-meteo.com/v1/forecast?latitude=-20.15&longitude=-43.82&current=precipitation,temperature_2m&daily=precipitation_sum&forecast_days=14&timezone=America/Sao_Paulo'
      ),
      fetchJson(
        'https://api.open-meteo.com/v1/forecast?latitude=-22.10&longitude=-51.40&current=precipitation,soil_moisture_0_to_1cm&daily=precipitation_sum&forecast_days=14&timezone=America/Sao_Paulo'
      ),
      fetchJson(
        'https://marine-api.open-meteo.com/v1/marine?latitude=-22.88&longitude=-42.02&current=sea_surface_temperature,wave_height&daily=wave_height_max&forecast_days=7&timezone=America/Sao_Paulo'
      ),
    ]);

  const cards: Record<string, LiveCardTelemetry> = {};

  // SAT-01: Amazônia / Rondônia — Aerosol Optical Depth (AOD) Real
  if (aqAmazonRes.status === 'fulfilled' && aqAmazonRes.value?.current) {
    const cur = aqAmazonRes.value.current;
    const aod = Number(cur.aerosol_optical_depth ?? 0);
    const pm25 = Number(cur.pm2_5 ?? 0);
    const hourlyAod: number[] = Array.isArray(aqAmazonRes.value?.hourly?.aerosol_optical_depth)
      ? aqAmazonRes.value.hourly.aerosol_optical_depth
          .filter((_: unknown, idx: number) => idx % 8 === 0)
          .slice(0, 8)
          .map((v: unknown) => Number(Number(v ?? 0).toFixed(3)))
      : [];
    const elevado = aod >= 0.45;
    cards['SAT-01-MODIS-AOD'] = {
      idSatelite: 'SAT-01-MODIS-AOD',
      statusLeitura: 'LIVE_REAL',
      fonteReal: 'Open-Meteo CAMS / MODIS Aerosol Optical Depth',
      atualizadoEmIso,
      atualizadoEmBrt,
      janelaPrevisao: 'Próximas 72h (tempo real)',
      nivelAlerta: elevado ? 'ATENCAO_HIDRICA' : 'MONITORAMENTO_NOMINAL',
      valorPrincipal: `${aod.toFixed(2)} AOD | PM2.5 ${pm25.toFixed(1)} µg/m³`,
      serieReal: hourlyAod.length >= 4 ? hourlyAod : undefined,
      resumoPt: `Dado ao vivo (modelo/previsão Open-Meteo) em ${atualizadoEmBrt}: AOD = ${aod.toFixed(2)} e PM2.5 = ${pm25.toFixed(
        1
      )} µg/m³ em Rondônia/Amazônia (${
        elevado
          ? 'atenção para pluma elevada de aerossóis'
          : 'nível atmosférico limpo/baixo neste momento'
      }).`,
      resumoEn: `Live model/forecast data (Open-Meteo) at ${atualizadoEmBrt}: AOD = ${aod.toFixed(2)} and PM2.5 = ${pm25.toFixed(
        1
      )} µg/m³ in Rondônia/Amazon (${elevado ? 'elevated aerosol plume watch' : 'clean/low aerosol level right now'}).`,
    };
  } else {
    cards['SAT-01-MODIS-AOD'] = {
      idSatelite: 'SAT-01-MODIS-AOD',
      statusLeitura: 'SEM_LEITURA_ORBITAL_AO_VIVO',
      fonteReal: 'Indisponível no momento',
      atualizadoEmIso,
      atualizadoEmBrt,
      janelaPrevisao: 'Sem janela disponível',
      nivelAlerta: 'INDISPONIVEL',
      valorPrincipal: 'Sem leitura ao vivo',
      resumoPt: `Não sei informar o que está acontecendo neste satélite na data ${atualizadoEmBrt}. A fonte de aerossóis não respondeu no momento.`,
      resumoEn: `Cannot report live satellite conditions at ${atualizadoEmBrt}. Aerosol feed did not respond.`,
    };
  }

  // SAT-02: Sorocaba / Represa da Serra — Chuva 14 dias & Condição Atual Real
  if (fcSorocabaRes.status === 'fulfilled' && fcSorocabaRes.value?.daily) {
    const cur = fcSorocabaRes.value.current;
    const daily = fcSorocabaRes.value.daily;
    const rains: number[] = Array.isArray(daily.precipitation_sum)
      ? daily.precipitation_sum.map((v: unknown) => Number(v ?? 0))
      : [];
    const dates: string[] = Array.isArray(daily.time) ? daily.time : [];
    const total14d = rains.reduce((a, b) => a + b, 0);
    const maxDaily = rains.length ? Math.max(...rains) : 0;
    const peakIdx = rains.indexOf(maxDaily);
    const peakDate = peakIdx >= 0 && dates[peakIdx] ? formatDateBr(dates[peakIdx]) : '';
    const janela =
      dates.length >= 2
        ? `${formatDateBr(dates[0])} a ${formatDateBr(dates[dates.length - 1])}`
        : '14 dias';
    // Limiar de chuva forte em um único dia (50 mm/dia). Acumulado de 14 dias não dispara aviso:
    // 80 mm em 14 dias é volume normal no verão de Sorocaba.
    const alertaChuva = maxDaily >= 50;

    cards['SAT-02-POWER-AGRO'] = {
      idSatelite: 'SAT-02-POWER-AGRO',
      statusLeitura: 'LIVE_REAL',
      fonteReal: 'Open-Meteo Forecast 14d (ECMWF/GFS) • Sorocaba/SP',
      atualizadoEmIso,
      atualizadoEmBrt,
      janelaPrevisao: janela,
      nivelAlerta: alertaChuva ? 'CHUVA_FORTE_PREVISTA' : 'MONITORAMENTO_NOMINAL',
      valorPrincipal: `${Number(cur?.temperature_2m ?? 0).toFixed(1)}°C agora | ${total14d.toFixed(
        1
      )} mm (14d)`,
      serieReal: rains.slice(0, 8).map((v) => Number(v.toFixed(1))),
      resumoPt: `Dado ao vivo (modelo/previsão Open-Meteo) em ${atualizadoEmBrt} (Sorocaba/Represa da Serra): ${Number(
        cur?.temperature_2m ?? 0
      ).toFixed(1)}°C agora. Na janela ${janela}, o acumulado previsto é de ${total14d.toFixed(
        1
      )} mm (pico de ${maxDaily.toFixed(1)} mm em ${peakDate}). ${
        alertaChuva
          ? 'Há previsão de chuva forte (50 mm ou mais em um dia). Isto é uma previsão meteorológica, não um alerta oficial: siga a Defesa Civil (199) e o Cemaden.'
          : 'Sem previsão de chuva forte (50 mm ou mais em um dia) nesta janela.'
      } Fonte: modelo de previsão, não alerta oficial.`,
      resumoEn: `Live model/forecast data (Open-Meteo) at ${atualizadoEmBrt} (Sorocaba/Serra Reservoir): ${Number(
        cur?.temperature_2m ?? 0
      ).toFixed(1)}°C now. For ${janela}, cumulative forecast is ${total14d.toFixed(
        1
      )} mm (peak ${maxDaily.toFixed(1)} mm on ${peakDate}). ${
        alertaChuva
          ? 'Heavy rain forecast (50 mm or more in one day). This is a weather forecast, not an official alert: follow Civil Defense (199) and Cemaden.'
          : 'No heavy rain (50 mm or more in one day) forecast in this window.'
      } Source: forecast model, not an official alert.`,
    };
  } else {
    cards['SAT-02-POWER-AGRO'] = {
      idSatelite: 'SAT-02-POWER-AGRO',
      statusLeitura: 'SEM_LEITURA_ORBITAL_AO_VIVO',
      fonteReal: 'Indisponível no momento',
      atualizadoEmIso,
      atualizadoEmBrt,
      janelaPrevisao: 'Sem janela disponível',
      nivelAlerta: 'INDISPONIVEL',
      valorPrincipal: 'Sem leitura ao vivo',
      resumoPt: `Não sei informar a previsão de chuvas em Sorocaba na data ${atualizadoEmBrt}. A API meteorológica não respondeu.`,
      resumoEn: `Cannot report Sorocaba rainfall forecast at ${atualizadoEmBrt}. Weather API unavailable.`,
    };
  }

  // SAT-03: EMIT (ISS 285 Bandas) — Honestidade estrita (não possui stream contínuo ao vivo)
  const cloudAraxa =
    fcAraxaRes.status === 'fulfilled' ? Number(fcAraxaRes.value?.current?.cloud_cover ?? -1) : -1;
  cards['SAT-03-EMIT-MINERAL'] = {
    idSatelite: 'SAT-03-EMIT-MINERAL',
    statusLeitura: 'SEM_LEITURA_ORBITAL_AO_VIVO',
    fonteReal: 'NASA JPL EMIT (passagem por órbita ISS) + Nuvens Open-Meteo',
    atualizadoEmIso,
    atualizadoEmBrt,
    janelaPrevisao: 'Sob demanda de passagem ISS',
    nivelAlerta: 'INDISPONIVEL',
    valorPrincipal:
      cloudAraxa >= 0 ? `Nuvens agora: ${cloudAraxa}% (Araxá/MG)` : 'Sem leitura orbital ao vivo',
    resumoPt: `Não sei informar o que o espectrômetro EMIT está medindo exatamente em ${atualizadoEmBrt}, pois o sensor da ISS não transmite fluxo contínuo em tempo real para esta coordenada.${
      cloudAraxa >= 0 ? ` Cobertura de nuvens local agora: ${cloudAraxa}%.` : ''
    }`,
    resumoEn: `Cannot report live EMIT spectrometer measurements at ${atualizadoEmBrt}, as the ISS sensor does not stream continuously for this coordinate.${
      cloudAraxa >= 0 ? ` Local cloud cover now: ${cloudAraxa}%.` : ''
    }`,
  };

  // SAT-04: NISAR / Encostas Serra do Mar — Honestidade InSAR + Chuva real 14d
  if (fcSerraMarRes.status === 'fulfilled' && fcSerraMarRes.value?.daily) {
    const rains: number[] = Array.isArray(fcSerraMarRes.value.daily.precipitation_sum)
      ? fcSerraMarRes.value.daily.precipitation_sum.map((v: unknown) => Number(v ?? 0))
      : [];
    const dates: string[] = Array.isArray(fcSerraMarRes.value.daily.time)
      ? fcSerraMarRes.value.daily.time
      : [];
    const total14d = rains.reduce((a, b) => a + b, 0);
    const maxDaily = rains.length ? Math.max(...rains) : 0;
    const janela =
      dates.length >= 2
        ? `${formatDateBr(dates[0])} a ${formatDateBr(dates[dates.length - 1])}`
        : '14 dias';
    const riscoChuva = maxDaily >= 50;

    cards['SAT-04-NISAR-SAR'] = {
      idSatelite: 'SAT-04-NISAR-SAR',
      statusLeitura: 'SEM_LEITURA_ORBITAL_AO_VIVO',
      fonteReal: 'Open-Meteo Chuva 14d (InSAR NISAR sem stream ao vivo)',
      atualizadoEmIso,
      atualizadoEmBrt,
      janelaPrevisao: janela,
      nivelAlerta: riscoChuva ? 'CHUVA_FORTE_PREVISTA' : 'MONITORAMENTO_NOMINAL',
      valorPrincipal: `Chuva 14d: ${total14d.toFixed(1)} mm (InSAR N/D)`,
      serieReal: rains.slice(0, 8).map((v) => Number(v.toFixed(1))),
      resumoPt: `Em ${atualizadoEmBrt}: não sei informar deformação InSAR em tempo real (sem stream público contínuo do NISAR). Porém, a previsão real de chuvas na região (${janela}) soma ${total14d.toFixed(
        1
      )} mm${riscoChuva ? ', com previsão de chuva forte (50 mm ou mais em um dia). Isto é previsão, não alerta oficial: siga a Defesa Civil (199) e o Cemaden.' : '.'}`,
      resumoEn: `At ${atualizadoEmBrt}: live InSAR deformation is unavailable (no continuous NISAR stream). However, real 14-day rainfall forecast (${janela}) totals ${total14d.toFixed(
        1
      )} mm${riscoChuva ? ', with heavy rain forecast (50 mm or more in one day). Forecast only, not an official alert: follow Civil Defense (199) and Cemaden.' : '.'}`,
    };
  } else {
    cards['SAT-04-NISAR-SAR'] = {
      idSatelite: 'SAT-04-NISAR-SAR',
      statusLeitura: 'SEM_LEITURA_ORBITAL_AO_VIVO',
      fonteReal: 'Indisponível no momento',
      atualizadoEmIso,
      atualizadoEmBrt,
      janelaPrevisao: 'Sem janela disponível',
      nivelAlerta: 'INDISPONIVEL',
      valorPrincipal: 'Sem leitura ao vivo',
      resumoPt: `Não sei informar o que está acontecendo neste satélite na data ${atualizadoEmBrt}.`,
      resumoEn: `Cannot report live satellite conditions at ${atualizadoEmBrt}.`,
    };
  }

  // SAT-05: GRACE-FO & Aquífero Guarani — Honestidade GRACE + Chuva/Umidade Solo real
  if (fcGuaraniRes.status === 'fulfilled' && fcGuaraniRes.value?.daily) {
    const cur = fcGuaraniRes.value.current;
    const rains: number[] = Array.isArray(fcGuaraniRes.value.daily.precipitation_sum)
      ? fcGuaraniRes.value.daily.precipitation_sum.map((v: unknown) => Number(v ?? 0))
      : [];
    const dates: string[] = Array.isArray(fcGuaraniRes.value.daily.time)
      ? fcGuaraniRes.value.daily.time
      : [];
    const total14d = rains.reduce((a, b) => a + b, 0);
    const soil = cur?.soil_moisture_0_to_1cm;
    const janela =
      dates.length >= 2
        ? `${formatDateBr(dates[0])} a ${formatDateBr(dates[dates.length - 1])}`
        : '14 dias';

    cards['SAT-05-GRACE-SWOT'] = {
      idSatelite: 'SAT-05-GRACE-SWOT',
      statusLeitura: 'LIVE_REAL',
      fonteReal: 'Open-Meteo Hidrologia/Solo (GRACE-FO mensal c/ latência)',
      atualizadoEmIso,
      atualizadoEmBrt,
      janelaPrevisao: janela,
      nivelAlerta: total14d >= 80 ? 'ATENCAO_HIDRICA' : 'MONITORAMENTO_NOMINAL',
      valorPrincipal: `Chuva 14d: ${total14d.toFixed(1)} mm${
        typeof soil === 'number' ? ` | Solo ${soil.toFixed(2)} m³/m³` : ''
      }`,
      serieReal: rains.slice(0, 8).map((v) => Number(v.toFixed(1))),
      resumoPt: `Em ${atualizadoEmBrt}: o satélite GRACE-FO opera em grade mensal com latência (não informa aquífero ao vivo hoje). Na superfície da Bacia do Guarani, a chuva real prevista (${janela}) é de ${total14d.toFixed(
        1
      )} mm.`,
      resumoEn: `At ${atualizadoEmBrt}: GRACE-FO operates on delayed monthly grids (no live aquifer stream today). Over the Guarani Basin surface, real forecast rain (${janela}) is ${total14d.toFixed(
        1
      )} mm.`,
    };
  } else {
    cards['SAT-05-GRACE-SWOT'] = {
      idSatelite: 'SAT-05-GRACE-SWOT',
      statusLeitura: 'SEM_LEITURA_ORBITAL_AO_VIVO',
      fonteReal: 'Indisponível no momento',
      atualizadoEmIso,
      atualizadoEmBrt,
      janelaPrevisao: 'Sem janela disponível',
      nivelAlerta: 'INDISPONIVEL',
      valorPrincipal: 'Sem leitura ao vivo',
      resumoPt: `Não sei informar o que está acontecendo na Bacia do Guarani na data ${atualizadoEmBrt}.`,
      resumoEn: `Cannot report Guarani Basin conditions at ${atualizadoEmBrt}.`,
    };
  }

  // SAT-06: PACE & Cabo Frio — SST marinha real + Honestidade Clorofila PACE
  if (marineCaboFrioRes.status === 'fulfilled' && marineCaboFrioRes.value?.current) {
    const cur = marineCaboFrioRes.value.current;
    const sst = Number(cur.sea_surface_temperature ?? 0);
    const wave = Number(cur.wave_height ?? 0);
    const waves: number[] = Array.isArray(marineCaboFrioRes.value?.daily?.wave_height_max)
      ? marineCaboFrioRes.value.daily.wave_height_max.map((v: unknown) => Number(v ?? 0))
      : [];

    cards['SAT-06-PACE-OCEAN-SNOW'] = {
      idSatelite: 'SAT-06-PACE-OCEAN-SNOW',
      statusLeitura: 'LIVE_REAL',
      fonteReal: 'Open-Meteo Marine (SST & Ondas Cabo Frio)',
      atualizadoEmIso,
      atualizadoEmBrt,
      janelaPrevisao: 'Próximos 7 dias',
      nivelAlerta: wave >= 2.5 ? 'ATENCAO_HIDRICA' : 'MONITORAMENTO_NOMINAL',
      valorPrincipal: `SST ${sst.toFixed(1)}°C | Ondas ${wave.toFixed(2)} m`,
      serieReal: waves.length >= 4 ? waves : undefined,
      resumoPt: `Dado ao vivo (modelo/previsão Open-Meteo) em ${atualizadoEmBrt} (Cabo Frio/RJ): Temperatura da Superfície do Mar = ${sst.toFixed(
        1
      )}°C e ondas de ${wave.toFixed(
        2
      )} m. (Clorofila-a do PACE não possui stream instantâneo neste momento.)`,
      resumoEn: `Live model/forecast data (Open-Meteo) at ${atualizadoEmBrt} (Cabo Frio/RJ): Sea Surface Temp = ${sst.toFixed(
        1
      )}°C and wave height ${wave.toFixed(
        2
      )} m. (PACE chlorophyll-a has no instantaneous stream right now.)`,
    };
  } else {
    cards['SAT-06-PACE-OCEAN-SNOW'] = {
      idSatelite: 'SAT-06-PACE-OCEAN-SNOW',
      statusLeitura: 'SEM_LEITURA_ORBITAL_AO_VIVO',
      fonteReal: 'Indisponível no momento',
      atualizadoEmIso,
      atualizadoEmBrt,
      janelaPrevisao: 'Sem janela disponível',
      nivelAlerta: 'INDISPONIVEL',
      valorPrincipal: 'Sem leitura ao vivo',
      resumoPt: `Não sei informar o que está acontecendo no oceano em Cabo Frio na data ${atualizadoEmBrt}.`,
      resumoEn: `Cannot report live ocean conditions in Cabo Frio at ${atualizadoEmBrt}.`,
    };
  }

  // D6: cada card declara se o número é de satélite, de modelo/previsão ou se está indisponível.
  for (const card of Object.values(cards)) {
    card.tipoFonte = classificarFonteDado(card.fonteReal, card.statusLeitura);
  }

  return NextResponse.json(
    {
      sucesso: true,
      atualizadoEmIso,
      atualizadoEmBrt,
      cards,
    },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
