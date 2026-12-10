import test from 'node:test';
import assert from 'node:assert/strict';
import {
  numerosDe,
  validarTraducaoCore,
  limparSaidaCore,
  montarPedidoCore,
  normalizarEntradaCore,
} from '../src/lib/visual/mvpCoreTraducao.ts';

// A MVP Core vira a tradutora dos cards (ordem do Comandante 10/12/2026).
// Trava D6: a frase da Core só vai para a tela se não trouxer número que não está nos fatos.

const FATOS = [
  'IA lê agora em Sorocaba/SP — Chuva: 113,4 mm • pico 32,5 mm.',
  'Série real de 8 pontos subiu de 0,1 para 0,25 (mín. 0,1, máx. 0,36).',
];

test('numerosDe lê vírgula e ponto decimal como o mesmo valor', () => {
  assert.deepEqual(numerosDe('113,4 mm e 113.4 mm e PM2.5'), [113.4, 113.4, 2.5]);
  assert.deepEqual(numerosDe('sem número'), []);
});

test('aceita frase que só usa números dos fatos (vírgula ou ponto)', () => {
  const r = validarTraducaoCore(FATOS, 'Em Sorocaba, a previsão soma 113.4 mm de chuva, com pico de 32,5 mm.');
  assert.equal(r.ok, true, r.motivo);
});

test('rejeita número inventado (D6)', () => {
  const r = validarTraducaoCore(FATOS, 'Em Sorocaba vão cair 150 mm de chuva.');
  assert.equal(r.ok, false);
  assert.match(r.motivo, /150/);
});

test('rejeita saída vazia, curta demais ou longa demais', () => {
  assert.equal(validarTraducaoCore(FATOS, '').ok, false);
  assert.equal(validarTraducaoCore(FATOS, 'Ok.').ok, false);
  assert.equal(validarTraducaoCore(FATOS, 'a'.repeat(400)).ok, false);
});

test('se os fatos dizem "não é alerta oficial", a Core é obrigada a manter a ressalva', () => {
  const fatos = ['IA lê agora — 80 mm.', 'Chuva forte prevista: isto não é alerta oficial — acompanhe os canais da Defesa Civil.'];
  assert.equal(validarTraducaoCore(fatos, 'Vem chuva forte, 80 mm, fique em casa.').ok, false);
  assert.equal(
    validarTraducaoCore(fatos, 'O modelo prevê 80 mm de chuva forte; isto não é alerta oficial, siga a Defesa Civil.').ok,
    true,
  );
  const en = ['AI reads now — 80 mm.', 'Heavy rain forecast: this is not an official alert — follow Civil Defense.'];
  assert.equal(validarTraducaoCore(en, '80 mm of heavy rain in the model; this is not an official alert.').ok, true);
});

// Caso real de 10/12: fato "84.9 mm (14d)" era previsão e a Core escreveu "últimos 14 dias".
test('previsão não pode virar passado: rejeita "últimos/passado/last/past" quando o fato é modelo/previsão', () => {
  const fatos = [
    'IA lê agora — 20.5°C agora • 84.9 mm (14d).',
    'Origem: dado de modelo/previsão (Open-Meteo Forecast 14d), não medição direta de satélite • Próximos 14 dias.',
  ];
  const r = validarTraducaoCore(fatos, 'A chuva acumulada nos últimos 14 dias é de 84,9 mm.');
  assert.equal(r.ok, false);
  assert.match(r.motivo, /previsão/);
  assert.equal(validarTraducaoCore(fatos, 'O modelo prevê 84,9 mm de chuva nos próximos 14 dias, com 20,5°C agora.').ok, true);
  const en = ['AI reads now — 84.9 mm (14d).', 'Origin: model/forecast data (Open-Meteo), not a direct satellite measurement.'];
  assert.equal(validarTraducaoCore(en, 'Rain over the past 14 days was 84.9 mm.').ok, false);
  // Sem previsão nos fatos, "últimos" é permitido (ex.: série histórica NASA POWER).
  assert.equal(validarTraducaoCore(['Série real de 45 anos NASA POWER: subiu de 1 para 2.'], 'Nos últimos 45 anos subiu de 1 para 2.').ok, true);
});

test('limparSaidaCore tira aspas, markdown e quebras de linha', () => {
  assert.equal(limparSaidaCore('  "**Chuva de 113,4 mm.**"\n\n'), 'Chuva de 113,4 mm.');
  assert.equal(limparSaidaCore('Tradução: chuva de 113,4 mm.'), 'chuva de 113,4 mm.');
});

test('montarPedidoCore manda só os fatos, na língua certa, com regras de não inventar', () => {
  const pt = montarPedidoCore(FATOS, false);
  assert.match(pt.system, /SOMENTE/);
  assert.match(pt.system, /português/i);
  for (const f of FATOS) assert.ok(pt.user.includes(f));
  const en = montarPedidoCore(['AI reads now — 1 mm.'], true);
  assert.match(en.system, /English/);
});

test('normalizarEntradaCore limita tamanho e quantidade (camada 2 de defesa)', () => {
  const ok = normalizarEntradaCore({ mensagens: ['a b c', '  ', 'x'.repeat(900)], isEn: true });
  assert.equal(ok.isEn, true);
  assert.equal(ok.mensagens.length, 2, 'linha vazia sai');
  assert.ok(ok.mensagens[1].length <= 300);
  assert.equal(normalizarEntradaCore({ mensagens: 'texto' }), null);
  assert.equal(normalizarEntradaCore(null), null);
  assert.equal(normalizarEntradaCore({ mensagens: [] }), null);
  assert.equal(normalizarEntradaCore({ mensagens: Array(20).fill('a') }).mensagens.length, 6);
});
