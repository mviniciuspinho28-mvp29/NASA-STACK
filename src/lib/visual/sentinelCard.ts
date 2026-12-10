/**
 * Carta SENTINEL-2 da capa (Fase B do Radar 11, 09/12/2026): a cena Sentinel-2 mais recente sobre
 * Sorocaba, buscada via STAC aberto, no MESMO formato das cartas orbitais (OrbitalDeckCard).
 * Imagem da carta = prévia real da cena. Sem resposta, nada é inventado (D6).
 * Autocontido (só imports de tipo) para rodar direto no `node --test`.
 */
import type { OrbitalDeckCard } from './orbitalDeck';
import type { StacCena } from '../geo/stacSentinel';

export const SENTINEL_CARD_ID = 'MVP29-SENTINEL-2';

const VIDEO_ID = 'GSFC_20180319_Everglades_m12770_HLS_NDVI';
/** Vídeo oficial NASA (GSFC): "Harmonized Landsat 8 and Sentinel-2 Data: Everglades". */
export const SENTINEL_VIDEO = {
  pagina: `https://images.nasa.gov/details/${VIDEO_ID}`,
  mp4: `https://images-assets.nasa.gov/video/${VIDEO_ID}/${VIDEO_ID}~medium.mp4`,
  imagem: `https://images-assets.nasa.gov/video/${VIDEO_ID}/${VIDEO_ID}~small_2.jpg`,
  titulo: 'NASA GSFC • Harmonized Landsat 8 and Sentinel-2 Data',
};

export interface SentinelApiResponse {
  sucesso?: boolean;
  cena?: StacCena | null;
}

const DIA_MS = 86_400_000;

export function buildSentinelCard(resp: SentinelApiResponse | null, isEn: boolean, agoraMs: number): OrbitalDeckCard {
  const cena = resp?.sucesso ? resp.cena ?? null : null;

  const base = {
    id: SENTINEL_CARD_ID,
    tela: 'SENTINEL-2',
    title: isEn ? 'Sentinel-2 • Latest real scene (Copernicus/ESA)' : 'Sentinel-2 • Cena real mais recente (Copernicus/ESA)',
    region: isEn ? 'Sorocaba (SP), Brazil' : 'Sorocaba (SP), Brasil',
    variable: isEn ? 'True color • 10 m optical' : 'Cor verdadeira • óptico 10 m',
    unit: isEn ? 'scene' : 'cena',
    resolution: isEn ? '~5 days revisit' : 'Revisita ~5 dias',
    coords: '23.50° S, 47.45° W',
    videoUrl: SENTINEL_VIDEO.pagina,
    statusText: isEn ? 'Real satellite image' : 'Imagem real de satélite',
    fullCtaText: isEn ? 'Open STAC scene' : 'Abrir cena STAC',
  };

  if (!cena) {
    return {
      ...base,
      imageUrl: SENTINEL_VIDEO.imagem,
      thumbUrl: SENTINEL_VIDEO.imagem,
      portalUrl: 'https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a',
      source: 'Copernicus Sentinel-2 • STAC Earth Search',
      updatedAt: null,
      reading: { status: 'none', headline: '—', detail: null },
      sparkline: null,
      window: null,
      alert: { label: isEn ? 'Unavailable' : 'Indisponível', tone: 'muted' },
    };
  }

  const iso = cena.datetime.slice(0, 10);
  const [a, m, d] = iso.split('-');
  const nuvem = cena.cloudCover === null ? null : cena.cloudCover.toFixed(1);
  const nuvemTxt = nuvem === null ? null : isEn ? `Cloud ${nuvem}%` : `Nuvem ${nuvem.replace('.', ',')}%`;
  const detail = [nuvemTxt, cena.tile ? `tile ${cena.tile}` : null].filter(Boolean).join(' • ') || null;
  const dias = Math.max(0, Math.floor((agoraMs - Date.parse(cena.datetime)) / DIA_MS));

  return {
    ...base,
    imageUrl: cena.previewUrl,
    thumbUrl: cena.previewUrl,
    portalUrl: cena.itemUrl,
    source: `Copernicus ${cena.platform} L2A • STAC Earth Search (Element 84)`,
    updatedAt: `${cena.platform} • ${isEn ? iso : `${d}/${m}/${a}`}`,
    reading: { status: 'live', headline: isEn ? iso : `${d}/${m}/${a}`, detail },
    sparkline: null,
    window: isEn ? `Scene from ${dias} days ago` : `Cena de ${dias} dias atrás`,
    // Atribuição exigida pela licença de dados Copernicus.
    imageCredit: isEn
      ? `Image: contains modified Copernicus Sentinel data (${a})`
      : `Imagem: contém dados Copernicus Sentinel modificados (${a})`,
    alert: { label: isEn ? 'Real scene' : 'Cena real', tone: 'ok' },
  };
}
