'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Activity, Calculator, ExternalLink, RefreshCw } from 'lucide-react';
import type { MannKendallSenResult } from '@/lib/mannKendallSen';

interface NasaRealStatsLabProps {
  isEn: boolean;
}

interface PowerApiResponse {
  sucesso: boolean;
  origem?: string;
  fonteUrl?: string;
  erro?: string;
  parametros?: {
    lat: number;
    lon: number;
    parameter: string;
    unidade: string;
    inicio: number;
    fim: number;
  };
  estatistica?: MannKendallSenResult;
  serieAnual?: { ano: number; valor: number }[];
  metodologia?: string;
}

const REGIOES_PRESET = [
  { id: 'sorocaba', labelPt: 'Sorocaba / Araçoiaba (SP)', labelEn: 'Sorocaba / Araçoiaba (BR)', lat: -23.5, lon: -47.61 },
  { id: 'amazonia', labelPt: 'Amazônia Central (AM)', labelEn: 'Central Amazon (BR)', lat: -3.46, lon: -62.21 },
  { id: 'pantanal', labelPt: 'Pantanal Norte (MT)', labelEn: 'Northern Pantanal (BR)', lat: -17.65, lon: -56.92 },
  { id: 'wisconsin', labelPt: 'Wisconsin (EUA)', labelEn: 'Wisconsin (USA)', lat: 44.5, lon: -89.5 },
];

const PARAMETROS_PRESET = [
  { id: 'T2M', labelPt: 'Temperatura 2m (°C)', labelEn: '2m Air Temperature (°C)' },
  { id: 'PRECTOTCORR', labelPt: 'Precipitação (mm/dia)', labelEn: 'Precipitation (mm/day)' },
  { id: 'ALLSKY_SFC_SW_DWN', labelPt: 'Radiação Solar (kWh/m²/dia)', labelEn: 'Solar Irradiance (kWh/m²/day)' },
];

