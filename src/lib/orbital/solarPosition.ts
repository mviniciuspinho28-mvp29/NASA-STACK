/**
 * Ponto subsolar (onde o Sol está a pino) para uma data UTC.
 * Algoritmo de baixa precisão do Astronomical Almanac (erro < 0,5° entre 1950 e 2050),
 * suficiente para desenhar o terminador dia/noite do globo. Módulo puro, sem dependências.
 */
export interface SubsolarPoint {
  lat: number;
  lon: number;
}

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

const mod = (a: number, n: number): number => ((a % n) + n) % n;

export function subsolarPoint(date: Date): SubsolarPoint {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0;

  const meanLongitude = mod(280.46 + 0.9856474 * n, 360);
  const meanAnomaly = mod(357.528 + 0.9856003 * n, 360) * D2R;
  const eclipticLongitude =
    (meanLongitude + 1.915 * Math.sin(meanAnomaly) + 0.02 * Math.sin(2 * meanAnomaly)) * D2R;
  const obliquity = (23.439 - 0.0000004 * n) * D2R;

  const declination = Math.asin(Math.sin(obliquity) * Math.sin(eclipticLongitude));
  const rightAscension = Math.atan2(
    Math.cos(obliquity) * Math.sin(eclipticLongitude),
    Math.cos(eclipticLongitude)
  );

  const gmstDeg = mod(280.46061837 + 360.98564736629 * n, 360);
  const lon = mod(rightAscension * R2D - gmstDeg + 180, 360) - 180;

  return { lat: declination * R2D, lon };
}
