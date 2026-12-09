/**
 * Classificação honesta da origem de cada número mostrado nos cards (D6).
 * SATELITE = medição de satélite/NASA; MODELO_PREVISAO = modelo ou previsão (ex.: Open-Meteo, CAMS, ECMWF);
 * INDISPONIVEL = sem leitura ao vivo agora.
 */
export type TipoFonteDado = 'SATELITE' | 'MODELO_PREVISAO' | 'INDISPONIVEL';

export function classificarFonteDado(fonteReal: string, statusLeitura: string): TipoFonteDado {
  if (statusLeitura !== 'LIVE_REAL') return 'INDISPONIVEL';
  if (/open-meteo|cams|ecmwf|gfs|previs|forecast|model/i.test(fonteReal)) return 'MODELO_PREVISAO';
  return 'SATELITE';
}

export function rotuloFonteDado(tipo: TipoFonteDado, isEn: boolean): string {
  if (tipo === 'SATELITE') return isEn ? 'Satellite reading' : 'Leitura de satélite';
  if (tipo === 'MODELO_PREVISAO') return isEn ? 'Live • model/forecast' : 'Ao vivo • modelo/previsão';
  return isEn ? 'Unavailable now' : 'Indisponível agora';
}
