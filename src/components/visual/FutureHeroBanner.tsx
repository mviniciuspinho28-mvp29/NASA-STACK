'use client';

import React from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import {
  ArrowUpRight,
  Globe,
  Activity,
  ShieldCheck,
  Satellite,
  Rocket,
  Sparkles,
  CloudRain,
  Radio,
  Layers,
} from 'lucide-react';
import {
  getHeroAdaptiveConfig,
  getHeroLiveMetrics,
  getHeroSparkline,
  nasaThumbUrl,
  type HeroLiveSource,
} from '@/lib/visual/heroConfig';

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
  liveCards: Record<string, HeroLiveSource>;
  liveLoading: boolean;
  /** Miniatura NASA (domínio público) usada no card de telemetria. */
  telemetriaImagemUrl: string;
  onNavegarModulo?: (aba: AbaDestino) => void;
  onScrollToGrid?: () => void;
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: 'easeOut' },
  }),
};

/**
 * Capa Hero — Padrão Cosmic Glass MVP29.
 * Coluna esquerda: posicionamento, título, CTAs e 3 cards de fatos verificados.
 * Coluna direita: janela "Live Preview" flutuante com destaque visual, 2 cards
 * quadrados animados e painel ao vivo com leituras reais (D6: sem número inventado).
 */
