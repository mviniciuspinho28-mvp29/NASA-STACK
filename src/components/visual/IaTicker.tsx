'use client';

/**
 * Faixa de IA por card (ordem do Comandante 10/12/2026): a IA "avisa" na tela, em
 * texto rolante, o que o dado real do card quer dizer. As frases vêm de
 * src/lib/visual/iaTicker.ts (D3/D6); este componente só desenha.
 */

import React from 'react';
import { Sparkles } from 'lucide-react';
import type { IaTickerMessage, IaTickerTone } from '@/lib/visual/iaTicker';

const TONE_TEXT: Record<IaTickerTone, string> = {
  info: 'text-slate-100',
  ok: 'text-emerald-300',
  warn: 'text-amber-300',
  danger: 'text-rose-300',
  muted: 'text-slate-400',
};

export interface IaTickerProps {
  messages: IaTickerMessage[];
  isEn: boolean;
  /** false = sem animação (acessibilidade/celular): o texto aparece parado. */
  motionOn: boolean;
  className?: string;
}

export function IaTicker({ messages, isEn, motionOn, className = '' }: IaTickerProps) {
  if (messages.length === 0) return null;
  const chars = messages.reduce((n, m) => n + m.text.length, 0);
  // Velocidade de leitura confortável: ~8 caracteres por segundo, mínimo de 18 s por volta.
  const duracao = `${Math.max(18, Math.round(chars / 8))}s`;
  const rotulo = isEn ? 'AI translates' : 'IA traduz';

  const linha = (keyPrefix: string) =>
    messages.map((m, i) => (
      <span key={`${keyPrefix}-${i}`} className={`inline-flex items-center ${TONE_TEXT[m.tone]}`}>
        {m.text}
        <span aria-hidden="true" className="mx-4 text-fuchsia-400/70">
          ✦
        </span>
      </span>
    ));

  return (
    <div
      className={`mvp-ia-ticker relative flex items-stretch overflow-hidden rounded-lg border border-fuchsia-400/30 bg-gradient-to-r from-fuchsia-950/60 via-[#0b0618]/80 to-cyan-950/40 ${className}`}
    >
      <span className="relative z-10 inline-flex shrink-0 items-center gap-1 border-r border-fuchsia-400/30 bg-fuchsia-600/25 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-fuchsia-100">
        <Sparkles className="h-3 w-3 text-fuchsia-300" />
        {rotulo}
      </span>

      {/* Texto completo para leitores de tela (a faixa animada é decorativa). */}
      <span className="sr-only">{messages.map((m) => m.text).join(' ')}</span>

      {motionOn ? (
        <div aria-hidden="true" className="relative min-w-0 flex-1 overflow-hidden py-1">
          <div
            className="mvp-ia-ticker-track inline-flex whitespace-nowrap pl-3 text-[10px] font-mono"
            style={{ ['--mvp-ia-ticker-dur' as string]: duracao } as React.CSSProperties}
          >
            {linha('a')}
            {linha('b')}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#0b0618] to-transparent" />
        </div>
      ) : (
        <div aria-hidden="true" className="min-w-0 flex-1 px-3 py-1 text-[10px] font-mono leading-snug line-clamp-2">
          {messages.slice(0, 2).map((m, i) => (
            <span key={i} className={`${TONE_TEXT[m.tone]} mr-2`}>
              {m.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
