import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildIaTicker,
  tendenciaSerie,
  iaTickerFromDeckCard,
  iaTickerFromLive,
  iaTickerResumoDeck,
  iaTickerComando,
} from '../src/lib/visual/iaTicker.ts';

// Faixa de IA por card (ordem do Comandante 10/12): a IA "traduz" o dado real de cada card.
// Regra D6: nenhuma frase pode conter número que não veio do dado.

const texto = (msgs) => msgs.map((m) => m.text).join(' | ');

test('carregando: só avisa que está consultando, sem número', () => {
  const msgs = buildIaTicker({ status: 'loading' }, false);
  assert.equal(msgs.length, 1);
  assert.match(msgs[0].text, /consultando/i);
  assert.doesNotMatch(msgs[0].text, /\d/);
});

test('sem leitura: diz "não sei" e não inventa número (D6)', () => {
  const msgs = buildIaTicker(
    { status: 'none', region: 'Bacia do Guarani', headline: '—', source: null },
    false,
  );
  assert.match(texto(msgs), /não sei/i);
  assert.doesNotMatch(texto(msgs).replace(/D6/g, ''), /\d/);
  assert.ok(msgs.every((m) => m.tone === 'muted'));
});

test('sem leitura em inglês: "I don\'t know"', () => {
  const msgs = buildIaTicker({ status: 'none' }, true);
  assert.match(texto(msgs), /don't know/i);
});

test('leitura ao vivo: repete exatamente o valor da fonte, a região e a fonte', () => {
  const msgs = buildIaTicker(
    {
      status: 'live',
      region: 'Sorocaba/SP',
      variable: 'Chuva diária',
      headline: '12.4 mm',
      detail: 'Pico 30.1 mm',
      alertTone: 'ok',
      alertLabel: 'Nominal',
      source: 'NASA POWER',
      window: 'Próximos 14 dias',
      updatedAt: '10/12/2026 08:00:00',
    },
    false,
  );
  const t = texto(msgs);
  assert.match(t, /Sorocaba\/SP/);
  assert.match(t, /12\.4 mm/);
  assert.match(t, /Pico 30\.1 mm/);
  assert.match(t, /NASA POWER/);
  assert.match(t, /10\/12\/2026 08:00:00/);
});

test('fonte de modelo (Open-Meteo) é declarada como modelo/previsão, nunca satélite', () => {
  const msgs = buildIaTicker(
    { status: 'live', headline: '0.12 AOD', source: 'Open-Meteo CAMS / MODIS Aerosol Optical Depth' },
    false,
  );
  assert.match(texto(msgs), /modelo\/previsão/i);
  assert.doesNotMatch(texto(msgs), /medição direta de satélite:/i);
});

test('alerta forte avisa que NÃO é alerta oficial e aponta a Defesa Civil (D6)', () => {
  const msgs = buildIaTicker(
    { status: 'live', headline: '80 mm', alertTone: 'danger', alertLabel: 'Chuva forte prevista' },
    false,
  );
  const alerta = msgs.find((m) => m.tone === 'danger');
  assert.ok(alerta, 'deve existir uma mensagem com tom danger');
  assert.match(alerta.text, /não é alerta oficial/i);
  assert.match(alerta.text, /Defesa Civil/);
});

test('alerta de atenção também traz a ressalva de não oficial', () => {
  const msgs = buildIaTicker(
    { status: 'live', headline: '3 mm', alertTone: 'warn', alertLabel: 'Atenção hídrica' },
    false,
  );
  const alerta = msgs.find((m) => m.tone === 'warn');
  assert.ok(alerta);
  assert.match(alerta.text, /Atenção hídrica/);
  assert.match(alerta.text, /não é alerta oficial/i);
});

test('tendenciaSerie: sobe, cai e estável, com primeiro e último valor reais', () => {
  assert.deepEqual(tendenciaSerie([1, 2, 3, 10]), { dir: 'up', first: 1, last: 10, min: 1, max: 10, n: 4 });
  assert.equal(tendenciaSerie([10, 8, 4, 1]).dir, 'down');
  assert.equal(tendenciaSerie([5, 5.1, 4.95, 5.02]).dir, 'flat');
  assert.equal(tendenciaSerie([1, 2, 3]), null, 'menos de 4 pontos não vira tendência');
  assert.equal(tendenciaSerie(undefined), null);
  assert.equal(tendenciaSerie([1, Number.NaN, 2, 3]), null, 'série com NaN é descartada');
});

test('a frase de tendência usa só números da série', () => {
  const msgs = buildIaTicker({ status: 'live', headline: '10 mm', serie: [1, 2, 3, 10], unit: 'mm' }, false);
  const frase = msgs.find((m) => /série/i.test(m.text));
  assert.ok(frase);
  assert.match(frase.text, /subiu/);
  assert.match(frase.text, /4 pontos/);
  for (const n of frase.text.match(/\d+(?:[.,]\d+)?/g)) {
    assert.ok(['1', '10', '4'].includes(n), `número fora da série: ${n}`);
  }
});

test('iaTickerFromDeckCard converte a carta do baralho', () => {
  const card = {
    region: 'Cabo Frio/RJ',
    variable: 'SST',
    unit: '°C',
    reading: { status: 'live', headline: 'SST 23.9°C', detail: 'Ondas 0.88 m' },
    alert: { label: 'Nominal', tone: 'ok' },
    source: 'Open-Meteo Marine',
    window: '72h',
    updatedAt: '10/12/2026',
    serie: [22, 23, 23.5, 23.9],
  };
  const t = texto(iaTickerFromDeckCard(card, false, false));
  assert.match(t, /SST 23\.9°C/);
  assert.match(t, /Cabo Frio\/RJ/);
  assert.match(t, /subiu/);
  // Recarregando com dado já na tela: mantém a leitura real (não pisca para "consultando").
  assert.match(texto(iaTickerFromDeckCard(card, false, true)), /SST 23\.9°C/);
  const semDado = { ...card, reading: { status: 'none', headline: '—', detail: null } };
  assert.match(iaTickerFromDeckCard(semDado, false, true)[0].text, /consultando/i);
});

test('iaTickerFromLive converte a telemetria da roleta (LIVE_REAL e SEM_LEITURA)', () => {
  const meta = { regiaoMonitorada: 'Amazônia', variavelMedida: 'AOD', unidade: 'AOD' };
  const live = {
    statusLeitura: 'LIVE_REAL',
    valorPrincipal: '0.12 AOD | PM2.5 8.0 µg/m³',
    fonteReal: 'Open-Meteo CAMS',
    janelaPrevisao: '72h',
    nivelAlerta: 'MONITORAMENTO_NOMINAL',
    atualizadoEmBrt: '10/12/2026',
  };
  const t = texto(iaTickerFromLive(live, meta, false, false));
  assert.match(t, /0\.12 AOD/);
  assert.match(t, /PM2\.5 8\.0 µg\/m³/);
  assert.match(t, /Amazônia/);

  const sem = iaTickerFromLive({ ...live, statusLeitura: 'SEM_LEITURA_ORBITAL_AO_VIVO', nivelAlerta: 'INDISPONIVEL' }, meta, false, false);
  assert.match(texto(sem), /não sei/i);
  assert.doesNotMatch(texto(sem), /0\.12/);
  assert.match(texto(iaTickerFromLive(undefined, meta, false, false)), /não sei/i);
});

test('resumo da capa conta cartas ao vivo de verdade', () => {
  const cards = [
    { reading: { status: 'live' } },
    { reading: { status: 'live' } },
    { reading: { status: 'none' } },
  ];
  const t = texto(iaTickerResumoDeck(cards, false, false));
  assert.match(t, /2 de 3/);
  assert.match(t, /1 carta/);
});

test('carta de comando: só usa métricas ao vivo e a série real de chuva', () => {
  const metrics = [
    { label: 'Sorocaba/SP', headline: '12 mm', detail: null, live: true },
    { label: 'Bacia do Guarani', headline: '—', detail: null, live: false },
  ];
  const spark = { total: 45.2, days: 14, peak: 9.1 };
  const t = texto(iaTickerComando(metrics, spark, false, false));
  assert.match(t, /Sorocaba\/SP: 12 mm/);
  assert.doesNotMatch(t, /Bacia do Guarani: —/);
  assert.match(t, /45,2 mm/);
  assert.match(t, /14 dias/);
  const vazio = texto(iaTickerComando([], null, false, false));
  assert.match(vazio, /não sei/i);
});
