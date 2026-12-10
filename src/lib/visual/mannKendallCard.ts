/**
 * Carta Mann-Kendall da capa (ordem do Comandante, 09/12/2026): o motor estatístico vira mais uma carta do
 * carrossel, no MESMO formato das cartas orbitais (OrbitalDeckCard), para usar o mesmo layout.
 * Camada de dados pura (D3). Sem resposta da API, nada é inventado (D6).
 * Arquivo autocontido (só import de tipo) para rodar direto no `node --test`.
 */
import type { OrbitalDeckCard } from './orbitalDeck';

export const MANN_KENDALL_CARD_ID = 'MVP29-MANN-KENDALL';

const VIDEO_ID = 'GSFC_20190209_Temp_m13142_4th';
/** Vídeo oficial NASA (GSFC): "2018 Was the Fourth Hottest Year on Record". */
export const MANN_KENDALL_VIDEO = {
  pagina: `https://images.nasa.gov/details/${VIDEO_ID}`,
  mp4: `https://images-assets.nasa.gov/video/${VIDEO_ID}/${VIDEO_ID}~medium.mp4`,
  imagem: `https://images-assets.nasa.gov/video/${VIDEO_ID}/${VIDEO_ID}~small_2.jpg`,
  titulo: 'NASA GSFC • 2018 Was the Fourth Hottest Year on Record',
};

export interface MannKendallApiResponse {
  sucesso?: boolean;
  fonteUrl?: string;
  parametros?: { parameter?: string; unidade?: string; inicio?: number; fim?: number };
  estatistica?: { n?: number; tau?: number; pValue?: number; senSlope?: number; significant?: boolean; direction?: string };
  serieAnual?: { ano: number; valor: number }[];
}

const NADA = '—';

function num(v: number, casas: number, isEn: boolean): string {
  const s = v.toFixed(casas);
  return isEn ? s : s.replace('.', ',');
}

function sparkline(valores: number[]): OrbitalDeckCard['sparkline'] {
  if (valores.length < 4) return null;
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const range = max - min || 1;
  const points = valores
    .map((v, i) => `${((i / (valores.length - 1)) * 100).toFixed(1)},${(2 + (1 - (v - min) / range) * 28).toFixed(1)}`)
    .join(' ');
  return { points, n: valores.length, min, max };
}

export function buildMannKendallCard(resp: MannKendallApiResponse | null, isEn: boolean): OrbitalDeckCard {
  const ok = Boolean(resp?.sucesso && resp.estatistica && resp.serieAnual?.length);
  const est = resp?.estatistica ?? {};
  const par = resp?.parametros ?? {};
  const unidade = par.unidade ?? '°C';
  const inicio = par.inicio ?? 1981;
  const fim = par.fim ?? 2025;

  const base = {
    id: MANN_KENDALL_CARD_ID,
    tela: 'MANN-KENDALL',
    title: isEn ? 'Mann-Kendall • Real climate trend (NASA POWER)' : 'Mann-Kendall • Tendência climática real (NASA POWER)',
    region: isEn ? 'Sorocaba / Araçoiaba (SP), Brazil' : 'Sorocaba / Araçoiaba (SP), Brasil',
    variable: isEn ? '2 m air temperature • annual mean' : 'Temperatura do ar a 2 m • média anual',
    unit: `${unidade}/${isEn ? 'yr' : 'ano'}`,
    resolution: isEn ? 'Annual (NASA POWER monthly)' : 'Anual (NASA POWER mensal)',
    coords: '23.50° S, 47.61° W',
    imageUrl: MANN_KENDALL_VIDEO.imagem,
    thumbUrl: MANN_KENDALL_VIDEO.imagem,
    portalUrl: resp?.fonteUrl || 'https://power.larc.nasa.gov/',
    videoUrl: MANN_KENDALL_VIDEO.pagina,
    source: 'NASA POWER (power.larc.nasa.gov) • Mann-Kendall + Theil-Sen',
    updatedAt: null,
    statusText: isEn ? 'Real historical series' : 'Série histórica real',
    fullCtaText: isEn ? 'NASA POWER data' : 'Dados NASA POWER',
  };

  if (!ok) {
    return {
      ...base,
      reading: { status: 'none', headline: NADA, detail: null },
      sparkline: null,
      window: null,
      alert: { label: isEn ? 'Unavailable' : 'Indisponível', tone: 'muted' },
    };
  }

  const sen = est.senSlope ?? 0;
  const p = est.pValue ?? 1;
  const pTxt = p < 0.0001 ? `p < ${num(0.0001, 4, isEn)}` : `p = ${num(p, 4, isEn)}`;
  const sinal = sen >= 0 ? '+' : '−';
  const anos = (resp!.serieAnual ?? []).length;
  const subindo = (est.direction ?? '').toUpperCase().startsWith('ASC');

  return {
    ...base,
    reading: {
      status: 'live',
      headline: `${sinal}${num(Math.abs(sen), 3, isEn)} ${unidade}/${isEn ? 'yr' : 'ano'}`,
      detail: `${pTxt} • τ ${num(est.tau ?? 0, 2, isEn)}`,
    },
    sparkline: sparkline((resp!.serieAnual ?? []).map((s) => s.valor)),
    window: isEn ? `${anos} years (${inicio}–${fim})` : `${anos} anos (${inicio}–${fim})`,
    updatedAt: `NASA POWER ${inicio}–${fim}`,
    alert: est.significant
      ? {
          label: isEn
            ? `Significant (${subindo ? 'rising' : 'falling'})`
            : `Significativa (${subindo ? 'subindo' : 'descendo'})`,
          tone: 'warn',
        }
      : { label: isEn ? 'Not significant' : 'Não significativa', tone: 'muted' },
  };
}
