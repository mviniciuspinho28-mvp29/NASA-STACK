/**
 * Fase B do Radar 11 (09/12/2026): busca STAC aberta (Earth Search / Element 84, sem chave) da cena
 * Sentinel-2 L2A mais recente sobre uma área. Camada de dados pura (D3), autocontida para o `node --test`.
 * Só aceita prévia hospedada no bucket oficial aberto do Sentinel-2 na AWS; o resto é recusado (D6).
 */

export const STAC_EARTH_SEARCH_URL = 'https://earth-search.aws.element84.com/v1/search';
export const STAC_PREVIEW_HOST = 'sentinel-cogs.s3.us-west-2.amazonaws.com';

export interface StacSearchInput {
  bbox: [number, number, number, number];
  maxCloud: number;
  collection?: string;
}

export interface StacCena {
  id: string;
  datetime: string;
  cloudCover: number | null;
  platform: string;
  tile: string | null;
  previewUrl: string;
  itemUrl: string;
}

export function buildStacSearchBody({ bbox, maxCloud, collection = 'sentinel-2-l2a' }: StacSearchInput) {
  return {
    collections: [collection],
    bbox,
    limit: 1,
    sortby: [{ field: 'properties.datetime', direction: 'desc' }],
    query: { 'eo:cloud_cover': { lt: maxCloud } },
  };
}

function plataforma(raw: unknown): string {
  const s = typeof raw === 'string' ? raw : '';
  const m = /^sentinel-(\d)([a-z])$/i.exec(s);
  return m ? `Sentinel-${m[1]}${m[2].toUpperCase()}` : s || 'Sentinel-2';
}

function hostOk(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname === STAC_PREVIEW_HOST;
  } catch {
    return false;
  }
}

type StacFeature = {
  id?: unknown;
  properties?: Record<string, unknown>;
  assets?: Record<string, { href?: unknown } | undefined>;
  links?: { rel?: unknown; href?: unknown }[];
};

export function parseStacLatest(json: unknown): StacCena | null {
  const features = (json as { features?: unknown } | null)?.features;
  if (!Array.isArray(features) || features.length === 0) return null;
  const f = features[0] as StacFeature;
  const props = f.properties ?? {};
  const datetime = props.datetime;
  const preview = f.assets?.thumbnail?.href;
  if (typeof f.id !== 'string' || typeof datetime !== 'string' || !hostOk(preview)) return null;

  const self = f.links?.find((l) => l.rel === 'self')?.href;
  const cloud = props['eo:cloud_cover'];
  const grid = props['grid:code'];
  return {
    id: f.id,
    datetime,
    cloudCover: typeof cloud === 'number' ? cloud : null,
    platform: plataforma(props.platform),
    tile: typeof grid === 'string' ? grid.replace(/^MGRS-/, '') : null,
    previewUrl: preview,
    itemUrl: typeof self === 'string' ? self : `https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/${f.id}`,
  };
}
