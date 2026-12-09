'use client';

/**
 * Peças visuais reutilizáveis do padrão Cosmic Glass MVP29
 * (usadas na carta de Comando e nas 6 cartas orbitais).
 */

import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

export type CosmicAccent = 'cyan' | 'fuchsia' | 'amber' | 'emerald';

const ACCENTS: Record<
  CosmicAccent,
  { border: string; glow: string; wash: string; button: string; ring: string; ringAlt: string; halo: string }
> = {
  cyan: {
    border: 'hover:border-cyan-400/50',
    glow: 'hover:shadow-[0_0_40px_-10px_rgba(34,211,238,0.55)]',
    wash: 'from-cyan-500/15',
    button: 'from-cyan-500 to-sky-500',
    ring: 'border-cyan-300/50',
    ringAlt: 'border-sky-300/35',
    halo: 'rgba(34,211,238,0.35)',
  },
  fuchsia: {
    border: 'hover:border-fuchsia-400/50',
    glow: 'hover:shadow-[0_0_40px_-10px_rgba(217,70,239,0.55)]',
    wash: 'from-fuchsia-500/15',
    button: 'from-fuchsia-500 to-violet-500',
    ring: 'border-fuchsia-300/50',
    ringAlt: 'border-violet-300/35',
    halo: 'rgba(217,70,239,0.35)',
  },
  amber: {
    border: 'hover:border-amber-300/60',
    glow: 'hover:shadow-[0_0_40px_-10px_rgba(251,191,36,0.5)]',
    wash: 'from-amber-500/15',
    button: 'from-amber-500 to-orange-500',
    ring: 'border-amber-300/50',
    ringAlt: 'border-orange-300/35',
    halo: 'rgba(251,191,36,0.3)',
  },
  emerald: {
    border: 'hover:border-emerald-400/50',
    glow: 'hover:shadow-[0_0_40px_-10px_rgba(52,211,153,0.5)]',
    wash: 'from-emerald-500/15',
    button: 'from-emerald-500 to-teal-500',
    ring: 'border-emerald-300/50',
    ringAlt: 'border-teal-300/35',
    halo: 'rgba(52,211,153,0.3)',
  },
};

export interface SquareCardProps {
  motionOn: boolean;
  accent: CosmicAccent;
  icon: React.ReactNode;
  title: string;
  description: React.ReactNode;
  cta: string;
  onClick: () => void;
  visual: React.ReactNode;
}

/** Card quadrado de vidro: texto à esquerda, visual animado à direita, CTA em gradiente. */
export function SquareCard({ motionOn, accent, icon, title, description, cta, onClick, visual }: SquareCardProps) {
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
          <div className="text-[11px] leading-relaxed text-slate-400">{description}</div>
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

/** Miniatura redonda com anel orbital girando e satélite em órbita. */
export function OrbitThumb({ src, motionOn }: { src: string; motionOn: boolean }) {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-2 overflow-hidden rounded-full border border-cyan-300/30 bg-slate-900 shadow-[0_0_24px_-4px_rgba(34,211,238,0.6)]">
        {/* eslint-disable-next-line @next/next/no-img-element -- miniatura remota NASA (domínio público) */}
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

/** Anéis concêntricos em rotação alternada com um ícone no centro. */
export function RingsVisual({
  motionOn,
  icon,
  accent = 'fuchsia',
  rings = 7,
}: {
  motionOn: boolean;
  icon: React.ReactNode;
  accent?: CosmicAccent;
  rings?: number;
}) {
  const a = ACCENTS[accent];
  return (
    <div className="relative h-full w-full">
      <div
        className="absolute inset-0 rounded-full blur-md"
        style={{ background: `radial-gradient(circle, ${a.halo}, transparent 70%)` }}
      />
      {Array.from({ length: rings }, (_, i) => (
        <motion.div
          key={i}
          aria-hidden="true"
          animate={motionOn ? { rotate: i % 2 === 0 ? 360 : -360 } : undefined}
          transition={{ duration: 10 + i * 2, repeat: Infinity, ease: 'linear' }}
          style={{ inset: i * (38 / rings) }}
          className={`absolute rounded-full border ${i % 2 === 0 ? `${a.ring} border-dashed` : a.ringAlt}`}
        />
      ))}
      <div className="absolute inset-0 flex items-center justify-center">{icon}</div>
    </div>
  );
}

/** Mini-gráfico de linha com preenchimento em gradiente (viewBox 100 x 32). */
export function Sparkline({ points, id, color = '#f0abfc' }: { points: string; id: string; color?: string }) {
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="mt-1.5 h-9 w-full">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,32 ${points} 100,32`} fill={`url(#${id})`} />
      <motion.polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
      />
    </svg>
  );
}
