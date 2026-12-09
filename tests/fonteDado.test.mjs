import test from 'node:test';
import assert from 'node:assert/strict';
import { classificarFonteDado, rotuloFonteDado } from '../src/lib/visual/fonteDado.ts';

// BUG-PROD002-20261209 (C3): selo "leitura real" de satélite em dado que vem de modelo/previsão Open-Meteo.
test('dado ao vivo vindo do Open-Meteo é MODELO_PREVISAO, nunca SATELITE', () => {
  for (const fonte of [
    'Open-Meteo CAMS / MODIS Aerosol Optical Depth',
    'Open-Meteo Forecast 14d (ECMWF/GFS) • Sorocaba/SP',
    'Open-Meteo Marine (SST & Ondas Cabo Frio)',
  ]) {
    assert.equal(classificarFonteDado(fonte, 'LIVE_REAL'), 'MODELO_PREVISAO', fonte);
  }
});

test('sem leitura ao vivo é INDISPONIVEL, mesmo citando satélite', () => {
  assert.equal(classificarFonteDado('NASA JPL EMIT (passagem por órbita ISS)', 'SEM_LEITURA_ORBITAL_AO_VIVO'), 'INDISPONIVEL');
});

test('leitura ao vivo de fonte NASA sem Open-Meteo é SATELITE', () => {
  assert.equal(classificarFonteDado('NASA POWER API (power.larc.nasa.gov)', 'LIVE_REAL'), 'SATELITE');
});

test('rótulos em PT e EN nunca dizem "leitura real" para modelo', () => {
  assert.doesNotMatch(rotuloFonteDado('MODELO_PREVISAO', false), /leitura real/i);
  assert.match(rotuloFonteDado('MODELO_PREVISAO', false), /modelo/i);
  assert.match(rotuloFonteDado('MODELO_PREVISAO', true), /model/i);
  assert.match(rotuloFonteDado('INDISPONIVEL', false), /indispon/i);
});
