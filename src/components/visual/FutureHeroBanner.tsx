'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react';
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
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getHeroAdaptiveConfig,
  getHeroLiveMetrics,
  getHeroSparkline,
  nasaThumbUrl,
  type HeroLiveSource,
} from '@/lib/visual/heroConfig';
import {
  buildOrbitalDeck,
  wrapDeckIndex,
  type DeckLiveInput,
  type DeckSatInput,
} from '@/lib/visual/orbitalDeck';
import { SquareCard, OrbitThumb, RingsVisual, Sparkline } from './cosmicPrimitives';
import { SatCardBody, DeckHand, type DeckHandItem } from './OrbitalCardDeck';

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
  liveCards: Record<string, HeroLiveSource & DeckLiveInput>;
  liveLoading: boolean;
  /** As 6 telas de satélite que viram cartas do baralho. */
  telas: DeckSatInput[];
  onNavegarModulo?: (aba: AbaDestino) => void;
  onScrollToGrid?: () => void;
  /** Abre a tela completa (roleta) do satélite escolhido. */
  onOpenSatellite?: (idSatelite: string) => void;
}

const DECK_INTERVAL_MS = 9000;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: 'easeOut' },
  }),
};

/**
 * Capa Hero — Padrão Cosmic Glass MVP29 + Baralho de Cartas Orbitais.
 * Coluna esquerda: posicionamento, título, CTAs e 3 cards de fatos verificados.
 * Coluna direita: baralho com 7 cartas no mesmo layout (Comando + 6 satélites),
 * girando sozinho e com a "mão" de cartas para o usuário escolher.
 */
