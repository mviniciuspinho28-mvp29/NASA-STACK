// Testes do núcleo orbital do Globo 3D (Banca de Engenharia: Kent Beck — teste antes do código).
// Rodar: npm.cmd test   (Node 24 executa os módulos .ts diretamente, sem build)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { subsolarPoint } from '../src/lib/orbital/solarPosition.ts';
import { latLonToXYZ } from '../src/lib/orbital/geo.ts';
import { propagateTle, groundTrack, orbitalPeriodMinutes } from '../src/lib/orbital/satellitePropagation.ts';

const near = (actual, expected, tol, msg) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${msg}: esperado ${expected} ± ${tol}, obtido ${actual}`);

// TLE real da ISS (CelesTrak, época 2026-12-07)
const ISS = {
  nome: 'ISS (ZARYA)',
  norad: 25544,
  line1: '1 25544U 98067A   26341.51979167  .00009811  00000+0  18101-3 0  9993',
  line2: '2 25544  51.6299 162.2627 0007265 104.5242 255.6553 15.49771171598622',
};
const EPOCA_ISS = new Date(Date.UTC(2026, 11, 7, 12, 28, 30));

test('Sol: solstício de junho fica sobre o Trópico de Câncer', () => {
  const p = subsolarPoint(new Date(Date.UTC(2026, 5, 21, 12, 0, 0)));
  near(p.lat, 23.44, 0.3, 'latitude subsolar');
  near(p.lon, 0, 2.5, 'longitude subsolar ao meio-dia UTC');
});

test('Sol: solstício de dezembro fica sobre o Trópico de Capricórnio', () => {
  const p = subsolarPoint(new Date(Date.UTC(2026, 11, 21, 12, 0, 0)));
  near(p.lat, -23.44, 0.3, 'latitude subsolar');
  near(p.lon, 0, 2.5, 'longitude subsolar ao meio-dia UTC');
});

test('Sol: equinócio de março fica sobre o Equador', () => {
  const p = subsolarPoint(new Date(Date.UTC(2026, 2, 20, 14, 46, 0)));
  near(p.lat, 0, 0.5, 'latitude subsolar');
});

test('Sol: às 00:00 UTC o Sol está do lado oposto de Greenwich', () => {
  const p = subsolarPoint(new Date(Date.UTC(2026, 5, 21, 0, 0, 0)));
  near(Math.abs(p.lon), 180, 2.5, 'longitude subsolar à meia-noite UTC');
});

test('Geo: polo norte e Greenwich batem com o mapeamento da SphereGeometry', () => {
  const polo = latLonToXYZ(90, 0, 1);
  near(polo[1], 1, 1e-9, 'y no polo norte');
  const greenwich = latLonToXYZ(0, 0, 1);
  near(greenwich[0], 1, 1e-9, 'x em (0,0)');
  near(greenwich[2], 0, 1e-9, 'z em (0,0)');
  const leste90 = latLonToXYZ(0, 90, 2);
  near(leste90[2], -2, 1e-9, 'z em (0,90) com raio 2');
});

test('SGP4: ISS na época do TLE tem altitude e velocidade físicas', () => {
  const s = propagateTle(ISS, EPOCA_ISS);
  assert.ok(s, 'propagação deve funcionar');
  near(s.altKm, 415, 35, 'altitude da ISS (km)');
  near(s.velKms, 7.66, 0.1, 'velocidade da ISS (km/s)');
  assert.ok(Math.abs(s.lat) <= 51.7, 'latitude nunca passa da inclinação (51,6°)');
});

test('SGP4: período orbital da ISS ~92,9 min', () => {
  near(orbitalPeriodMinutes(ISS), 92.9, 0.3, 'período (min)');
});

test('SGP4: rastro orbital tem as amostras pedidas e altitudes coerentes', () => {
  const track = groundTrack(ISS, EPOCA_ISS, 60);
  assert.equal(track.length, 60);
  for (const p of track) near(p.altKm, 415, 40, 'altitude ao longo do rastro');
});

test('SGP4: TLE inválido devolve null ("não sei"), nunca inventa posição', () => {
  const ruim = { ...ISS, line1: '1 99999U lixo', line2: '2 99999 lixo' };
  assert.equal(propagateTle(ruim, EPOCA_ISS), null);
});
