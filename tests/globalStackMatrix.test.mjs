import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GLOBAL_OPEN_STACK_20,
  filterGlobalOpenStack,
  getGlobalStackSummary,
} from '../src/lib/visual/globalStackMatrix.ts';

test('GLOBAL_OPEN_STACK_20 contém exatamente 20 tecnologias (10 geo + 10 IA/tradução)', () => {
  assert.equal(GLOBAL_OPEN_STACK_20.length, 20);
  const geo = GLOBAL_OPEN_STACK_20.filter((item) => item.category === 'geospatial');
  const ai = GLOBAL_OPEN_STACK_20.filter((item) => item.category === 'ai-translation');
  assert.equal(geo.length, 10);
  assert.equal(ai.length, 10);
});

test('filterGlobalOpenStack filtra por categoria e por status active', () => {
  const onlyActive = filterGlobalOpenStack('active');
  assert.ok(onlyActive.length >= 3);
  assert.ok(onlyActive.every((item) => item.status === 'active'));

  const onlyGeo = filterGlobalOpenStack('geospatial');
  assert.equal(onlyGeo.length, 10);
  assert.ok(onlyGeo.every((item) => item.category === 'geospatial'));

  const onlyAi = filterGlobalOpenStack('ai-translation');
  assert.equal(onlyAi.length, 10);
  assert.ok(onlyAi.every((item) => item.category === 'ai-translation'));
});

test('getGlobalStackSummary retorna totais consistentes sem dados fabricados (D6)', () => {
  const summary = getGlobalStackSummary();
  assert.equal(summary.total, 20);
  assert.equal(summary.geospatialCount, 10);
  assert.equal(summary.aiCount, 10);
  assert.equal(summary.activeCount + summary.roadmapCount, 20);
  assert.ok(summary.activeCount > 0);
  assert.ok(summary.roadmapCount > 0);
});
