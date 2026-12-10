'use client';

/**
 * Baralho de Cartas Orbitais — corpo de cada carta de satélite (mesmo layout
 * da carta de Comando) e a "mão" de cartas para o usuário escolher.
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Satellite,
  Radio,
  Database,
  Play,
  Clapperboard,
  Activity,
  MapPin,
  Clock,
  Ruler,
  Globe,
} from 'lucide-react';
import type { OrbitalDeckCard } from '@/lib/visual/orbitalDeck';
import { SquareCard, OrbitThumb, RingsVisual, Sparkline } from './cosmicPrimitives';

const TONE_CLASS = {
  ok: 'text-emerald-300',
  warn: 'text-amber-300',
  danger: 'text-rose-300',
  muted: 'text-slate-400',
} as const;

const STATUS_DOT = {
  live: 'bg-emerald-400',
  partial: 'bg-amber-400',
  none: 'bg-slate-600',
} as const;

function statusLabel(status: OrbitalDeckCard['reading']['status'], isEn: boolean): string {
  if (status === 'live') return isEn ? 'Live • model/forecast' : 'Ao vivo • modelo/previsão';
  if (status === 'partial') return isEn ? 'Partial reading' : 'Leitura parcial';
  return isEn ? 'No reading' : 'Sem leitura';
}

export interface SatCardBodyProps {
  card: OrbitalDeckCard;
  isEn: boolean;
  motionOn: boolean;
  liveLoading: boolean;
  onOpenFull: (id: string) => void;
  /** Abre o MP4 NASA deste satélite no player da capa. */
  onPlayMp4: (id: string) => void;
}

