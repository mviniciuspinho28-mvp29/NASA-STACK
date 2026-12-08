'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Globe,
  Activity,
  ShieldCheck,
  Satellite,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { getHeroAdaptiveConfig } from '@/lib/visual/heroConfig';

type AbaDestino =
  | 'canal_global_capa'
  | 'cockpit_avatar'
  | 'cristal_oxigenio'
  | 'globo_capa'
  | 'terras_raras'
  | 'central_ao_vivo'
  | 'painel_seguranca';

export interface FutureHeroBannerProps {
  isEn: boolean;
  cycleNumber: number;
  liveUpdatedAt: string | null;
  onNavegarModulo?: (aba: AbaDestino) => void;
  onScrollToGrid?: () => void;
}

/**
 * Ponto 1 (KPI Visual MVP29 — Padrão Cosmic Glass MVP29):
 * Layout assimétrico 2 colunas (Copy Editorial + 3 Cards à esquerda |
 * Janela Live Preview estilo macOS com brilho nebular e sub-cards à direita).
 */
export function FutureHeroBanner({
  isEn,
  cycleNumber,
  liveUpdatedAt,
  onNavegarModulo,
  onScrollToGrid,
}: FutureHeroBannerProps) {
  const reduceMotion = useReducedMotion();
  const adaptive = getHeroAdaptiveConfig({
    isMobile: false,
    prefersReducedMotion: Boolean(reduceMotion),
  });

  const statPillars = [
    {
      value: '06',
      label: isEn ? 'NASA Satellites' : 'Satélites NASA',
      sub: isEn ? 'Public domain streams' : 'Órbitas ao vivo',
    },
    {
      value: 'p < 0.05',
      label: 'Mann-Kendall',
      sub: isEn ? 'Verified trend rigor' : 'Rigor estatístico real',
    },
    {
      value: '07',
      label: isEn ? 'Security Layers' : 'Camadas Defesa',
      sub: 'MVP Security Pioneer',
    },
  ];

  return (
    <section
      aria-label={isEn ? 'NASA Stack Brazil Hero' : 'Capa NASA Stack Brasil'}
      className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#070410] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12 shadow-[0_30px_100px_-20px_rgba(168,85,247,0.32)]"
    >
      {/* Brilho nebular profundo (padrão Cosmic Glass MVP29) */}
      <motion.div
        aria-hidden="true"
        animate={
          adaptive.enableHeavyMotion
            ? { scale: [1, 1.08, 1], x: ['0%', '6%', '0%'], y: ['0%', '-5%', '0%'] }
            : undefined
        }
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-28 left-1/3 h-[460px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(217,70,239,0.22),rgba(56,189,248,0.14)_45%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.22),transparent_70%)] blur-3xl"
      />
      {/* Pontos estelares sutis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* COLUNA ESQUERDA: Autoridade Editorial + CTAs + 3 Cards Glass */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="lg:col-span-6 flex flex-col gap-6"
        >
          {/* Pill de Posicionamento */}
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-fuchsia-400/30 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-fuchsia-400 shadow-[0_0_10px_#e879f9]" />
            <span>
              {isEn
                ? 'NASA Galactic Problem Solver • Real Telemetry • Generation 2.0'
                : 'NASA Galactic Problem Solver • Telemetria Real • Geração 2.0'}
            </span>
          </div>

          {/* Título Monumental + Subtítulo */}
          <div className="space-y-4">
            <h2
              style={{ fontSize: adaptive.titleClamp, lineHeight: 1.03 }}
              className="font-black tracking-tight text-white text-balance"
            >
              {isEn ? (
                <>
                  Orbital intelligence that{' '}
                  <span className="bg-gradient-to-r from-fuchsia-400 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                    commands reality.
                  </span>
                </>
              ) : (
                <>
                  Inteligência orbital que{' '}
                  <span className="bg-gradient-to-r from-fuchsia-400 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                    comanda a realidade.
                  </span>
                </>
              )}
            </h2>

            <p
              style={{ fontSize: adaptive.subtitleClamp }}
              className="max-w-xl text-slate-300/90 leading-relaxed"
            >
              {isEn
                ? 'Six live NASA satellite streams, WebGL 3D Earth twin and Mann-Kendall statistical rigor — built for climate, agro and strategic decisions.'
                : 'Seis órbitas NASA ao vivo, gêmeo terrestre 3D em WebGL e rigor estatístico Mann-Kendall — construído para clima, agro e decisão estratégica.'}
            </p>
          </div>

          {/* Botões de Ação */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavegarModulo?.('globo_capa')}
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-500 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-[0_10px_30px_-8px_rgba(217,70,239,0.65)] hover:brightness-110 transition-all cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              <span>{isEn ? 'Launch 3D Globe' : 'Abrir Globo 3D'}</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() =>
                onScrollToGrid ? onScrollToGrid() : onNavegarModulo?.('central_ao_vivo')
              }
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] px-5 py-3 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition-all cursor-pointer"
            >
              <Rocket className="w-4 h-4 text-cyan-300" />
              <span>{isEn ? 'See 06 Live Screens' : 'Ver 06 Telas Ao Vivo'}</span>
            </button>
          </div>

          {/* 3 Cards Glass Inferiores (Padrão Cosmic Glass MVP29 com fatos reais D6) */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            {statPillars.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-3 backdrop-blur-md"
              >
                <div className="text-lg sm:text-xl font-black text-white tracking-tight">
                  {item.value}
                </div>
                <div className="text-[11px] font-bold text-slate-200 mt-0.5">
                  {item.label}
                </div>
                <div className="text-[10px] text-slate-400 truncate">{item.sub}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* COLUNA DIREITA: Janela "Live Preview" (Padrão macOS / Glass Showcase) */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.12, ease: 'easeOut' }}
          className="lg:col-span-6"
        >
          <div className="rounded-2xl border border-white/15 bg-[#0D091B]/90 backdrop-blur-xl shadow-[0_24px_70px_-16px_rgba(0,0,0,0.85),0_0_50px_-18px_rgba(192,132,252,0.35)] overflow-hidden">
            {/* Barra da Janela macOS */}
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/90" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                <span className="ml-2 text-[11px] font-mono text-slate-400">
                  Live Preview • NASA Stack 2.0
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {isEn ? `Cycle #${cycleNumber}` : `Ciclo #${cycleNumber}`}
              </span>
            </div>

            {/* Conteúdo Interno do Showcase */}
            <div className="p-4 space-y-3.5">
              {/* Sub-Hero Interno com Imagem Real NASA */}
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-fuchsia-950/70 via-slate-900 to-cyan-950/70 p-4 min-h-[140px] flex flex-col justify-between">
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-[65%]">
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-fuchsia-300 font-bold">
                      <Sparkles className="w-3 h-3" />
                      {isEn ? 'MVP29 Flagship' : 'Locomotiva MVP29'}
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-white leading-snug">
                      {isEn
                        ? 'Global Earth & Climate Command'
                        : 'Comando Global Terra & Clima'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onNavegarModulo?.('globo_capa')}
                      className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-fuchsia-500 to-violet-500 px-3 py-1.5 text-[11px] font-bold text-white hover:brightness-110 transition-all cursor-pointer"
                    >
                      {isEn ? 'Open 3D Twin' : 'Abrir Gêmeo 3D'}
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Mini Preview Visual Orbital */}
                  <div className="hidden sm:flex w-28 h-24 rounded-lg border border-white/15 bg-black/50 overflow-hidden items-center justify-center shrink-0">
                    <img
                      src="https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001016/GSFC_20171208_Archive_e001016~orig.jpg"
                      alt="NASA Earth Observation"
                      className="w-full h-full object-cover opacity-90"
                    />
                  </div>
                </div>
              </div>

              {/* 2 Sub-Cards Lado a Lado */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onNavegarModulo?.('central_ao_vivo')}
                  className="group text-left rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-cyan-400/40 p-3.5 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Satellite className="w-3.5 h-3.5 text-cyan-300" />
                      {isEn ? 'Live Telemetry' : 'Telemetria Ao Vivo'}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300" />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                    {isEn
                      ? 'NASA POWER, MODIS, EMIT & NISAR direct feeds.'
                      : 'Leituras diretas NASA POWER, MODIS, EMIT e NISAR.'}
                  </p>
                  <span className="mt-2 inline-block rounded-md bg-cyan-500/15 border border-cyan-400/30 px-2 py-0.5 text-[10px] font-bold text-cyan-200">
                    {isEn ? 'Open Hub' : 'Abrir Central'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavegarModulo?.('painel_seguranca')}
                  className="group text-left rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-fuchsia-400/40 p-3.5 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-fuchsia-300" />
                      {isEn ? '7-Layer Defense' : 'Defesa 7 Camadas'}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-fuchsia-300" />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                    {isEn
                      ? 'HSTS preload, rate limit & zero client keys.'
                      : 'HSTS preload, rate limit e zero chaves no cliente.'}
                  </p>
                  <span className="mt-2 inline-block rounded-md bg-fuchsia-500/15 border border-fuchsia-400/30 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200">
                    {isEn ? 'Audit Security' : 'Auditar Defesa'}
                  </span>
                </button>
              </div>

              {/* Faixa Inferior de Status Real (Regra D6) */}
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <div className="flex items-center gap-2 text-slate-300">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {liveUpdatedAt
                      ? `${isEn ? 'Last NASA sync:' : 'Última sincronia NASA:'} ${liveUpdatedAt}`
                      : isEn
                      ? 'NASA API sync: ready on demand'
                      : 'Sincronia NASA API: pronta sob demanda'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-slate-200">
                    WebGL 3D
                  </span>
                  <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-slate-200">
                    SGP4
                  </span>
                  <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-slate-200">
                    LGPD
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
