/**
 * Latitude/longitude (graus) -> coordenadas cartesianas na esfera do globo.
 * Mesmo mapeamento equiretangular da THREE.SphereGeometry (u = 0 em lon -180°),
 * então pinos, satélites e o Sol caem no lugar certo da textura. Módulo puro.
 */
const D2R = Math.PI / 180;

export function latLonToXYZ(latDeg: number, lonDeg: number, radius: number): [number, number, number] {
  const phi = (90 - latDeg) * D2R;
  const theta = (lonDeg + 180) * D2R;
  return [
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

/** Raio médio da Terra em km: converte altitude real para a escala do globo (raio 1). */
export const EARTH_RADIUS_KM = 6371;