export function FutureHeroBanner({
  isEn,
  cycleNumber,
  liveUpdatedAt,
  liveCards,
  liveLoading,
  telas,
  onNavegarModulo,
  onScrollToGrid,
  onOpenSatellite,
}: FutureHeroBannerProps) {
  const reduceMotion = useReducedMotion();
  const adaptive = getHeroAdaptiveConfig({
    isMobile: false,
    prefersReducedMotion: Boolean(reduceMotion),
  });
  const motionOn = adaptive.enableHeavyMotion;

  const metrics = getHeroLiveMetrics(liveCards, isEn);
  const sparkline = getHeroSparkline(liveCards);
  const deck = useMemo(() => buildOrbitalDeck(telas, liveCards, isEn), [telas, liveCards, isEn]);

  // 0 = carta de Comando; 1..6 = cartas orbitais
  const totalCards = deck.length + 1;
  const [active, setActive] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playCardFlipSound = () => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();

      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.055);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let k = 0; k < bufferSize; k += 1) {
        const env = Math.sin((k / bufferSize) * Math.PI);
        data[k] = (Math.random() * 2 - 1) * env * 0.22;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(2600, now + 0.05);
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } catch {
      // Silencioso caso o navegador bloqueie áudio antes do 1º gesto
    }
  };

  useEffect(() => {
    if (!autoPlay || hovered || !motionOn || totalCards <= 1) return;
    const t = window.setInterval(() => setActive((a) => wrapDeckIndex(a, totalCards, 1)), DECK_INTERVAL_MS);
    return () => window.clearInterval(t);
  }, [autoPlay, hovered, motionOn, totalCards]);

  const choose = (i: number) => {
    if (i !== active) {
      setActive(i);
      playCardFlipSound();
    }
    setAutoPlay(false);
  };

  const selectFromHover = (i: number) => {
    if (i !== active) {
      setActive(i);
      playCardFlipSound();
    }
  };

  const step = (s: number) => choose(wrapDeckIndex(active, totalCards, s));

  const openFull = (id: string) => {
    if (onOpenSatellite) onOpenSatellite(id);
    else onScrollToGrid?.();
  };

  const handItems: DeckHandItem[] = [
    { key: 'comando', label: isEn ? 'CMD' : 'CMD', thumb: null, live: Boolean(sparkline) },
    ...deck.map((c) => ({
      key: c.id,
      label: c.tela.replace('TELA ', 'T'),
      thumb: c.thumbUrl,
      live: c.reading.status === 'live',
    })),
  ];

  const activeSat = active > 0 ? deck[active - 1] : null;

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
        {/* COLUNA ESQUERDA                                                  */}
        {/* ================================================================ */}
        <motion.div initial="hidden" animate="show" className="lg:col-span-6 flex flex-col gap-7">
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

            <p style={{ fontSize: adaptive.subtitleClamp }} className="max-w-xl text-slate-300/90 leading-relaxed">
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
              onClick={() => (onScrollToGrid ? onScrollToGrid() : onNavegarModulo?.('central_ao_vivo'))}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] hover:border-white/25 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-colors cursor-pointer"
            >
              <Rocket className="w-4 h-4 text-cyan-300" />
              <span>{isEn ? 'See 06 Live Screens' : 'Ver 06 Telas Ao Vivo'}</span>
            </motion.button>
          </motion.div>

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
                  <div className="text-xl sm:text-2xl font-black text-white tracking-tight">{item.value}</div>
                  <div className="text-[11px] font-bold text-slate-200 mt-0.5">{item.label}</div>
                  <div className="text-[10px] text-slate-400 truncate">{item.sub}</div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* ================================================================ */}
        {/* COLUNA DIREITA: BARALHO DE CARTAS ORBITAIS                       */}
        {/* ================================================================ */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="lg:col-span-6 relative"
        >
          {/* Halo de luz atrás do baralho */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-[36px] bg-[radial-gradient(ellipse_at_center,rgba(192,132,252,0.35),rgba(34,211,238,0.12)_55%,transparent_75%)] blur-2xl"
          />

          <motion.div
            animate={motionOn ? { y: [0, -8, 0] } : undefined}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="relative"
          >
            {/* Cartas de trás (efeito de baralho) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-3 translate-y-3 rotate-[3deg] rounded-2xl border border-white/10 bg-[#120c24]/80"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -translate-x-2 translate-y-1.5 -rotate-[2deg] rounded-2xl border border-amber-300/15 bg-[#0f0a20]/85"
            />

            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={active}
                initial={motionOn ? { opacity: 0, x: 90, rotate: 6, scale: 0.94 } : { opacity: 0 }}
                animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                exit={motionOn ? { opacity: 0, x: -90, rotate: -6, scale: 0.94 } : { opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="relative rounded-2xl border border-white/15 bg-[#0D091B]/95 backdrop-blur-xl shadow-[0_30px_80px_-18px_rgba(0,0,0,0.9),0_0_60px_-20px_rgba(192,132,252,0.45)] overflow-hidden"
              >
                {/* Barra da janela / carta */}
                <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500/90" />
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400/90" />
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400/90" />
                    <span className="ml-2 truncate text-[11px] font-semibold text-slate-300">
                      {activeSat ? (
                        <>
                          {isEn ? 'Orbital Card' : 'Carta Orbital'}{' '}
                          <span className="text-slate-500">• {activeSat.tela}</span>
                        </>
                      ) : (
                        <>
                          Live Preview <span className="text-slate-500">• NASA Stack 2.0</span>
                        </>
                      )}
                    </span>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-mono text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {isEn ? `Card ${active + 1}/${totalCards}` : `Carta ${active + 1}/${totalCards}`}
                    <span className="text-slate-500">• {isEn ? `Cycle #${cycleNumber}` : `Ciclo #${cycleNumber}`}</span>
                  </span>
                </div>

                {activeSat ? (
                  <SatCardBody
                    card={activeSat}
                    isEn={isEn}
                    motionOn={motionOn}
                    liveLoading={liveLoading}
                    onOpenFull={openFull}
                  />
                ) : (
                  <CommandCardBody
                    isEn={isEn}
                    motionOn={motionOn}
                    liveLoading={liveLoading}
                    liveUpdatedAt={liveUpdatedAt}
                    metrics={metrics}
                    sparkline={sparkline}
                    onNavegarModulo={onNavegarModulo}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Controles + mão de cartas */}
          <div className="relative mt-5 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={isEn ? 'Previous card' : 'Carta anterior'}
              className="rounded-lg border border-white/15 bg-white/[0.05] p-1.5 text-white hover:bg-white/[0.1] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/40 bg-white/[0.04] px-3 py-1.5 text-[10px] font-mono font-bold text-amber-200 hover:bg-white/[0.08] cursor-pointer"
            >
              {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {autoPlay
                ? hovered
                  ? isEn
                    ? 'PAUSED ON HOVER'
                    : 'PAUSADO NO MOUSE'
                  : isEn
                  ? 'DECK SPINNING'
                  : 'BARALHO GIRANDO'
                : isEn
                ? 'SPIN DECK'
                : 'GIRAR BARALHO'}
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={isEn ? 'Next card' : 'Próxima carta'}
              className="rounded-lg border border-white/15 bg-white/[0.05] p-1.5 text-white hover:bg-white/[0.1] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label={isEn ? 'Toggle card flip sound' : 'Alternar som ao girar cartas'}
              title={isEn ? 'Card flip sound' : 'Som ao girar o baralho'}
              className={`rounded-lg border p-1.5 cursor-pointer transition-colors ${
                soundEnabled
                  ? 'border-cyan-400/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
                  : 'border-white/15 bg-white/[0.05] text-slate-400 hover:bg-white/[0.1]'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
          <DeckHand
            items={handItems}
            active={active}
            onSelect={choose}
            onHoverSelect={selectFromHover}
            motionOn={motionOn}
            isEn={isEn}
          />
        </motion.div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Carta de Comando (a carta inicial do baralho)
// ---------------------------------------------------------------------------

function CommandCardBody({
  isEn,
  motionOn,
  liveLoading,
  liveUpdatedAt,
  metrics,
  sparkline,
  onNavegarModulo,
}: {
  isEn: boolean;
  motionOn: boolean;
  liveLoading: boolean;
  liveUpdatedAt: string | null;
  metrics: ReturnType<typeof getHeroLiveMetrics>;
  sparkline: ReturnType<typeof getHeroSparkline>;
  onNavegarModulo?: (aba: AbaDestino) => void;
}) {
  return (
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

      {/* --- 2 cards quadrados --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <SquareCard
          motionOn={motionOn}
          accent="cyan"
          icon={<Satellite className="w-3.5 h-3.5 text-cyan-300" />}
          title={isEn ? 'Live Telemetry' : 'Telemetria Ao Vivo'}
          description={
            isEn ? 'NASA POWER, MODIS, EMIT & NISAR direct feeds.' : 'Leituras diretas NASA POWER, MODIS, EMIT e NISAR.'
          }
          cta={isEn ? 'Open Hub' : 'Abrir Central'}
          onClick={() => onNavegarModulo?.('central_ao_vivo')}
          visual={
            <OrbitThumb
              src={nasaThumbUrl(
                'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001016/GSFC_20171208_Archive_e001016~orig.jpg',
              )}
              motionOn={motionOn}
            />
          }
        />
        <SquareCard
          motionOn={motionOn}
          accent="fuchsia"
          icon={<ShieldCheck className="w-3.5 h-3.5 text-fuchsia-300" />}
          title={isEn ? '7-Layer Defense' : 'Defesa 7 Camadas'}
          description={
            isEn ? 'HSTS preload, rate limit & zero client keys.' : 'HSTS preload, rate limit e zero chaves no cliente.'
          }
          cta={isEn ? 'Audit Security' : 'Auditar Defesa'}
          onClick={() => onNavegarModulo?.('painel_seguranca')}
          visual={
            <RingsVisual
              motionOn={motionOn}
              icon={<ShieldCheck className="h-5 w-5 text-fuchsia-200 drop-shadow-[0_0_8px_rgba(240,171,252,0.9)]" />}
            />
          }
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
                <Sparkline points={sparkline.points} id="hero-spark-fill" />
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

          <div className="sm:col-span-3 grid grid-cols-2 gap-2.5">
            {metrics.map((m) => (
              <div key={m.id} className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 min-w-0">
                <div className="flex items-center gap-1 text-[9px] uppercase tracking-wide text-slate-400 truncate">
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${m.live ? 'bg-emerald-400' : 'bg-slate-600'}`} />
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
  );
}
