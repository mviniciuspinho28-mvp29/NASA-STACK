'use client';

/**
 * Seção Cosmic Glass da Capa: Ecossistema Global Aberto (2006–2026)
 * 10 Plataformas Geoespaciais & Satélites + 10 Motores de IA & Tradução Científica.
 * Regra D3 (dados em globalStackMatrix.ts) e D6 (status honesto: Ativo vs. Arquitetura Alvo).
 */

import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Globe2,
  Languages,
  Layers,
  ExternalLink,
  CheckCircle2,
  Compass,
  Cpu,
} from 'lucide-react';
import {
  filterGlobalOpenStack,
  getGlobalStackSummary,
  type StackFilter,
} from '../../lib/visual/globalStackMatrix';
import { getHeroAdaptiveConfig } from '../../lib/visual/heroConfig';

interface GlobalOpenStackSectionProps {
  isEn: boolean;
}

export const GlobalOpenStackSection: React.FC<GlobalOpenStackSectionProps> = ({ isEn }) => {
  const [filtro, setFiltro] = useState<StackFilter>('all');
  const prefersReducedMotion = Boolean(useReducedMotion());
  const motionCfg = useMemo(
    () => getHeroAdaptiveConfig({ isMobile: false, prefersReducedMotion }),
    [prefersReducedMotion]
  );
  const summary = useMemo(() => getGlobalStackSummary(), []);
  const itens = useMemo(() => filterGlobalOpenStack(filtro), [filtro]);

  const filtros: { id: StackFilter; labelPt: string; labelEn: string }[] = [
    { id: 'all', labelPt: `Ecossistema (${summary.total})`, labelEn: `All Stack (${summary.total})` },
    { id: 'active', labelPt: `Ativos no Voo (${summary.activeCount})`, labelEn: `Live in Flight (${summary.activeCount})` },
    { id: 'geospatial', labelPt: `Satélites & Geo (${summary.geospatialCount})`, labelEn: `Satellites & Geo (${summary.geospatialCount})` },
    { id: 'ai-translation', labelPt: `IA & Tradução (${summary.aiCount})`, labelEn: `AI & Translation (${summary.aiCount})` },
  ];

  return (
    <section
      aria-label={isEn ? 'Global Open Satellite and Scientific AI Stack' : 'Ecossistema Global Aberto de Satélites e IA Científica'}
      className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      <div className="relative overflow-hidden rounded-3xl border border-amber-300/25 bg-gradient-to-br from-[#070B16]/95 via-[#0B1224]/95 to-[#060913]/95 p-6 sm:p-8 shadow-[0_20px_70px_-20px_rgba(6,182,212,0.28)]">
        {/* Filete dourado superior padrão Cosmic Glass */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-300/70 to-transparent"
        />

        {/* Cabeçalho da Seção */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 pb-6 border-b border-white/10">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300">
              <Layers className="w-3.5 h-3.5 text-amber-300" />
              <span>
                {isEn
                  ? '2006–2026 Global Open Stack • Zero-Lock-In Architecture'
                  : 'Arquitetura Global Aberta (2006–2026) • Soberania & Zero Lock-In'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {isEn
                ? '20 Open Platforms: Orbital Telemetry & Scientific Translation'
                : '20 Plataformas Globais: Órbita, Geoprocessamento & Tradução Científica'}
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed">
              {isEn
                ? `Combining ${summary.activeCount} live operational integrations with ${summary.roadmapCount} open-standard target layers (STAC + COG + Open-Weights AI) with zero fabricated metrics.`
                : `Unindo ${summary.activeCount} integrações já ativas em voo com ${summary.roadmapCount} camadas abertas de expansão (STAC + COG + IA Open-Weights) com rastreabilidade total e zero dado inventado.`}
            </p>
          </div>

          {/* Filtros Interativos */}
          <div className="flex flex-wrap gap-2">
            {filtros.map((f) => {
              const ativo = filtro === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFiltro(f.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    ativo
                      ? 'bg-gradient-to-r from-cyan-500/25 to-amber-500/20 border-amber-300/60 text-white shadow-[0_0_20px_-6px_rgba(251,191,36,0.5)]'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {isEn ? f.labelEn : f.labelPt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pilares Arquiteturais (STAC+COG & Tradução Grounded) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
          <div className="rounded-2xl border border-cyan-400/25 bg-cyan-950/20 p-4 flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                {isEn ? 'Zero-Egress Orbital Pattern: STAC + COG' : 'Padrão Orbital Zero-Egress: STAC + COG'}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isEn
                  ? 'Query satellite catalogs via STAC JSON and stream only the exact geographic bounding box via Cloud Optimized GeoTIFF (HTTP range reads) instead of downloading multi-GB scenes.'
                  : 'Busca padronizada via JSON (STAC) e leitura HTTP apenas do recorte geográfico necessário via Cloud Optimized GeoTIFF (COG), evitando baixar arquivos inteiros de gigabytes.'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-amber-950/15 p-4 flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
                {isEn ? 'Grounded Scientific Translation: Open-Weights + Wikidata' : 'Tradução Científica Fiel: IA Aberta + Wikidata'}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isEn
                  ? 'Pair OPUS-MT / Meta NLLB with Wikidata SPARQL terminology grounding so sensor names, spectral bands and species never lose technical precision.'
                  : 'Combinação de OPUS-MT / Meta NLLB com vocabulário estruturado (Wikidata SPARQL) para que nomes de sensores, bandas espectrais e espécies nunca sofram tradução genérica.'}
              </p>
            </div>
          </div>
        </div>

        {/* Grade das 20 Plataformas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {itens.map((item, idx) => {
            const isAtivo = item.status === 'active';
            const isGeo = item.category === 'geospatial';
            return (
              <motion.a
                key={item.rank}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={motionCfg.enableHeavyMotion ? { opacity: 0, y: 12 } : false}
                whileInView={motionCfg.enableHeavyMotion ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.02, 0.25) }}
                className={`group relative rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all backdrop-blur-md ${
                  isAtivo
                    ? 'bg-emerald-950/25 border-emerald-400/35 hover:border-emerald-300/70 hover:shadow-[0_0_28px_-10px_rgba(52,211,153,0.45)]'
                    : 'bg-white/[0.03] border-white/10 hover:border-cyan-400/45 hover:bg-white/[0.06]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold text-slate-400">
                      {isGeo ? (
                        <Globe2 className="w-3.5 h-3.5 text-cyan-400" />
                      ) : (
                        <Languages className="w-3.5 h-3.5 text-fuchsia-400" />
                      )}
                      #{String(item.rank).padStart(2, '0')} • {item.era}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        isAtivo
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : 'bg-slate-800/80 text-slate-300 border border-white/10'
                      }`}
                    >
                      {isAtivo && <CheckCircle2 className="w-2.5 h-2.5" />}
                      {isAtivo
                        ? isEn
                          ? 'LIVE'
                          : 'ATIVO'
                        : isEn
                          ? 'TARGET'
                          : 'ALVO'}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white group-hover:text-cyan-200 transition-colors flex items-start justify-between gap-1.5">
                    <span>{item.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-50 group-hover:opacity-100 mt-0.5" />
                  </h4>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isEn ? item.roleEn : item.rolePt}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-cyan-200/90">
                  {isEn ? item.integrationEn : item.integrationPt}
                </div>
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
};
