'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Play,
  Pause,
  Satellite,
  ExternalLink,
  Film,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  ArrowUpRight,
} from 'lucide-react';
import type { LiveCardTelemetry } from '@/app/api/nasa-live-cards/route';
import { nasaThumbUrl } from '@/lib/visual/heroConfig';
import { iaTickerFromLive } from '@/lib/visual/iaTicker';
import { IaTicker } from './IaTicker';

export interface SatelliteScreenItem {
  idSatelite: string;
  numeroTela: string;
  codigoCursor: string;
  nomeSateliteMissao: string;
  endpointApiOficial: string;
  regiaoMonitorada: string;
  coordenadas: string;
  variavelMedida: string;
  unidade: string;
  resolucaoTemporal: string;
  serieBase: number[];
  blurHashCor: string;
  videoSateliteReferenciaUrl: string;
  videoMp4PublicDomainNasa: string;
  imagemSateliteGratuitaNasa: string;
  portalSateliteReferenciaUrl: string;
  tituloVideoSatelite: string;
  licencaValidadaEngenheiro: string;
  corFeixeOrbital: string;
}

export interface OrbitalRouletteShowcaseProps<T extends SatelliteScreenItem> {
  telas: T[];
  liveCards: Record<string, LiveCardTelemetry>;
  liveLoading: boolean;
  videosPausados: Record<string, boolean>;
  tickTempoReal: number;
  liveUpdatedAt: string | null;
  isEn: boolean;
  onAlternarPlayVideo: (idSatelite: string) => void;
  onAbrirPlayerInline: (sat: T) => void;
  /** Pedido externo (carta do baralho) para destacar um satélite. */
  focusRequest?: { id: string; nonce: number } | null;
}

/**
 * Roleta Spotlight (Padrão Cosmic Glass MVP29 + Filetes Dourados MVP HOLDING):
 * - 1 Card Maior em Destaque (50% Vídeo NASA / 50% Telemetria + Gráfico SVG)
 * - 2 Cards Menores lado a lado abaixo (próximos da fila em looping)
 * - Hover ou clique nos cards menores promove para o destaque
 * - Paginação inferior + Play/Pause automático da roleta
 */