export const NasaRealStatsLab: React.FC<NasaRealStatsLabProps> = ({ isEn }) => {
  const [regiaoIdx, setRegiaoIdx] = useState(0);
  const [paramIdx, setParamIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showFormula, setShowFormula] = useState(false);
  const [data, setData] = useState<PowerApiResponse | null>(null);

  const regiao = REGIOES_PRESET[regiaoIdx];
  const param = PARAMETROS_PRESET[paramIdx];

  const carregarCalculoReal = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/nasa-mann-kendall?lat=${regiao.lat}&lon=${regiao.lon}&parameter=${param.id}`
      );
      const json: PowerApiResponse = await res.json();
      setData(json);
    } catch {
      setData({
        sucesso: false,
        erro: isEn
          ? 'Could not reach NASA POWER API at this moment.'
          : 'Não foi possível consultar a API NASA POWER neste momento.',
      });
    } finally {
      setLoading(false);
    }
  }, [regiao.lat, regiao.lon, param.id, isEn]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) void carregarCalculoReal();
    });
    return () => {
      cancelled = true;
    };
  }, [carregarCalculoReal]);

  const serie = data?.serieAnual || [];
  const stats = data?.estatistica;

  const minVal = serie.length ? Math.min(...serie.map((s) => s.valor)) : 0;
  const maxVal = serie.length ? Math.max(...serie.map((s) => s.valor)) : 1;
  const span = maxVal - minVal || 1;
  const svgPoints = serie
    .map((pt, i) => {
      const x = serie.length > 1 ? 10 + (i / (serie.length - 1)) * 500 : 260;
      const y = 78 - ((pt.valor - minVal) / span) * 60;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="rounded-2xl bg-slate-950/90 border border-emerald-500/35 p-4 sm:p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-black uppercase tracking-wider text-emerald-300">
              <Activity className="w-4 h-4" />
              <span>
                {isEn
                  ? 'LIVE SCIENTIFIC ENGINE • MANN-KENDALL + SEN SLOPE (NASA POWER 1981–PRESENT)'
                  : 'MOTOR CIENTÍFICO REAL • MANN-KENDALL + DECLIVE DE SEN (NASA POWER 1981–ATUAL)'}
              </span>
            </span>
          </div>
          <p className="text-xs text-slate-300">
            {isEn
              ? 'Zero simulated values: real-time non-parametric trend calculation directly from NASA Langley POWER monthly historical series.'
              : 'Zero valores simulados: cálculo não-paramétrico em tempo real diretamente sobre a série histórica mensal da NASA Langley POWER.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={isEn ? 'Select region' : 'Selecionar região'}
            value={regiaoIdx}
            onChange={(e) => setRegiaoIdx(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs font-mono text-white cursor-pointer"
          >
            {REGIOES_PRESET.map((r, i) => (
              <option key={r.id} value={i}>
                {isEn ? r.labelEn : r.labelPt}
              </option>
            ))}
          </select>

          <select
            aria-label={isEn ? 'Select NASA parameter' : 'Selecionar parâmetro NASA'}
            value={paramIdx}
            onChange={(e) => setParamIdx(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs font-mono text-cyan-200 cursor-pointer"
          >
            {PARAMETROS_PRESET.map((p, i) => (
              <option key={p.id} value={i}>
                {isEn ? p.labelEn : p.labelPt}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={carregarCalculoReal}
            disabled={loading}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isEn ? 'Recalculate' : 'Recalcular'}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-6 text-center font-mono text-xs text-cyan-300">
          {isEn
            ? 'Fetching NASA POWER historical series (1981–present) and computing Mann-Kendall + Sen...'
            : 'Consultando série histórica NASA POWER (1981–atual) e calculando Mann-Kendall + Sen...'}
        </div>
      ) : data?.sucesso && stats && serie.length > 0 ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
              <span className="text-[10px] text-slate-400 block">
                {isEn ? 'YEARS (n)' : 'ANOS (n)'}
              </span>
              <strong className="text-white text-sm">
                {stats.n} ({data.parametros?.inicio}–{data.parametros?.fim})
              </strong>
            </div>
            <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
              <span className="text-[10px] text-slate-400 block">KENDALL &tau;</span>
              <strong className="text-cyan-300 text-sm">
                {stats.tau >= 0 ? `+${stats.tau.toFixed(4)}` : stats.tau.toFixed(4)}
              </strong>
            </div>
            <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
              <span className="text-[10px] text-slate-400 block">P-VALUE (2-SIDED)</span>
              <strong
                className={`text-sm ${
                  stats.significant ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {stats.pValue < 0.0001 ? '< 0.0001' : stats.pValue.toFixed(4)}
              </strong>
            </div>
            <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
              <span className="text-[10px] text-slate-400 block">
                {isEn ? "SEN'S SLOPE / YR" : 'DECLIVE SEN / ANO'}
              </span>
              <strong className="text-white text-sm">
                {stats.senSlope >= 0 ? `+${stats.senSlope.toFixed(4)}` : stats.senSlope.toFixed(4)}{' '}
                {data.parametros?.unidade}
              </strong>
            </div>
            <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 col-span-2 sm:col-span-1">
              <span className="text-[10px] text-slate-400 block">
                {isEn ? 'STATISTICAL RESULT' : 'VEREDITO (p < 0.05)'}
              </span>
              <strong
                className={`text-xs ${
                  stats.significant ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {stats.significant
                  ? isEn
                    ? `SIGNIFICANT (${stats.direction})`
                    : `SIGNIFICATIVA (${stats.direction})`
                  : isEn
                  ? 'NO SIGNIFICANT TREND'
                  : 'SEM TENDÊNCIA SIGNIFICATIVA'}
              </strong>
            </div>
          </div>

          <div className="rounded-xl bg-black/60 border border-white/10 p-3">
            <svg viewBox="0 0 520 90" className="w-full h-24">
              <polyline
                fill="none"
                stroke={stats.significant ? '#10b981' : '#f59e0b'}
                strokeWidth="2.5"
                points={svgPoints}
              />
            </svg>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400 pt-1">
              <span>
                {data.parametros?.inicio}: {serie[0].valor} {data.parametros?.unidade} →{' '}
                {data.parametros?.fim}: {serie[serie.length - 1].valor} {data.parametros?.unidade}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowFormula((v) => !v)}
                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Calculator className="w-3 h-3" />
                  <span>{showFormula ? (isEn ? 'Hide Math' : 'Ocultar Conta') : (isEn ? 'Audit Math' : 'Ver a Conta')}</span>
                </button>
                {data.fonteUrl && (
                  <a
                    href={data.fonteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 font-bold flex items-center gap-1"
                  >
                    <span>NASA POWER JSON</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {showFormula && (
            <div className="p-3 rounded-xl bg-black/80 border border-cyan-500/30 font-mono text-[11px] text-slate-300 space-y-1">
              <div>
                <strong>S:</strong> {stats.s} | <strong>Var(S):</strong> {stats.varS} |{' '}
                <strong>Z:</strong> {stats.z} | <strong>&tau;:</strong> {stats.tau} |{' '}
                <strong>p-value:</strong> {stats.pValue} | <strong>Sen Slope:</strong>{' '}
                {stats.senSlope} {data.parametros?.unidade}/ano
              </div>
              <div className="text-slate-400 text-[10px]">
                {data.metodologia} • Lat {data.parametros?.lat}, Lon {data.parametros?.lon}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs font-mono text-amber-200 flex items-center justify-between gap-2">
          <span>{data?.erro || (isEn ? 'NASA POWER offline.' : 'NASA POWER indisponível no momento.')}</span>
          {data?.fonteUrl && (
            <a
              href={data.fonteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-cyan-300 shrink-0"
            >
              {isEn ? 'Source URL' : 'URL Fonte'}
            </a>
          )}
        </div>
      )}
    </div>
  );
};