/** Corpo de uma carta orbital: destaque + 2 cards quadrados + painel ao vivo + chips. */
export function SatCardBody({ card, isEn, motionOn, liveLoading, onOpenFull, onPlayMp4 }: SatCardBodyProps) {
  const [imgSrc, setImgSrc] = useState(card.imageUrl);
  const openExternal = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

  const tiles = [
    { icon: Activity, label: isEn ? 'Reading' : 'Leitura', value: card.reading.headline, cls: 'text-white' },
    {
      icon: Database,
      label: isEn ? 'Detail' : 'Detalhe',
      value: card.reading.detail ?? '—',
      cls: 'text-white',
    },
    { icon: Clock, label: isEn ? 'Window' : 'Janela', value: card.window ?? '—', cls: 'text-white' },
    { icon: Radio, label: isEn ? 'Alert' : 'Alerta', value: card.alert.label, cls: TONE_CLASS[card.alert.tone] },
  ];

  return (
    <div className="p-4 space-y-3.5">
      {/* --- Destaque com a imagem NASA do satélite --- */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onPlayMp4(card.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPlayMp4(card.id);
          }
        }}
        aria-label={isEn ? 'Watch the NASA MP4 of this mission' : 'Assistir ao MP4 da NASA desta missão'}
        className="group relative overflow-hidden rounded-xl border border-white/10 min-h-[170px] bg-[#0b0618] cursor-pointer"
      >
        <motion.img
          src={imgSrc}
          onError={() => imgSrc !== card.thumbUrl && setImgSrc(card.thumbUrl)}
          alt={card.title}
          initial={{ scale: 1.1 }}
          animate={motionOn ? { scale: [1.1, 1.18, 1.1] } : { scale: 1.1 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-0 top-0 h-full w-[62%] object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0618] via-[#0b0618]/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0618]/75 via-transparent to-transparent" />

        <div className="relative z-10 flex h-full min-h-[170px] flex-col justify-between p-5">
          <div className="space-y-2 max-w-[66%]">
            <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold">
              <Satellite className="w-3 h-3" />
              {card.tela} • {card.id}
            </span>
            <h3 className="text-lg sm:text-xl font-black leading-tight line-clamp-2">
              <span className="bg-gradient-to-r from-white via-fuchsia-100 to-violet-200 bg-clip-text text-transparent">
                {card.title}
              </span>
            </h3>
            <p className="flex items-center gap-1 text-[11px] text-slate-300/90 line-clamp-1">
              <MapPin className="w-3 h-3 shrink-0 text-fuchsia-300" />
              {card.region}
            </p>
          </div>
          <div className="flex items-end justify-between gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPlayMp4(card.id);
              }}
              className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-gradient-to-r from-fuchsia-500 to-violet-500 px-3.5 py-2 text-[11px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(217,70,239,0.7)] hover:brightness-110 transition-all cursor-pointer"
            >
              <Play className="w-3 h-3" />
              {isEn ? 'Watch MP4 video' : 'Assistir vídeo MP4'}
            </button>
            <span className="text-[9px] text-slate-400/80 text-right">
              {card.imageCredit ?? (isEn ? 'Image: NASA • public domain' : 'Imagem: NASA • domínio público')}
            </span>
          </div>
        </div>
      </div>

      {/* --- 2 cards quadrados --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <SquareCard
          motionOn={motionOn}
          accent="cyan"
          icon={
            <span className={`h-2 w-2 rounded-full ${STATUS_DOT[card.reading.status]} ${card.reading.status === 'live' ? 'animate-pulse' : ''}`} />
          }
          title={liveLoading ? (isEn ? 'Loading…' : 'Consultando…') : card.statusText ?? statusLabel(card.reading.status, isEn)}
          description={
            <>
              <span className="block text-base font-black text-white leading-tight line-clamp-2">
                {card.reading.headline}
              </span>
              <span className="block line-clamp-1">{card.variable}</span>
            </>
          }
          cta={card.fullCtaText ?? (isEn ? 'Full screen' : 'Tela completa')}
          onClick={() => onOpenFull(card.id)}
          visual={<OrbitThumb src={card.thumbUrl} motionOn={motionOn} />}
        />
        <SquareCard
          motionOn={motionOn}
          accent="fuchsia"
          icon={<Clapperboard className="w-3.5 h-3.5 text-fuchsia-300" />}
          title={isEn ? 'Official NASA video' : 'Vídeo oficial NASA'}
          description={
            isEn
              ? 'Watch this mission on the official NASA video page.'
              : 'Assista a esta missão na página oficial de vídeo da NASA.'
          }
          cta={isEn ? 'Watch on NASA' : 'Assistir na NASA'}
          onClick={() => openExternal(card.videoUrl)}
          visual={
            <RingsVisual
              motionOn={motionOn}
              rings={5}
              icon={<Satellite className="h-5 w-5 text-fuchsia-200 drop-shadow-[0_0_8px_rgba(240,171,252,0.9)]" />}
            />
          }
        />
      </div>

      {/* --- Painel ao vivo da carta --- */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
            {isEn ? 'Live Panel' : 'Painel ao Vivo'}
          </span>
          <span className="text-[10px] font-mono text-slate-400 truncate">
            {card.updatedAt ?? (liveLoading ? (isEn ? 'fetching…' : 'consultando…') : isEn ? 'no connection' : 'sem conexão')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          <div className="sm:col-span-2 relative overflow-hidden rounded-lg border border-fuchsia-400/25 bg-gradient-to-br from-fuchsia-600/25 via-violet-700/20 to-cyan-600/10 p-3">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-fuchsia-200">
              <Activity className="w-3 h-3" />
              {isEn ? 'Real series' : 'Série real'}
            </div>
            {card.sparkline ? (
              <>
                <div className="mt-1 text-[10px] text-slate-300 line-clamp-2">{card.source}</div>
                <div className="text-[10px] text-slate-400">
                  {isEn ? `${card.sparkline.n} points` : `${card.sparkline.n} pontos`} •{' '}
                  {card.sparkline.min}–{card.sparkline.max}
                </div>
                <Sparkline points={card.sparkline.points} id={`spark-${card.id}`} />
              </>
            ) : (
              <div className="mt-2 text-[11px] text-slate-400">
                {liveLoading
                  ? isEn
                    ? 'Loading real series…'
                    : 'Carregando série real…'
                  : isEn
                  ? 'No real series for this satellite right now.'
                  : 'Sem série real para este satélite agora.'}
              </div>
            )}
          </div>

          <div className="sm:col-span-3 grid grid-cols-2 gap-2.5">
            {tiles.map(({ icon: Icon, label, value, cls }) => (
              <div key={label} className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-2 min-w-0">
                <div className="flex items-center gap-1 text-[9px] uppercase tracking-wide text-slate-400">
                  <Icon className="w-2.5 h-2.5 shrink-0" />
                  {label}
                </div>
                <div className={`mt-0.5 text-[12px] font-black truncate ${cls}`} title={value}>
                  {value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chips inferiores */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { icon: Clock, txt: card.resolution },
          { icon: Ruler, txt: card.unit },
          { icon: MapPin, txt: card.coords },
        ].map(({ icon: Icon, txt }) => (
          <span
            key={txt}
            className="inline-flex max-w-full items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-semibold text-slate-200"
          >
            <Icon className="w-3 h-3 shrink-0 text-violet-300" />
            <span className="truncate">{txt}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mão de cartas (seletor)
// ---------------------------------------------------------------------------

export interface DeckHandItem {
  key: string;
  label: string;
  thumb: string | null;
  live: boolean;
}

export function DeckHand({
  items,
  active,
  onSelect,
  onHoverSelect,
  motionOn,
  isEn,
}: {
  items: DeckHandItem[];
  active: number;
  onSelect: (i: number) => void;
  onHoverSelect?: (i: number) => void;
  motionOn: boolean;
  isEn: boolean;
}) {
  const mid = (items.length - 1) / 2;
  return (
    <div
      role="tablist"
      aria-label={isEn ? 'Choose a card' : 'Escolha uma carta'}
      className="flex items-end justify-center gap-1.5 sm:gap-2 pt-4"
    >
      {items.map((it, i) => {
        const isActive = i === active;
        const offset = i - mid;
        return (
          <motion.button
            key={it.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={it.label}
            onClick={() => onSelect(i)}
            onMouseEnter={() => onHoverSelect?.(i)}
            initial={false}
            animate={{
              rotate: motionOn ? offset * 4 : 0,
              y: isActive ? -14 : Math.abs(offset) * 3,
              scale: isActive ? 1.1 : 1,
            }}
            whileHover={{ y: -18, rotate: 0, scale: 1.12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className={`relative h-[74px] w-[52px] sm:h-[84px] sm:w-[60px] shrink-0 overflow-hidden rounded-lg border bg-[#0D091B] cursor-pointer ${
              isActive
                ? 'border-amber-300 shadow-[0_0_22px_-2px_rgba(251,191,36,0.65)]'
                : 'border-white/15 hover:border-fuchsia-300/60'
            }`}
          >
            {it.thumb ? (
              // eslint-disable-next-line @next/next/no-img-element -- miniatura NASA (domínio público)
              <img src={it.thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-80" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-fuchsia-600/40 via-violet-700/30 to-cyan-600/30">
                <Globe className="h-5 w-5 text-white/90" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
            <span
              className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${it.live ? 'bg-emerald-400' : 'bg-slate-500'}`}
            />
            <span className="absolute inset-x-0 bottom-1 text-center font-mono text-[9px] font-black text-white">
              {it.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
