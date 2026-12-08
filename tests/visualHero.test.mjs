import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getHeroAdaptiveConfig,
  getHeroBentoCards,
  getHeroLiveMetrics,
  getHeroSparkline,
  nasaThumbUrl,
  splitValorPrincipal,
} from '../src/lib/visual/heroConfig.ts';

test('Adaptive config disables heavy motion when prefersReducedMotion is true', () => {
  const cfg = getHeroAdaptiveConfig({ isMobile: false, prefersReducedMotion: true });
  assert.equal(cfg.enableHeavyMotion, false);
  assert.match(cfg.titleClamp, /^clamp\(/);
});

test('Adaptive config disables heavy motion on mobile', () => {
  const cfg = getHeroAdaptiveConfig({ isMobile: true, prefersReducedMotion: false });
  assert.equal(cfg.enableHeavyMotion, false);
});

test('Adaptive config enables full motion on desktop without reduced motion', () => {
  const cfg = getHeroAdaptiveConfig({ isMobile: false, prefersReducedMotion: false });
  assert.equal(cfg.enableHeavyMotion, true);
});

test('Bento cards return 4 bilingual verified capability cards without fabricated metrics', () => {
  const ptCards = getHeroBentoCards(false);
  const enCards = getHeroBentoCards(true);
  assert.equal(ptCards.length, 4);
  assert.equal(enCards.length, 4);
  for (const card of ptCards) {
    assert.ok(card.id && card.title && card.description && card.tag);
  }
});

// ---------------------------------------------------------------------------
// Painel ao vivo da capa (D6: nenhum número inventado exibido como real)
// ---------------------------------------------------------------------------

const LIVE = (id, valorPrincipal, serieReal) => ({
  idSatelite: id,
  statusLeitura: 'LIVE_REAL',
  valorPrincipal,
  serieReal,
});

test('splitValorPrincipal separa manchete e detalhe pelo " | "', () => {
  assert.deepEqual(splitValorPrincipal('SST 23.9°C | Ondas 0.88 m'), {
    headline: 'SST 23.9°C',
    detail: 'Ondas 0.88 m',
  });
  assert.deepEqual(splitValorPrincipal('Nuvens agora: 10%'), {
    headline: 'Nuvens agora: 10%',
    detail: null,
  });
});

test('getHeroLiveMetrics devolve 4 slots e mostra só leituras LIVE_REAL', () => {
  const cards = {
    'SAT-02-POWER-AGRO': LIVE('SAT-02-POWER-AGRO', '21.7°C agora | 102.5 mm (14d)'),
    'SAT-01-MODIS-AOD': LIVE('SAT-01-MODIS-AOD', '0.18 AOD | PM2.5 5.7 µg/m³'),
    'SAT-05-GRACE-SWOT': {
      idSatelite: 'SAT-05-GRACE-SWOT',
      statusLeitura: 'SEM_LEITURA_ORBITAL_AO_VIVO',
      valorPrincipal: 'Chuva 14d: 117.4 mm',
    },
  };
  const m = getHeroLiveMetrics(cards, false);
  assert.equal(m.length, 4);

  const sorocaba = m.find((x) => x.id === 'SAT-02-POWER-AGRO');
  assert.equal(sorocaba.live, true);
  assert.equal(sorocaba.headline, '21.7°C agora');
  assert.equal(sorocaba.detail, '102.5 mm (14d)');

  // Sem LIVE_REAL: nada de número, só travessão honesto.
  const guarani = m.find((x) => x.id === 'SAT-05-GRACE-SWOT');
  assert.equal(guarani.live, false);
  assert.equal(guarani.headline, '—');
  assert.equal(guarani.detail, null);

  // Ausente da API: idem.
  const oceano = m.find((x) => x.id === 'SAT-06-PACE-OCEAN-SNOW');
  assert.equal(oceano.live, false);
  assert.equal(oceano.headline, '—');
});

test('getHeroLiveMetrics é bilíngue nos rótulos', () => {
  const pt = getHeroLiveMetrics({}, false).map((x) => x.label);
  const en = getHeroLiveMetrics({}, true).map((x) => x.label);
  assert.notDeepEqual(pt, en);
  for (const l of [...pt, ...en]) assert.ok(l.length > 0);
});

test('getHeroSparkline usa a série real e devolve null sem dados suficientes', () => {
  assert.equal(getHeroSparkline({}), null);
  assert.equal(
    getHeroSparkline({ 'SAT-02-POWER-AGRO': LIVE('SAT-02-POWER-AGRO', 'x', [1, 2, 3]) }),
    null,
  );

  const s = getHeroSparkline({
    'SAT-02-POWER-AGRO': LIVE('SAT-02-POWER-AGRO', 'x', [4.9, 10.6, 18.2, 5.5]),
  });
  assert.ok(s);
  assert.equal(s.days, 4);
  assert.equal(s.peak, 18.2);
  assert.equal(s.total, 39.2);
  const pts = s.points.split(' ');
  assert.equal(pts.length, 4);
  // Pico no topo (y = 2) e coordenadas dentro do viewBox 100 x 32.
  assert.equal(pts[2].split(',')[1], '2.0');
  for (const p of pts) {
    const [x, y] = p.split(',').map(Number);
    assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 32);
  }
});

test('getHeroSparkline não usa série de leitura que não é LIVE_REAL', () => {
  const s = getHeroSparkline({
    'SAT-02-POWER-AGRO': {
      idSatelite: 'SAT-02-POWER-AGRO',
      statusLeitura: 'SEM_LEITURA_ORBITAL_AO_VIVO',
      valorPrincipal: 'x',
      serieReal: [1, 2, 3, 4, 5],
    },
  });
  assert.equal(s, null);
});

test('nasaThumbUrl troca ~orig por miniatura leve e preserva outras URLs', () => {
  assert.equal(
    nasaThumbUrl('https://images-assets.nasa.gov/image/PIA19339/PIA19339~orig.jpg'),
    'https://images-assets.nasa.gov/image/PIA19339/PIA19339~small.jpg',
  );
  assert.equal(
    nasaThumbUrl('https://images-assets.nasa.gov/image/PIA19339/PIA19339~orig.jpg', 'medium'),
    'https://images-assets.nasa.gov/image/PIA19339/PIA19339~medium.jpg',
  );
  assert.equal(nasaThumbUrl('/textures/earth-night.jpg'), '/textures/earth-night.jpg');
});
