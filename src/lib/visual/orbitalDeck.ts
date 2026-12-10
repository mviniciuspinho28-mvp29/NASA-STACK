/**
 * Baralho de Cartas Orbitais (capa do PROD-002).
 * Camada de dados pura (D3): transforma as 6 telas de satélite + leituras da
 * API /api/nasa-live-cards no modelo de cada carta. Nada é inventado (D6):
 * sem leitura, a carta mostra travessão e "indisponível".
 *
 * Arquivo autocontido (sem imports) para rodar direto no `node --test`.
 */

export interface DeckSatInput {
  idSatelite: string;
  numeroTela: string;
  nomeSateliteMissao: string;
  regiaoMonitorada: string;
  variavelMedida: string;
  unidade: string;
  resolucaoTemporal: string;
  coordenadas: string;
  imagemSateliteGratuitaNasa: string;
  portalSateliteReferenciaUrl: string;
  videoSateliteReferenciaUrl: string;
}

export interface DeckLiveInput {
  statusLeitura: string;
  valorPrincipal: string;
  fonteReal: string;
  janelaPrevisao: string;
  nivelAlerta: string;
  atualizadoEmBrt: string;
  serieReal?: number[];
}

export type DeckReadingStatus = 'live' | 'partial' | 'none';
export type DeckAlertTone = 'ok' | 'warn' | 'danger' | 'muted';

export interface OrbitalDeckCard {
  id: string;
  tela: string;
  title: string;
  region: string;
  variable: string;
  unit: string;
  resolution: string;
  coords: string;
  imageUrl: string;
  thumbUrl: string;
  portalUrl: string;
  videoUrl: string;
  reading: { status: DeckReadingStatus; headline: string; detail: string | null };
  sparkline: { points: string; n: number; min: number; max: number } | null;
  window: string | null;
  source: string | null;
  updatedAt: string | null;
  alert: { label: string; tone: DeckAlertTone };
  /** Texto próprio do selo de leitura (ex.: carta Mann-Kendall). */
  statusText?: string;
  /** Texto próprio do botão 'Tela completa'. */
  fullCtaText?: string;
  /** Crédito da imagem quando não é NASA (ex.: Copernicus). Ausente = 'Imagem: NASA • domínio público'. */
  imageCredit?: string;
  /** Série real da API (para a faixa de IA ler a tendência). Ausente = sem série. */
  serie?: number[];
}

const NO_READING = '—';

const ALERTS: Record<string, { pt: string; en: string; tone: DeckAlertTone }> = {
  CHUVA_FORTE_PREVISTA: { pt: 'Chuva forte prevista', en: 'Heavy rain forecast', tone: 'danger' },
  ATENCAO_HIDRICA: { pt: 'Atenção hídrica', en: 'Water alert', tone: 'warn' },
  MONITORAMENTO_NOMINAL: { pt: 'Nominal', en: 'Nominal', tone: 'ok' },
};

function thumb(url: string, variant: 'small' | 'medium'): string {
  return url.replace(/~orig\.jpg$/, `~${variant}.jpg`);
}

function split(valor: string): { headline: string; detail: string | null } {
  const [headline, ...rest] = valor.split(' | ');
  const detail = rest.join(' | ').trim();
  return { headline: headline.trim(), detail: detail || null };
}

function sparkline(serie: number[] | undefined): OrbitalDeckCard['sparkline'] {
  if (!serie || serie.length < 4) return null;
  const min = Math.min(...serie);
  const max = Math.max(...serie);
  const range = max - min || 1;
  const points = serie
    .map((v, i) => {
      const x = (i / (serie.length - 1)) * 100;
      const y = 2 + (1 - (v - min) / range) * 28;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return { points, n: serie.length, min, max };
}

export function buildOrbitalDeck(
  telas: DeckSatInput[],
  liveCards: Record<string, DeckLiveInput | undefined>,
  isEn: boolean,
): OrbitalDeckCard[] {
  return telas.map((sat) => {
    const live = liveCards[sat.idSatelite];
    const hasValue = Boolean(live?.valorPrincipal?.trim());

    let reading: OrbitalDeckCard['reading'] = { status: 'none', headline: NO_READING, detail: null };
    if (live && hasValue) {
      const { headline, detail } = split(live.valorPrincipal);
      reading = {
        status: live.statusLeitura === 'LIVE_REAL' ? 'live' : 'partial',
        headline,
        detail,
      };
    }

    const alertDef = live ? ALERTS[live.nivelAlerta] : undefined;
    const alert = alertDef
      ? { label: isEn ? alertDef.en : alertDef.pt, tone: alertDef.tone }
      : { label: isEn ? 'Unavailable' : 'Indisponível', tone: 'muted' as const };

    return {
      id: sat.idSatelite,
      tela: sat.numeroTela,
      title: sat.nomeSateliteMissao,
      region: sat.regiaoMonitorada,
      variable: sat.variavelMedida,
      unit: sat.unidade,
      resolution: sat.resolucaoTemporal,
      coords: sat.coordenadas,
      imageUrl: thumb(sat.imagemSateliteGratuitaNasa, 'medium'),
      thumbUrl: thumb(sat.imagemSateliteGratuitaNasa, 'small'),
      portalUrl: sat.portalSateliteReferenciaUrl,
      videoUrl: sat.videoSateliteReferenciaUrl,
      reading,
      sparkline: live ? sparkline(live.serieReal) : null,
      serie: live?.serieReal,
      window: live?.janelaPrevisao || null,
      source: live?.fonteReal || null,
      updatedAt: live?.atualizadoEmBrt || null,
      alert,
    };
  });
}

/** Índice circular do baralho (step +1 = próxima carta, -1 = anterior). */
export function wrapDeckIndex(current: number, total: number, step: number): number {
  if (total <= 0) return 0;
  return (((current + step) % total) + total) % total;
}