export function OrbitalRouletteShowcase<T extends SatelliteScreenItem>({
  telas,
  liveCards,
  liveLoading,
  videosPausados,
  tickTempoReal,
  liveUpdatedAt,
  isEn,
  onAlternarPlayVideo,
  onAbrirPlayerInline,
  focusRequest,
}: OrbitalRouletteShowcaseProps<T>) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoLoop, setAutoLoop] = useState(true);
  const motionOn = !useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  // Ajuste de estado durante o render (padrão React) quando chega um novo pedido de foco.
  const [handledNonce, setHandledNonce] = useState(0);
  if (focusRequest && focusRequest.nonce !== handledNonce) {
    setHandledNonce(focusRequest.nonce);
    const idx = telas.findIndex((t) => t.idSatelite === focusRequest.id);
    if (idx >= 0) {
      setActiveIndex(idx);
      setAutoLoop(false);
    }
  }

  const total = telas.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;

  useEffect(() => {
    if (!autoLoop || isHovered || total <= 1) return;
    if (typeof window !== 'undefined') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [autoLoop, isHovered, total]);

  if (total === 0) return null;

  const activeSat = telas[safeIndex];
  const secondarySats =
    total > 1
      ? [
          { sat: telas[(safeIndex + 1) % total], idx: (safeIndex + 1) % total },
          ...(total > 2
            ? [{ sat: telas[(safeIndex + 2) % total], idx: (safeIndex + 2) % total }]
            : []),
        ]
      : [];

  const pausado = !!videosPausados[activeSat.idSatelite];
  const live = liveCards[activeSat.idSatelite];
  const serieViva =
    live?.serieReal && live.serieReal.length >= 4 ? live.serieReal : activeSat.serieBase;
  const usandoSerieReal = Boolean(live?.serieReal && live.serieReal.length >= 4);
  const maxVal = Math.max(...serieViva, 1);
  const minVal = Math.min(...serieViva, 0);
  const amplitude = Math.max(maxVal - minVal, 0.1);

  const pontosPolyline = serieViva
    .map((v, i) => {
      const x = 18 + (i / Math.max(serieViva.length - 1, 1)) * 324;
      const y = 78 - ((v - minVal) / amplitude) * 58;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const scanX = pausado ? 180 : 40 + ((tickTempoReal * 28 + safeIndex * 55) % 280);
  const satX = pausado ? 180 : 35 + ((tickTempoReal * 22 + safeIndex * 45) % 290);
  const satY = 38 + Math.sin((tickTempoReal + safeIndex) * 0.6) * 14;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative rounded-[28px] border border-amber-400/50 bg-[#090616]/95 p-4 sm:p-5 shadow-[0_28px_90px_-20px_rgba(0,0,0,0.9),0_0_50px_-18px_rgba(251,191,36,0.22)] overflow-hidden space-y-4"
    >
      {/* Filete Dourado Superior Luminoso */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-amber-400/90 to-transparent"
      />

      {/* Barra estilo macOS Live Preview + Controle da Roleta */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/90" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
          </div>
          <span className="ml-1 text-[11px] font-mono font-bold text-amber-200/90">
            {isEn
              ? `Orbital Roulette • ${activeSat.numeroTela} of 0${total}`
              : `Roleta Orbital • ${activeSat.numeroTela} de 0${total}`}
          </span>
          {isHovered && autoLoop && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/30">
              {isEn ? 'Paused on hover' : 'Pausada no mouse'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoLoop((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-slate-900/90 hover:bg-slate-800 px-2.5 py-1 text-[10px] font-mono font-bold text-amber-300 cursor-pointer transition-colors"
          >
            <RotateCw className={`w-3 h-3 ${autoLoop && !isHovered ? 'animate-spin' : ''}`} />
            <span>{autoLoop ? (isEn ? 'LOOP: ON' : 'ROLETA: ON') : 'ROLETA: OFF'}</span>
          </button>

          <button
            type="button"
            onClick={goPrev}
            aria-label={isEn ? 'Previous satellite' : 'Satélite anterior'}
            className="p-1.5 rounded-lg border border-white/15 bg-slate-900/90 hover:bg-slate-800 text-white cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={isEn ? 'Next satellite' : 'Próximo satélite'}
            className="p-1.5 rounded-lg border border-white/15 bg-slate-900/90 hover:bg-slate-800 text-white cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 1. CARD MAIOR EM DESTAQUE (SPOTLIGHT — TODAS AS INFORMAÇÕES)        */}
      {/* =================================================================== */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSat.idSatelite}
          initial={{ opacity: 0, y: 12, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.99 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className={`relative rounded-2xl bg-gradient-to-br ${activeSat.blurHashCor} border border-amber-400/80 ring-1 ring-amber-300/35 shadow-[0_0_32px_rgba(251,191,36,0.16)] overflow-hidden grid grid-cols-1 lg:grid-cols-12`}
        >
          {/* Faixa de IA do satélite em destaque (largura total do card) */}
          <div className="lg:col-span-12 bg-slate-950/80 px-3 pt-3 sm:px-4">
            <IaTicker
              messages={iaTickerFromLive(live, activeSat, isEn, liveLoading)}
              isEn={isEn}
              motionOn={motionOn}
            />
          </div>

          {/* Metade Esquerda: Dados Técnicos Homologados + Gráfico SVG */}
          <div className="lg:col-span-6 p-4 sm:p-5 flex flex-col justify-between gap-3.5 bg-slate-950/75 backdrop-blur-md">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-slate-900 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-black flex items-center gap-1.5">
                  <Satellite className="w-3 h-3 text-emerald-400 animate-pulse" />
                  <span>
                    {activeSat.numeroTela} • {activeSat.idSatelite}
                  </span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {activeSat.codigoCursor} • {activeSat.resolucaoTemporal}
                </span>
              </div>

              <h4 className="text-base sm:text-lg font-black text-white leading-snug">
                {activeSat.nomeSateliteMissao}
              </h4>

              <p className="text-[11px] font-mono text-cyan-200/90 truncate">
                API: {activeSat.endpointApiOficial}
              </p>
              <p className="text-[11px] text-slate-300">
                <strong className="text-slate-200">{isEn ? 'Region:' : 'Região:'}</strong>{' '}
                {activeSat.regiaoMonitorada}
              </p>
            </div>

            {/* Gráfico SVG em Tempo Real */}
            <div className="p-3 rounded-xl bg-slate-950/90 border border-amber-400/30 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono">
                <span className="text-slate-300 font-bold truncate max-w-[220px]">
                  {activeSat.variavelMedida}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded font-black ${
                    usandoSerieReal
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {usandoSerieReal
                    ? isEn
                      ? `LIVE • ${live?.valorPrincipal}`
                      : `AO VIVO • ${live?.valorPrincipal}`
                    : isEn
                    ? 'Illustrative series'
                    : 'Série ilustrativa'}
                </span>
              </div>

              <svg viewBox="0 0 360 90" className="w-full h-20">
                <line
                  x1="12"
                  y1="45"
                  x2="348"
                  y2="45"
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                />
                <polyline
                  fill="none"
                  stroke={usandoSerieReal ? '#22d3ee' : '#f59e0b'}
                  strokeWidth="3"
                  points={pontosPolyline}
                />
                {serieViva.map((v, i) => {
                  const x = 18 + (i / Math.max(serieViva.length - 1, 1)) * 324;
                  const y = 78 - ((v - minVal) / amplitude) * 58;
                  return (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r={i === serieViva.length - 1 ? 4.5 : 2.5}
                      fill={i === serieViva.length - 1 ? '#10b981' : '#38bdf8'}
                    />
                  );
                })}
              </svg>
            </div>

            {/* Leitura & Ação da IA em Tempo Real (100% Real ou "Não sei" honesto — D6) */}
            <div
              className={`p-3 rounded-xl border space-y-1 text-[11px] ${
                live?.nivelAlerta === 'CHUVA_FORTE_PREVISTA'
                  ? 'bg-red-950/40 border-red-500/50'
                  : live?.nivelAlerta === 'ATENCAO_HIDRICA'
                  ? 'bg-amber-950/35 border-amber-500/45'
                  : live?.nivelAlerta === 'INDISPONIVEL' || !live
                  ? 'bg-slate-900/90 border-slate-700'
                  : 'bg-slate-950/80 border-emerald-500/35'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono font-bold">
                <span className="text-emerald-300">
                  🤖{' '}
                  {liveLoading
                    ? isEn
                      ? 'LOADING LIVE READING...'
                      : 'CONSULTANDO DADO AO VIVO...'
                    : !live
                    ? isEn
                      ? 'NO LIVE READING'
                      : 'SEM LEITURA AO VIVO'
                    : isEn
                    ? 'LIVE AI TELEMETRY'
                    : 'IA AO VIVO • DADO DE MODELO (OPEN-METEO)'}
                </span>
                <span className="text-slate-400">
                  {live?.atualizadoEmBrt || liveUpdatedAt || '...'}
                </span>
              </div>
              <p className="text-slate-200 leading-relaxed">
                {liveLoading
                  ? isEn
                    ? 'Fetching exact real-time data for this coordinate...'
                    : 'Consultando dados exatos em tempo real para esta coordenada...'
                  : live
                  ? isEn
                    ? live.resumoEn
                    : live.resumoPt
                  : isEn
                  ? `Cannot report live satellite conditions at ${liveUpdatedAt || 'this moment'}.`
                  : `Não sei informar o que está acontecendo neste satélite no momento (${
                      liveUpdatedAt || 'sem conexão'
                    }).`}
              </p>
              {live?.fonteReal && (
                <div className="text-[10px] font-mono text-cyan-300/90 pt-1 border-t border-white/10">
                  📡 {isEn ? 'Source:' : 'Fonte:'} {live.fonteReal} • {live.janelaPrevisao}
                </div>
              )}
            </div>

            {/* Botões de Ação do Card em Destaque */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onAbrirPlayerInline(activeSat)}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-fuchsia-500 to-violet-500 hover:brightness-110 text-white font-mono text-[10px] font-black flex items-center gap-1.5 cursor-pointer shadow transition-all"
              >
                <Play className="w-3 h-3" />
                <span>{isEn ? 'WATCH MP4 INLINE' : 'ASSISTIR MP4 NA CAPA'}</span>
              </button>

              <a
                href={activeSat.videoSateliteReferenciaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-[10px] font-black flex items-center gap-1 shadow transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                <span>{isEn ? 'OFFICIAL NASA VIDEO' : 'VÍDEO OFICIAL NASA'}</span>
              </a>

              <a
                href={activeSat.portalSateliteReferenciaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold flex items-center gap-1 transition-colors"
              >
                <span>{isEn ? 'LIVE DATA' : 'DADOS AO VIVO'}</span>
              </a>
            </div>
          </div>

          {/* Metade Direita: Tela de Vídeo NASA + Vetor Orbital 60 FPS */}
          <div className="lg:col-span-6 relative min-h-[290px] sm:min-h-[320px] bg-slate-950 border-t lg:border-t-0 lg:border-l border-amber-400/40 overflow-hidden flex flex-col justify-between select-none">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-55 transition-transform duration-1000"
              style={{
                backgroundImage: `url('${activeSat.imagemSateliteGratuitaNasa}')`,
              }}
            />

            {!pausado && (
              <video
                key={activeSat.videoMp4PublicDomainNasa}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                poster={activeSat.imagemSateliteGratuitaNasa}
                onClick={() => onAbrirPlayerInline(activeSat)}
                className="absolute inset-0 w-full h-full object-cover opacity-85 cursor-pointer"
              >
                <source src={activeSat.videoMp4PublicDomainNasa} type="video/mp4" />
              </video>
            )}

            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-transparent to-slate-950/90 pointer-events-none" />

            <svg
              viewBox="0 0 360 190"
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
            >
              <path
                d="M 10 65 Q 180 10 350 65"
                fill="none"
                stroke={activeSat.corFeixeOrbital}
                strokeWidth="1.5"
                strokeDasharray="5 4"
                strokeOpacity="0.8"
              />
              <polygon
                points={`${satX},${satY} ${Math.max(10, scanX - 45)},175 ${Math.min(350, scanX + 45)},175`}
                fill={activeSat.corFeixeOrbital}
                fillOpacity="0.22"
              />
              <line
                x1={satX}
                y1={satY}
                x2={scanX}
                y2={175}
                stroke={activeSat.corFeixeOrbital}
                strokeWidth="2"
              />
              <circle cx={scanX} cy={165} r="4.5" fill="#10b981" />
            </svg>

            <div className="relative z-10 p-3 flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-red-600/95 text-white font-mono text-[10px] font-black uppercase flex items-center gap-1 shadow">
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                <span>{activeSat.numeroTela} • LIVE SAT VIDEO</span>
              </span>
              <button
                type="button"
                onClick={() => onAlternarPlayVideo(activeSat.idSatelite)}
                className="px-2.5 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-cyan-400/50 text-cyan-300 font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer"
              >
                {pausado ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                <span>{pausado ? 'PLAY' : '60 FPS'}</span>
              </button>
            </div>

            <div className="relative z-10 p-3 bg-slate-950/90 border-t border-white/10 space-y-1">
              <div className="text-[11px] font-extrabold text-white truncate flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="truncate">{activeSat.tituloVideoSatelite}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono">
                <span className="text-cyan-200">{activeSat.coordenadas}</span>
                <span className="text-amber-300 font-bold">
                  {activeSat.licencaValidadaEngenheiro}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* =================================================================== */}
      {/* 2. DOIS CARDS MENORES EM ROLETA (HOVER / CLIQUE PROMOVE AO TOPO)    */}
      {/* =================================================================== */}
      {secondarySats.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {secondarySats.map(({ sat, idx }) => {
            const subLive = liveCards[sat.idSatelite];
            return (
              <motion.button
                key={sat.idSatelite}
                type="button"
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                whileHover={{ y: -5 }}
                className="group relative min-h-[150px] text-left rounded-2xl border border-amber-400/45 hover:border-fuchsia-300/60 bg-gradient-to-br from-fuchsia-600/15 via-[#0d0920] to-[#070410] p-4 transition-[border-color,box-shadow] duration-300 cursor-pointer overflow-hidden flex items-stretch justify-between gap-4 shadow-[0_0_20px_rgba(251,191,36,0.08)] hover:shadow-[0_0_44px_-10px_rgba(217,70,239,0.55)]"
              >
                {/* Filete dourado superior no card menor */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-amber-400/80 to-transparent"
                />
                {/* Brilho nebular do card */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.28),transparent_70%)] blur-2xl transition-opacity opacity-60 group-hover:opacity-100"
                />

                <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between gap-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-black">
                        {sat.numeroTela}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 truncate">
                        {sat.resolucaoTemporal}
                      </span>
                    </div>
                    <h5 className="text-sm sm:text-base font-bold text-white leading-snug line-clamp-2 group-hover:text-fuchsia-100 transition-colors">
                      {sat.nomeSateliteMissao}
                    </h5>
                    <p className="text-[11px] text-slate-400 line-clamp-1">{sat.variavelMedida}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-fuchsia-500 to-violet-500 px-2.5 py-1 text-[10px] font-bold text-white shadow-[0_6px_16px_-6px_rgba(217,70,239,0.8)] transition-transform group-hover:translate-x-0.5">
                      {isEn ? 'Spotlight' : 'Destacar'}
                      <ArrowUpRight className="w-3 h-3" />
                    </span>
                    {subLive?.valorPrincipal && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-300 font-bold truncate">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {subLive.valorPrincipal}
                      </span>
                    )}
                  </div>
                  <IaTicker
                    messages={iaTickerFromLive(subLive, sat, isEn, liveLoading)}
                    isEn={isEn}
                    motionOn={motionOn}
                  />
                </div>

                {/* Miniatura visual do satélite à direita (miniatura leve NASA ~small) */}
                <div className="relative z-10 w-28 sm:w-32 shrink-0 self-center aspect-square rounded-2xl border border-white/15 overflow-hidden bg-slate-900 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.9)]">
                  <img
                    src={nasaThumbUrl(sat.imagemSateliteGratuitaNasa)}
                    alt={sat.nomeSateliteMissao}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-fuchsia-500/10" />
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. BARRA INFERIOR DE PAGINAÇÃO DA ROLETA + STATUS AO VIVO           */}
      {/* =================================================================== */}
      <div className="rounded-xl border border-white/10 bg-slate-950/90 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {telas.map((sat, idx) => {
            const ativo = idx === safeIndex;
            return (
              <button
                key={sat.idSatelite}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`px-2.5 py-1 rounded-lg font-mono text-[10px] font-black transition-all cursor-pointer ${
                  ativo
                    ? 'bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.45)]'
                    : 'bg-slate-900 text-slate-300 border border-white/10 hover:border-amber-400/40'
                }`}
              >
                {sat.numeroTela}
              </button>
            );
          })}
        </div>

        <span className="text-[10px] font-mono text-slate-400">
          {liveUpdatedAt
            ? `${isEn ? 'Live sync:' : 'Sincronia:'} ${liveUpdatedAt}`
            : isEn
            ? 'Hover any card to spin or inspect'
            : 'Passe o mouse nos cards para girar a roleta'}
        </span>
      </div>
    </div>
  );
}
