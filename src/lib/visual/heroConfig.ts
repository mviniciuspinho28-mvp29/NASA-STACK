export interface HeroAdaptiveInput {
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

export interface HeroAdaptiveConfig {
  enableHeavyMotion: boolean;
  titleClamp: string;
  subtitleClamp: string;
}

export interface HeroBentoCard {
  id: string;
  tag: string;
  title: string;
  description: string;
  accent: 'cyan' | 'emerald' | 'amber' | 'sky';
  targetTab:
    | 'canal_global_capa'
    | 'globo_capa'
    | 'central_ao_vivo'
    | 'painel_seguranca';
}

/**
 * Calcula a configuração adaptativa de performance e tipografia fluida (clamp)
 * respeitando dispositivos móveis e preferências de acessibilidade.
 */
export function getHeroAdaptiveConfig({
  isMobile,
  prefersReducedMotion,
}: HeroAdaptiveInput): HeroAdaptiveConfig {
  return {
    enableHeavyMotion: !isMobile && !prefersReducedMotion,
    titleClamp: 'clamp(2.15rem, 4.8vw, 4.5rem)',
    subtitleClamp: 'clamp(0.95rem, 1.3vw, 1.125rem)',
  };
}

/**
 * Retorna os 4 cards modulares do Bento Grid com capacidades reais do PROD-002 (Regra D6).
 */
export function getHeroBentoCards(isEn: boolean): HeroBentoCard[] {
  return [
    {
      id: 'bento-orbits',
      tag: isEn ? '06 LIVE STREAMS' : '06 ÓRBITAS AO VIVO',
      title: isEn ? 'Multi-Satellite NASA Grid' : 'Grade Multi-Satélite NASA',
      description: isEn
        ? 'MODIS, POWER, EMIT, NISAR, GRACE-FO and PACE with public-domain video and real-time telemetry.'
        : 'MODIS, POWER, EMIT, NISAR, GRACE-FO e PACE com vídeo em domínio público e telemetria real.',
      accent: 'cyan',
      targetTab: 'canal_global_capa',
    },
    {
      id: 'bento-globe',
      tag: isEn ? 'WEBGL 3D + SGP4' : 'GLOBO 3D WEBGL + SGP4',
      title: isEn ? 'Real-Time Orbital Twin' : 'Gêmeo Orbital em Tempo Real',
      description: isEn
        ? 'Interactive Three.js Earth with CelesTrak SGP4 orbits, real solar terminator and NASA GIBS layers.'
        : 'Terra interativa em Three.js com órbitas CelesTrak SGP4, posição solar real e camadas NASA GIBS.',
      accent: 'sky',
      targetTab: 'globo_capa',
    },
    {
      id: 'bento-stats',
      tag: isEn ? 'STATISTICAL RIGOR' : 'RIGOR ESTATÍSTICO',
      title: isEn ? 'Mann-Kendall (p < 0.05)' : 'Mann-Kendall (p < 0,05)',
      description: isEn
        ? 'Non-parametric trend detection and Sen slope over NASA POWER series — zero fabricated numbers.'
        : 'Detecção não-paramétrica de tendência e inclinação de Sen sobre séries NASA POWER — zero dado inventado.',
      accent: 'emerald',
      targetTab: 'central_ao_vivo',
    },
    {
      id: 'bento-security',
      tag: isEn ? '7-LAYER DEFENSE' : 'DEFESA 7 CAMADAS',
      title: isEn ? 'MVP Security Pioneer' : 'MVP Security Pioneer',
      description: isEn
        ? 'HSTS preload, IP sliding-window rate limiter, zero client API keys and LGPD audit trail.'
        : 'HSTS preload, rate limiter por IP, zero chaves no cliente e trilha auditável LGPD.',
      accent: 'amber',
      targetTab: 'painel_seguranca',
    },
  ];
}

// ---------------------------------------------------------------------------
// Painel ao vivo da capa (D3: dados separados da tela • D6: nada inventado)
// ---------------------------------------------------------------------------

/** Subconjunto de LiveCardTelemetry de que a capa precisa (mantém a lib pura). */
export interface HeroLiveSource {
  idSatelite: string;
  statusLeitura: string;
  valorPrincipal: string;
  serieReal?: number[];
}

export interface HeroLiveMetric {
  id: string;
  label: string;
  headline: string;
  detail: string | null;
  live: boolean;
}

export interface HeroSparkline {
  points: string;
  days: number;
  peak: number;
  total: number;
}

const HERO_METRIC_SLOTS: ReadonlyArray<{ id: string; pt: string; en: string }> = [
  { id: 'SAT-02-POWER-AGRO', pt: 'Sorocaba/SP', en: 'Sorocaba, Brazil' },
  { id: 'SAT-01-MODIS-AOD', pt: 'Aerossóis • Amazônia', en: 'Aerosols • Amazon' },
  { id: 'SAT-05-GRACE-SWOT', pt: 'Bacia do Guarani', en: 'Guarani Basin' },
  { id: 'SAT-06-PACE-OCEAN-SNOW', pt: 'Oceano • Cabo Frio/RJ', en: 'Ocean • Cabo Frio' },
];

const SPARKLINE_SOURCE_ID = 'SAT-02-POWER-AGRO';
const NO_READING = '—';

function isLive(card: HeroLiveSource | undefined): card is HeroLiveSource {
  return Boolean(card && card.statusLeitura === 'LIVE_REAL' && card.valorPrincipal?.trim());
}

/** "SST 23.9°C | Ondas 0.88 m" -> { headline: "SST 23.9°C", detail: "Ondas 0.88 m" } */
export function splitValorPrincipal(valor: string): { headline: string; detail: string | null } {
  const [headline, ...rest] = valor.split(' | ');
  const detail = rest.join(' | ').trim();
  return { headline: headline.trim(), detail: detail || null };
}

/**
 * 4 métricas do painel ao vivo da capa. Só exibe número quando a API marcou
 * a leitura como LIVE_REAL; caso contrário devolve travessão (honestidade D6).
 */
export function getHeroLiveMetrics(
  cards: Record<string, HeroLiveSource | undefined>,
  isEn: boolean,
): HeroLiveMetric[] {
  return HERO_METRIC_SLOTS.map((slot) => {
    const card = cards[slot.id];
    const label = isEn ? slot.en : slot.pt;
    if (!isLive(card)) {
      return { id: slot.id, label, headline: NO_READING, detail: null, live: false };
    }
    const { headline, detail } = splitValorPrincipal(card.valorPrincipal);
    return { id: slot.id, label, headline, detail, live: true };
  });
}

/**
 * Mini-gráfico da chuva diária prevista em Sorocaba (série real da API),
 * normalizado para um viewBox 100 x 32. Null quando não há série real.
 */
export function getHeroSparkline(
  cards: Record<string, HeroLiveSource | undefined>,
): HeroSparkline | null {
  const card = cards[SPARKLINE_SOURCE_ID];
  if (!isLive(card) || !card.serieReal || card.serieReal.length < 4) return null;

  const serie = card.serieReal;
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

  const total = Math.round(serie.reduce((a, b) => a + b, 0) * 10) / 10;
  return { points, days: serie.length, peak: max, total };
}

/** Troca a imagem original (vários MB) pela miniatura oficial da NASA Images API. */
export function nasaThumbUrl(url: string, variant: 'small' | 'medium' = 'small'): string {
  return url.replace(/~orig\.jpg$/, `~${variant}.jpg`);
}
