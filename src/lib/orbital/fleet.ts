/**
 * Frota orbital exibida no Globo 3D: satélites reais, identificados pelo número NORAD.
 * As posições vêm de TLEs oficiais do CelesTrak (ver /api/orbital-tle).
 */
export interface FleetSatellite {
  norad: number;
  nome: string;
  missao: string;
  cor: string;
}

export const ORBITAL_FLEET: FleetSatellite[] = [
  { norad: 25544, nome: 'ISS', missao: 'Estação Espacial Internacional: laboratório tripulado em órbita', cor: '#38bdf8' },
  { norad: 65053, nome: 'NISAR', missao: 'Radar NASA-ISRO (bandas L e S): deformação do solo, gelo e biomassa', cor: '#34d399' },
  { norad: 25994, nome: 'Terra (MODIS)', missao: 'Satélite Terra da NASA: o sensor MODIS gera a imagem diária do planeta', cor: '#facc15' },
  { norad: 43476, nome: 'GRACE-FO', missao: 'Gravimetria: mede água subterrânea, gelo e nível do mar', cor: '#a78bfa' },
  { norad: 58928, nome: 'PACE', missao: 'Oceanos, aerossóis e nuvens: cor do oceano e qualidade do ar', cor: '#fb7185' },
];
