import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMannKendallCard, MANN_KENDALL_CARD_ID } from '../src/lib/visual/mannKendallCard.ts';

const serie = Array.from({ length: 45 }, (_, i) => ({ ano: 1981 + i, valor: 19.5 + i * 0.035 }));
const resp = {
  sucesso: true,
  origem: 'NASA_POWER_TEMPORAL_MONTHLY_LIVE',
  fonteUrl: 'https://power.larc.nasa.gov/api/temporal/monthly/point?parameters=T2M',
  parametros: { lat: -23.5, lon: -47.61, parameter: 'T2M', unidade: '°C', inicio: 1981, fim: 2025 },
  estatistica: { n: 45, tau: 0.504, pValue: 0.000001, senSlope: 0.035524, significant: true, direction: 'ASCENDENTE' },
  serieAnual: serie,
};

test('carta Mann-Kendall usa o mesmo formato de carta orbital, com dados reais', () => {
  const c = buildMannKendallCard(resp, false);
  assert.equal(c.id, MANN_KENDALL_CARD_ID);
  assert.equal(c.reading.status, 'live');
  assert.match(c.reading.headline, /^\+0,036 °C\/ano$/);
  assert.match(c.reading.detail ?? '', /p < 0,0001/);
  assert.equal(c.sparkline?.n, 45);
  assert.match(c.window ?? '', /45 anos \(1981–2025\)/);
  assert.equal(c.alert.tone, 'warn');
  assert.match(c.alert.label, /Significativa/);
  assert.match(c.portalUrl, /^https:\/\/power\.larc\.nasa\.gov\//);
  assert.match(c.videoUrl, /^https:\/\/images\.nasa\.gov\/details\//);
});

test('em inglês usa ponto decimal', () => {
  const c = buildMannKendallCard(resp, true);
  assert.match(c.reading.headline, /^\+0\.036 °C\/yr$/);
});

test('tendência não significativa não vira alerta', () => {
  const c = buildMannKendallCard({ ...resp, estatistica: { ...resp.estatistica, significant: false, pValue: 0.4 } }, false);
  assert.equal(c.alert.tone, 'muted');
  assert.match(c.alert.label, /Não significativa/);
});

test('sem resposta da API a carta mostra travessão, nunca número inventado (D6)', () => {
  for (const r of [null, { sucesso: false }]) {
    const c = buildMannKendallCard(r, false);
    assert.equal(c.reading.status, 'none');
    assert.equal(c.reading.headline, '—');
    assert.equal(c.sparkline, null);
    assert.match(c.alert.label, /Indispon/);
  }
});
