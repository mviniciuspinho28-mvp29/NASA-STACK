import test from 'node:test';
import assert from 'node:assert/strict';
import { buildOrbitalDeck, wrapDeckIndex } from '../src/lib/visual/orbitalDeck.ts';

const SAT = (n, id, img = `https://images-assets.nasa.gov/image/X${n}/X${n}~orig.jpg`) => ({
  idSatelite: id,
  numeroTela: `TELA 0${n}`,
  nomeSateliteMissao: `Missão ${n}`,
  regiaoMonitorada: `Região ${n}`,
  variavelMedida: `Variável ${n}`,
  unidade: 'mm',
  resolucaoTemporal: 'Mensal (30d)',
  coordenadas: '0°, 0°',
  imagemSateliteGratuitaNasa: img,
  portalSateliteReferenciaUrl: 'https://worldview.earthdata.nasa.gov/',
  videoSateliteReferenciaUrl: 'https://svs.gsfc.nasa.gov/1',
});

const telas = [SAT(1, 'A'), SAT(2, 'B'), SAT(3, 'C')];

test('buildOrbitalDeck cria uma carta por satélite, na mesma ordem', () => {
  const deck = buildOrbitalDeck(telas, {}, false);
  assert.deepEqual(
    deck.map((c) => c.id),
    ['A', 'B', 'C'],
  );
  assert.equal(deck[0].tela, 'TELA 01');
  assert.equal(deck[0].title, 'Missão 1');
});

test('carta usa miniaturas leves da NASA (medium e small) a partir do ~orig', () => {
  const [c] = buildOrbitalDeck(telas, {}, false);
  assert.match(c.imageUrl, /~medium\.jpg$/);
  assert.match(c.thumbUrl, /~small\.jpg$/);
});

test('leitura LIVE_REAL vira status live com manchete e detalhe', () => {
  const deck = buildOrbitalDeck(
    telas,
    {
      A: {
        statusLeitura: 'LIVE_REAL',
        valorPrincipal: '21.7°C agora | 102.5 mm (14d)',
        fonteReal: 'Open-Meteo',
        janelaPrevisao: '08/12 a 21/12',
        nivelAlerta: 'MONITORAMENTO_NOMINAL',
        atualizadoEmBrt: '08/12/2026, 20:58:01 BRT',
        serieReal: [1, 2, 3, 4],
      },
    },
    false,
  );
  const a = deck[0];
  assert.equal(a.reading.status, 'live');
  assert.equal(a.reading.headline, '21.7°C agora');
  assert.equal(a.reading.detail, '102.5 mm (14d)');
  assert.equal(a.source, 'Open-Meteo');
  assert.equal(a.window, '08/12 a 21/12');
  assert.equal(a.alert.tone, 'ok');
  assert.ok(a.sparkline);
  assert.equal(a.sparkline.points.split(' ').length, 4);
});

test('leitura sem stream orbital vira status partial (valor real, rótulo honesto)', () => {
  const deck = buildOrbitalDeck(
    telas,
    {
      B: {
        statusLeitura: 'SEM_LEITURA_ORBITAL_AO_VIVO',
        valorPrincipal: 'Nuvens agora: 10% (Araxá/MG)',
        fonteReal: 'Open-Meteo',
        janelaPrevisao: 'Sob demanda',
        nivelAlerta: 'INDISPONIVEL',
        atualizadoEmBrt: 'x',
      },
    },
    false,
  );
  const b = deck[1];
  assert.equal(b.reading.status, 'partial');
  assert.equal(b.reading.headline, 'Nuvens agora: 10% (Araxá/MG)');
  assert.equal(b.alert.tone, 'muted');
  assert.equal(b.sparkline, null);
});

test('sem dado da API: status none, travessão, sem gráfico (D6)', () => {
  const c = buildOrbitalDeck(telas, {}, true)[2];
  assert.equal(c.reading.status, 'none');
  assert.equal(c.reading.headline, '—');
  assert.equal(c.reading.detail, null);
  assert.equal(c.sparkline, null);
  assert.equal(c.source, null);
  assert.equal(c.alert.label, 'Unavailable');
});

test('rótulos de alerta são bilíngues e com tom correto', () => {
  const mk = (nivelAlerta) =>
    buildOrbitalDeck(
      [SAT(1, 'A')],
      { A: { statusLeitura: 'LIVE_REAL', valorPrincipal: 'x', fonteReal: 'f', janelaPrevisao: 'j', nivelAlerta, atualizadoEmBrt: 't' } },
      false,
    )[0].alert;
  assert.deepEqual(mk('CHUVA_FORTE_PREVISTA'), { label: 'Chuva forte prevista', tone: 'danger' });
  assert.deepEqual(mk('ATENCAO_HIDRICA'), { label: 'Atenção hídrica', tone: 'warn' });
  assert.deepEqual(mk('MONITORAMENTO_NOMINAL'), { label: 'Nominal', tone: 'ok' });
});

test('wrapDeckIndex dá a volta nas duas direções', () => {
  assert.equal(wrapDeckIndex(0, 7, 1), 1);
  assert.equal(wrapDeckIndex(6, 7, 1), 0);
  assert.equal(wrapDeckIndex(0, 7, -1), 6);
  assert.equal(wrapDeckIndex(3, 0, 1), 0);
});
