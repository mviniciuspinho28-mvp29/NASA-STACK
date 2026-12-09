import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FALLBACK_APOD,
  FALLBACK_GALERIA,
  IMAGENS_LOCAIS_NASA_VERIFICADAS,
} from '../src/lib/media/nasaMediaFallback.ts';

// BUG-PROD002-20261209 (C1/C2): imagem própria creditada como NASA e título que não bate com a foto.
const PROIBIDAS = ['/cockpit-titulo-oficial-ref.jpg', '/nasa-shuttle-cockpit-cristal-o2.jpg'];
const todos = [FALLBACK_APOD, ...FALLBACK_GALERIA];

test('nenhuma mídia de reserva usa tela própria ou imagem sem origem comprovada', () => {
  for (const item of todos) {
    assert.ok(!PROIBIDAS.includes(item.imagemUrl), `${item.id} usa imagem proibida ${item.imagemUrl}`);
  }
});

test('toda imagem de reserva é da NASA (domínio nasa.gov) ou um arquivo local NASA verificado', () => {
  for (const item of todos) {
    const url = item.imagemUrl;
    const nasaRemota = /^https:\/\/([a-z0-9-]+\.)*nasa\.gov\//.test(url);
    assert.ok(nasaRemota || IMAGENS_LOCAIS_NASA_VERIFICADAS.includes(url), `${item.id}: origem não verificada ${url}`);
  }
});

test('toda mídia de reserva tem fonte e link oficial https', () => {
  for (const item of todos) {
    assert.ok(item.fonte.trim().length > 0, `${item.id} sem fonte`);
    assert.match(item.linkOficial, /^https:\/\//, `${item.id} sem link oficial`);
  }
});

test('nenhum item de reserva se apresenta como NASA SVS sem imagem do SVS', () => {
  for (const item of todos) {
    if (/SVS/.test(item.titulo)) assert.match(item.imagemUrl, /svs\.gsfc\.nasa\.gov/);
  }
});
