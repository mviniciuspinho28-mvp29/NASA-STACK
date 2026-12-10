import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStacSearchBody, parseStacLatest, STAC_EARTH_SEARCH_URL } from '../src/lib/geo/stacSentinel.ts';
import { buildSentinelCard, SENTINEL_CARD_ID, SENTINEL_VIDEO } from '../src/lib/visual/sentinelCard.ts';

const ITEM_REAL = {
  type: 'FeatureCollection',
  features: [
    {
      id: 'S2C_22KHV_20261114_0_L2A',
      collection: 'sentinel-2-l2a',
      properties: {
        datetime: '2026-11-14T13:28:38.726000Z',
        'eo:cloud_cover': 11.262295,
        platform: 'sentinel-2c',
        'grid:code': 'MGRS-22KHV',
      },
      assets: {
        thumbnail: {
          href: 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/22/K/HV/2026/11/S2C_22KHV_20261114_0_L2A/preview.jpg',
        },
      },
      links: [{ rel: 'self', href: 'https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2C_22KHV_20261114_0_L2A' }],
    },
  ],
};

test('buildStacSearchBody pede a cena mais recente, com teto de nuvem, na área pedida', () => {
  const body = buildStacSearchBody({ bbox: [-47.6, -23.6, -47.3, -23.4], maxCloud: 40 });
  assert.deepEqual(body.collections, ['sentinel-2-l2a']);
  assert.deepEqual(body.bbox, [-47.6, -23.6, -47.3, -23.4]);
  assert.equal(body.limit, 1);
  assert.deepEqual(body.sortby, [{ field: 'properties.datetime', direction: 'desc' }]);
  assert.deepEqual(body.query, { 'eo:cloud_cover': { lt: 40 } });
  assert.match(STAC_EARTH_SEARCH_URL, /^https:\/\/earth-search\.aws\.element84\.com\/v1\/search$/);
});

test('parseStacLatest extrai a cena real e recusa resposta vazia ou host estranho (D6)', () => {
  const c = parseStacLatest(ITEM_REAL);
  assert.equal(c.id, 'S2C_22KHV_20261114_0_L2A');
  assert.equal(c.datetime, '2026-11-14T13:28:38.726000Z');
  assert.equal(Math.round(c.cloudCover), 11);
  assert.equal(c.platform, 'Sentinel-2C');
  assert.equal(c.tile, '22KHV');
  assert.match(c.previewUrl, /^https:\/\/sentinel-cogs\.s3\.us-west-2\.amazonaws\.com\//);
  assert.match(c.itemUrl, /\/items\/S2C_22KHV_20261114_0_L2A$/);

  assert.equal(parseStacLatest(null), null);
  assert.equal(parseStacLatest({ features: [] }), null);
  const estranho = structuredClone(ITEM_REAL);
  estranho.features[0].assets.thumbnail.href = 'https://evil.example.com/x.jpg';
  assert.equal(parseStacLatest(estranho), null);
});

test('buildSentinelCard com cena real: data, nuvem, idade e imagem real da cena', () => {
  const cena = parseStacLatest(ITEM_REAL);
  const agora = Date.parse('2026-12-09T12:00:00Z');
  const pt = buildSentinelCard({ sucesso: true, cena }, false, agora);
  assert.equal(pt.id, SENTINEL_CARD_ID);
  assert.equal(pt.reading.status, 'live');
  assert.equal(pt.reading.headline, '14/11/2026');
  assert.equal(pt.reading.detail, 'Nuvem 11,3% • tile 22KHV');
  assert.equal(pt.imageUrl, cena.previewUrl);
  assert.equal(pt.portalUrl, cena.itemUrl);
  assert.equal(pt.videoUrl, SENTINEL_VIDEO.pagina);
  assert.equal(pt.window, 'Cena de 24 dias atrás');
  assert.equal(pt.statusText, 'Imagem real de satélite');
  assert.equal(pt.imageCredit, 'Imagem: contém dados Copernicus Sentinel modificados (2026)');
  const en = buildSentinelCard({ sucesso: true, cena }, true, agora);
  assert.equal(en.reading.headline, '2026-11-14');
  assert.equal(en.reading.detail, 'Cloud 11.3% • tile 22KHV');
  assert.equal(en.imageCredit, 'Image: contains modified Copernicus Sentinel data (2026)');
});

test('buildSentinelCard sem resposta não inventa cena (D6)', () => {
  const c = buildSentinelCard(null, false, 0);
  assert.equal(c.reading.status, 'none');
  assert.equal(c.reading.headline, '—');
  assert.equal(c.imageUrl, SENTINEL_VIDEO.imagem);
  assert.equal(c.alert.label, 'Indisponível');
  assert.equal(c.imageCredit, undefined);
  assert.match(SENTINEL_VIDEO.mp4, /^https:\/\/images-assets\.nasa\.gov\/video\/GSFC_20180319_Everglades_m12770_HLS_NDVI\/.+~medium\.mp4$/);
});