export function FutureHeroBanner({
  isEn,
  cycleNumber,
  liveUpdatedAt,
  liveCards,
  liveLoading,
  telemetriaImagemUrl,
  onNavegarModulo,
  onScrollToGrid,
}: FutureHeroBannerProps) {
  const reduceMotion = useReducedMotion();
  const adaptive = getHeroAdaptiveConfig({
    isMobile: false,
    prefersReducedMotion: Boolean(reduceMotion),
  });
  const motionOn = adaptive.enableHeavyMotion;

  const metrics = getHeroLiveMetrics(liveCards, isEn);
  const sparkline = getHeroSparkline(liveCards);

  const statPillars = [
    {
      icon: Satellite,
      value: '06',
      label: isEn ? 'NASA Satellites' : 'Satélites NASA',
      sub: isEn ? 'Public domain streams' : 'Órbitas ao vivo',
    },
    {
      icon: Activity,
      value: 'p < 0.05',
      label: 'Mann-Kendall',
      sub: isEn ? 'Verified trend rigor' : 'Rigor estatístico real',
    },
    {
      icon: ShieldCheck,
      value: '07',
      label: isEn ? 'Security Layers' : 'Camadas de Defesa',
      sub: 'MVP Security Pioneer',
    },
  ];

  return (
    <section
      aria-label={isEn ? 'NASA Stack Brazil Hero' : 'Capa NASA Stack Brasil'}
      className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#070410] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-14 shadow-[0_30px_100px_-20px_rgba(168,85,247,0.32)]"
    >
      {/* Filete dourado superior (assinatura MVP HOLDING) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent"
      />

      {/* Brilho nebular profundo (padrão Cosmic Glass MVP29) */}
      <motion.div
        aria-hidden="true"
        animate={
          motionOn
            ? { scale: [1, 1.08, 1], x: ['0%', '6%', '0%'], y: ['0%', '-5%', '0%'] }
            : undefined
        }
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-28 left-1/3 h-[460px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(217,70,239,0.24),rgba(56,189,248,0.14)_45%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.22),transparent_70%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.18),transparent_70%)] blur-3xl"
      />
      {/* Campo estelar sutil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* ================================================================ */}
        {/* COLUNA ESQUERDA: posicionamento + título + CTAs + 3 cards glass  */}
        {/* ================================================================ */}
        <motion.div
          initial="hidden"
          animate="show"
          className="lg:col-span-6 flex flex-col gap-7"
        >
          <motion.div
            variants={fadeUp}
            custom={0}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-fuchsia-400/30 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-fuchsia-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-fuchsia-400 shadow-[0_0_10px_#e879f9]" />
            </span>
            <span>
              {isEn
                ? 'NASA Galactic Problem Solver • Real Telemetry • Generation 2.0'
                : 'NASA Galactic Problem Solver • Telemetria Real • Geração 2.0'}
            </span>
          </motion.div>

          <motion.div variants={fadeUp} custom={1} className="space-y-5">
            <h2
              style={{ fontSize: adaptive.titleClamp, lineHeight: 1.03 }}
              className="font-black tracking-tight text-white text-balance"
            >
              {isEn ? 'Orbital intelligence that ' : 'Inteligência orbital que '}
              <span className="bg-gradient-to-r from-fuchsia-400 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                {isEn ? 'commands reality.' : 'comanda a realidade.'}
              </span>
            </h2>

            <p
              style={{ fontSize: adaptive.subtitleClamp }}
              className="max-w-xl text-slate-300/90 leading-relaxed"
            >
              {isEn
                ? 'Six live NASA satellite streams, WebGL 3D Earth twin and Mann-Kendall statistical rigor — built for climate, agro and strategic decisions.'
                : 'Seis órbitas NASA ao vivo, gêmeo terrestre 3D em WebGL e rigor estatístico Mann-Kendall — construído para clima, agro e decisão estratégica.'}
            </p>
          </motion.div>

          <motion.div variants={fadeUp} custom={2} className="flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={motionOn ? { y: -2, scale: 1.02 } : undefined}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavegarModulo?.('globo_capa')}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_34px_-8px_rgba(217,70,239,0.7)] cursor-pointer"
            >
              {/* Brilho que atravessa o botão */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/25 blur-md transition-transform duration-700 group-hover:translate-x-[420%]"
              />
              <Globe className="w-4 h-4" />
              <span>{isEn ? 'Launch 3D Globe' : 'Abrir Globo 3D'}</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={motionOn ? { y: -2 } : undefined}
              whileTap={{ scale: 0.98 }}
              onClick={() =>
                onScrollToGrid ? onScrollToGrid() : onNavegarModulo?.('central_ao_vivo')
              }
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] hover:border-white/25 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-colors cursor-pointer"
            >
              <Rocket className="w-4 h-4 text-cyan-300" />
              <span>{isEn ? 'See 06 Live Screens' : 'Ver 06 Telas Ao Vivo'}</span>
            </motion.button>
          </motion.div>

          {/* 3 cards glass de fatos verificados */}
          <div className="grid grid-cols-3 gap-3">
            {statPillars.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  variants={fadeUp}
                  custom={3 + i}
                  whileHover={motionOn ? { y: -4 } : undefined}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-4 backdrop-blur-md transition-colors hover:border-fuchsia-400/40 hover:bg-white/[0.06]"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-fuchsia-300/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100"
                  />
                  <Icon className="mb-2 h-4 w-4 text-fuchsia-300/90" />
                  <div className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    {item.value}
                  </div>
                  <div className="text-[11px] font-bold text-slate-200 mt-0.5">{item.label}</div>
                  <div className="text-[10px] text-slate-400 truncate">{item.sub}</div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* ================================================================ */}
        {/* COLUNA DIREITA: janela Live Preview flutuante                    */}
        {/* ================================================================ */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
          className="lg:col-span-6 relative"
        >
          {/* Halo de luz atrás da janela */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-[36px] bg-[radial-gradient(ellipse_at_center,rgba(192,132,252,0.35),rgba(34,211,238,0.12)_55%,transparent_75%)] blur-2xl"
          />

          <motion.div
            animate={motionOn ? { y: [0, -8, 0] } : undefined}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="relative rounded-2xl border border-white/15 bg-[#0D091B]/90 backdrop-blur-xl shadow-[0_30px_80px_-18px_rgba(0,0,0,0.9),0_0_60px_-20px_rgba(192,132,252,0.45)] overflow-hidden"
          >
            {/* Barra da janela */}
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/90" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                <span className="ml-2 text-[11px] font-semibold text-slate-300">
                  Live Preview <span className="text-slate-500">• NASA Stack 2.0</span>
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {isEn ? `Cycle #${cycleNumber}` : `Ciclo #${cycleNumber}`}
              </span>
            </div>

            <div className="p-4 space-y-3.5">
              {/* --- Destaque principal com a Terra à noite (NASA Black Marble) --- */}
              <div className="group relative overflow-hidden rounded-xl border border-white/10 min-h-[170px] bg-[#0b0618]">
                <motion.img
                  src="/textures/earth-night.jpg"
                  alt={isEn ? 'Earth at night — NASA Black Marble' : 'Terra à noite — NASA Black Marble'}
                  initial={{ scale: 1.15 }}
                  animate={motionOn ? { scale: [1.15, 1.22, 1.15], x: ['0%', '-3%', '0%'] } : { scale: 1.15 }}
                  transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute right-0 top-0 h-full w-[72%] object-cover [filter:brightness(2.4)_saturate(1.6)_hue-rotate(-12deg)]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0b0618] via-[#0b0618]/55 to-fuchsia-900/5" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0618]/70 via-transparent to-violet-900/10" />

                <div className="relative z-10 flex h-full min-h-[170px] flex-col justify-between p-5">
                  <div className="space-y-2 max-w-[60%]">
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-fuchsia-300 font-bold">
                      <Sparkles className="w-3 h-3" />
                      {isEn ? 'MVP29 Flagship' : 'Locomotiva MVP29'}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black leading-tight">
                      <span className="bg-gradient-to-r from-white via-fuchsia-100 to-violet-200 bg-clip-text text-transparent">
                        {isEn ? 'Global Earth & Climate Command' : 'Comando Global Terra & Clima'}
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-300/90">
                      {isEn ? 'Climate • Agro • Civil Defense' : 'Clima • Agro • Defesa Civil'}
                    </p>
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onNavegarModulo?.('globo_capa')}
                      className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-gradient-to-r from-fuchsia-500 to-violet-500 px-3.5 py-2 text-[11px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(217,70,239,0.7)] hover:brightness-110 transition-all cursor-pointer"
                    >
                      {isEn ? 'Open 3D Twin' : 'Abrir Gêmeo 3D'}
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                    <span className="text-[9px] text-slate-400/80">
                      {isEn ? 'Night lights: NASA Black Marble' : 'Luzes noturnas: NASA Black Marble'}
                    </span>
                  </div>
                </div>
              </div>

              {/* --- 2 cards quadrados (padrão da referência) --- */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SquareCard
                  motionOn={motionOn}
                  accent="cyan"
                  icon={<Satellite className="w-3.5 h-3.5 text-cyan-300" />}
                  title={isEn ? 'Live Telemetry' : 'Telemetria Ao Vivo'}
                  description={
                    isEn
                      ? 'NASA POWER, MODIS, EMIT & NISAR direct feeds.'
                      : 'Leituras diretas NASA POWER, MODIS, EMIT e NISAR.'
                  }
                  cta={isEn ? 'Open Hub' : 'Abrir Central'}
                  onClick={() => onNavegarModulo?.('central_ao_vivo')}
                  visual={<OrbitThumb src={nasaThumbUrl(telemetriaImagemUrl)} motionOn={motionOn} />}
                />
                <SquareCard
                  motionOn={motionOn}
                  accent="fuchsia"
                  icon={<ShieldCheck className="w-3.5 h-3.5 text-fuchsia-300" />}
                  title={isEn ? '7-Layer Defense' : 'Defesa 7 Camadas'}
                  description={
                    isEn
                      ? 'HSTS preload, rate limit & zero client keys.'
                      : 'HSTS preload, rate limit e zero chaves no cliente.'
                  }
                  cta={isEn ? 'Audit Security' : 'Auditar Defesa'}
                  onClick={() => onNavegarModulo?.('painel_seguranca')}
                  visual={<ShieldRings motionOn={motionOn} />}
                />
              </div>

              {/* --- Painel ao vivo (somente leituras reais) --- */}
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <Radio className="w-3.5 h-3.5 text-emerald-400" />
                    {isEn ? 'Live Panel' : 'Painel ao Vivo'}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 truncate">
                    {liveLoading
                      ? isEn
                        ? 'fetching real readings…'
                        : 'consultando leituras reais…'
                      : liveUpdatedAt || (isEn ? 'no connection' : 'sem conexão')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  {/* Destaque com mini-gráfico real */}
                  <div className="sm:col-span-2 relative overflow-hidden rounded-lg border border-fuchsia-400/25 bg-gradient-to-br from-fuchsia-600/25 via-violet-700/20 to-cyan-600/10 p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-fuchsia-200">
                      <CloudRain className="w-3 h-3" />
                      {isEn ? 'Forecast rain • Sorocaba' : 'Chuva prevista • Sorocaba'}
                    </div>
                    {sparkline ? (
                      <>
                        <div className="mt-1 text-lg font-black text-white">
                          {sparkline.total.toLocaleString(isEn ? 'en-US' : 'pt-BR')} mm
                        </div>
                        <div className="text-[10px] text-slate-300">
                          {isEn
                            ? `next ${sparkline.days} days • peak ${sparkline.peak} mm`
                            : `próximos ${sparkline.days} dias • pico ${sparkline.peak.toLocaleString('pt-BR')} mm`}
                        </div>
                        <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="mt-1.5 h-9 w-full">
                          <defs>
                            <linearGradient id="hero-spark-fill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#e879f9" stopOpacity="0.45" />
                              <stop offset="100%" stopColor="#e879f9" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <polygon points={`0,32 ${sparkline.points} 100,32`} fill="url(#hero-spark-fill)" />
                          <motion.polyline
                            points={sparkline.points}
                            fill="none"
                            stroke="#f0abfc"
                            strokeWidth="1.6"
                            vectorEffect="non-scaling-stroke"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1.4, ease: 'easeOut' }}
                          />
                        </svg>
                      </>
                    ) : (
                      <div className="mt-2 text-[11px] text-slate-400">
                        {liveLoading
                          ? isEn
                            ? 'Loading real series…'
                            : 'Carregando série real…'
                          : isEn
                          ? 'No real series right now.'
                          : 'Sem série real neste momento.'}
                      </div>
                    )}
                  </div>

                  {/* 4 leituras reais */}
                  <div className="sm:col-span-3 grid grid-cols-2 gap-2.5">
                    {metrics.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 min-w-0"
                      >
                        <div className="flex items-center gap-1 text-[9px] uppercase tracking-wide text-slate-400 truncate">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              m.live ? 'bg-emerald-400' : 'bg-slate-600'
                            }`}
                          />
                          <span className="truncate">{m.label}</span>
                        </div>
                        <motion.div
                          key={m.headline}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-0.5 text-[13px] font-black text-white truncate"
                          title={m.headline}
                        >
                          {m.headline}
                        </motion.div>
                        <div className="text-[9px] text-slate-400 truncate" title={m.detail ?? ''}>
                          {m.live ? m.detail ?? ' ' : isEn ? 'no live reading' : 'sem leitura ao vivo'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chips inferiores */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { icon: Layers, txt: 'WebGL 3D' },
                  { icon: Satellite, txt: 'SGP4' },
                  { icon: ShieldCheck, txt: 'LGPD' },
                ].map(({ icon: Icon, txt }) => (
                  <span
                    key={txt}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-semibold text-slate-200"
                  >
                    <Icon className="w-3 h-3 text-violet-300" />
                    {txt}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Subcomponentes visuais
// ---------------------------------------------------------------------------

interface SquareCardProps {
  motionOn: boolean;
  accent: 'cyan' | 'fuchsia';
  icon: React.ReactNode;
  title: string;
  description: string;
  cta: string;
  onClick: () => void;
  visual: React.ReactNode;
}

const ACCENTS = {
  cyan: {
    border: 'hover:border-cyan-400/50',
    glow: 'group-hover:shadow-[0_0_40px_-10px_rgba(34,211,238,0.55)]',
    wash: 'from-cyan-500/15',
    button: 'from-cyan-500 to-sky-500',
  },
  fuchsia: {
    border: 'hover:border-fuchsia-400/50',
    glow: 'group-hover:shadow-[0_0_40px_-10px_rgba(217,70,239,0.55)]',
    wash: 'from-fuchsia-500/15',
    button: 'from-fuchsia-500 to-violet-500',
  },
} as const;

function SquareCard({ motionOn, accent, icon, title, description, cta, onClick, visual }: SquareCardProps) {
  const a = ACCENTS[accent];
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={motionOn ? { y: -5 } : undefined}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={`group relative min-h-[168px] overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${a.wash} via-white/[0.03] to-transparent p-4 text-left transition-[border-color,box-shadow] duration-300 ${a.border} ${a.glow} cursor-pointer`}
    >
      <div className="absolute right-3 top-3 h-[84px] w-[84px]">{visual}</div>

      <div className="relative z-10 flex h-full flex-col justify-between gap-3">
        <div className="space-y-1.5 pr-[92px]">
          <span className="flex items-center gap-1.5 text-sm font-bold text-white">
            {icon}
            {title}
          </span>
          <p className="text-[11px] leading-relaxed text-slate-400">{description}</p>
        </div>
        <span
          className={`inline-flex w-fit items-center gap-1 rounded-md bg-gradient-to-r ${a.button} px-2.5 py-1 text-[10px] font-bold text-white shadow-md transition-transform group-hover:translate-x-0.5`}
        >
          {cta}
          <ArrowUpRight className="w-3 h-3" />
        </span>
      </div>
    </motion.button>
  );
}

/** Miniatura NASA com anel orbital girando e satélite em órbita. */
function OrbitThumb({ src, motionOn }: { src: string; motionOn: boolean }) {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-2 overflow-hidden rounded-full border border-cyan-300/30 shadow-[0_0_24px_-4px_rgba(34,211,238,0.6)]">
        <img
          src={src}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
      </div>
      <motion.div
        aria-hidden="true"
        animate={motionOn ? { rotate: 360 } : undefined}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 rounded-full border border-dashed border-cyan-300/50"
      >
        <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9]" />
      </motion.div>
    </div>
  );
}

/** Escudo com 7 anéis concêntricos (as 7 camadas de defesa) em rotação alternada. */
function ShieldRings({ motionOn }: { motionOn: boolean }) {
  const rings = Array.from({ length: 7 }, (_, i) => i);
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(217,70,239,0.35),transparent_70%)] blur-md" />
      {rings.map((i) => {
        const inset = i * 5.5;
        return (
          <motion.div
            key={i}
            aria-hidden="true"
            animate={motionOn ? { rotate: i % 2 === 0 ? 360 : -360 } : undefined}
            transition={{ duration: 10 + i * 2, repeat: Infinity, ease: 'linear' }}
            style={{ inset }}
            className={`absolute rounded-full border ${
              i % 2 === 0 ? 'border-fuchsia-300/50 border-dashed' : 'border-violet-300/35'
            }`}
          />
        );
      })}
      <div className="absolute inset-0 flex items-center justify-center">
        <ShieldCheck className="h-5 w-5 text-fuchsia-200 drop-shadow-[0_0_8px_rgba(240,171,252,0.9)]" />
      </div>
    </div>
  );
}
