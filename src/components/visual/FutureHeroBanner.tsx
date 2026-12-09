'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Globe,
  ShieldCheck,
  Satellite,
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
import { SatCardBody } from './OrbitalCardDeck';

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

function triggerCardFlipSound(audioCtxRef: React.MutableRefObject<AudioContext | null>) {
  if (typeof window === 'undefined') return;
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
}

/**
 * Capa Hero — Padrão Cosmic Glass MVP29 + Palco Carrossel 3D de 7 Cartas Orbitais.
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
    if (!soundEnabled) return;
    triggerCardFlipSound(audioCtxRef);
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

  const prevIdx = wrapDeckIndex(active, totalCards, -1);
  const nextIdx = wrapDeckIndex(active, totalCards, 1);

  const renderCardWindow = (idx: number) => {
    const sat = idx > 0 ? deck[idx - 1] : null;
    return (
      <div className="relative rounded-2xl border border-white/15 bg-[#0D091B]/95 backdrop-blur-xl shadow-[0_30px_80px_-18px_rgba(0,0,0,0.9),0_0_60px_-20px_rgba(192,132,252,0.45)] overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500/90" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400/90" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400/90" />
            <span className="ml-2 truncate text-[11px] font-semibold text-slate-300">
              {sat ? (
                <>
                  {isEn ? 'Orbital Card' : 'Carta Orbital'}{' '}
                  <span className="text-slate-500">• {sat.tela}</span>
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
            {isEn ? `Card ${idx + 1}/${totalCards}` : `Carta ${idx + 1}/${totalCards}`}
            <span className="text-slate-500">• {isEn ? `Cycle #${cycleNumber}` : `Ciclo #${cycleNumber}`}</span>
          </span>
        </div>

        {sat ? (
          <SatCardBody
            card={sat}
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
      </div>
    );
  };

  return (
    <section
      aria-label={isEn ? 'NASA Stack Brazil Hero' : 'Capa NASA Stack Brasil'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#070410] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 shadow-[0_30px_100px_-20px_rgba(168,85,247,0.32)]"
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
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      <div className="relative z-10 space-y-4">
        {/* Barra ultra-limpa do Palco de 7 Cartas */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-slate-200 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              {isEn
                ? 'NASA Galactic Problem Solver • 7 Interactive Orbital Cards'
                : 'NASA Galactic Problem Solver • 7 Cartas Orbitais Interativas'}
            </span>
          </div>

          {/* Controles compactos do Baralho + Botão Globo 3D */}
          <div className="flex flex-wrap items-center gap-2">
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
            <button
              type="button"
              onClick={() => onNavegarModulo?.('globo_capa')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-fuchsia-500 to-cyan-500 px-3 py-1.5 text-[11px] font-bold text-white shadow cursor-pointer hover:brightness-110"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{isEn ? '3D Globe' : 'Globo 3D'}</span>
            </button>
          </div>
        </div>

        {/* Palco Carrossel 3D das 7 Cartas (primeira dobra inteira, estilo PDF) */}
        <div className="relative flex items-center justify-center gap-4 lg:gap-6 py-1">
          {/* Carta Esquerda (passar o mouse ou clicar gira para ela) */}
          <div
            onMouseEnter={() => selectFromHover(prevIdx)}
            onClick={() => choose(prevIdx)}
            role="button"
            tabIndex={0}
            aria-label={isEn ? 'Previous orbital card' : 'Carta orbital anterior'}
            onKeyDown={(e) => e.key === 'Enter' && choose(prevIdx)}
            className="hidden lg:block w-[320px] xl:w-[380px] shrink-0 scale-[0.86] opacity-45 hover:opacity-80 transition-all duration-300 cursor-pointer select-none pointer-events-auto"
          >
            <div className="pointer-events-none">{renderCardWindow(prevIdx)}</div>
          </div>

          {/* Carta Central Ativa (protagonista) */}
          <div className="w-full max-w-[660px] shrink-0 relative z-20">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={active}
                initial={motionOn ? { opacity: 0, x: 70, rotate: 2, scale: 0.96 } : { opacity: 0 }}
                animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                exit={motionOn ? { opacity: 0, x: -70, rotate: -2, scale: 0.96 } : { opacity: 0 }}
                transition={{ duration: 0.38, ease: 'easeOut' }}
              >
                {renderCardWindow(active)}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Carta Direita (passar o mouse ou clicar gira para ela) */}
          <div
            onMouseEnter={() => selectFromHover(nextIdx)}
            onClick={() => choose(nextIdx)}
            role="button"
            tabIndex={0}
            aria-label={isEn ? 'Next orbital card' : 'Próxima carta orbital'}
            onKeyDown={(e) => e.key === 'Enter' && choose(nextIdx)}
            className="hidden lg:block w-[320px] xl:w-[380px] shrink-0 scale-[0.86] opacity-45 hover:opacity-80 transition-all duration-300 cursor-pointer select-none pointer-events-auto"
          >
            <div className="pointer-events-none">{renderCardWindow(nextIdx)}</div>
          </div>
        </div>

        {/* 7 Pílulas numeradas minimalistas (sem baralho duplicado embaixo) */}
        <div className="flex items-center justify-center gap-1.5">
          {Array.from({ length: totalCards }, (_, i) => {
            const ativo = i === active;
            return (
              <button
                key={i}
                type="button"
                onClick={() => choose(i)}
                onMouseEnter={() => selectFromHover(i)}
                aria-label={isEn ? `Card ${i + 1}` : `Carta ${i + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  ativo ? 'w-8 bg-amber-300' : 'w-2.5 bg-white/20 hover:bg-white/45'
                }`}
              />
            );
          })}
        </div>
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
