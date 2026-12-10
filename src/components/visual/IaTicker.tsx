'use client';

/**
 * Faixa de IA por card. A MVP Core é a tradutora (ordem do Comandante 10/12/2026):
 * os fatos do card (frases ancoradas no dado real, de src/lib/visual/iaTicker.ts)
 * vão para /api/mvp-core-traduz; a Core devolve uma frase natural que já passou
 * na trava D6 do servidor. Se a Core estiver desligada, a faixa mostra as frases
 * de regra e o selo diz "modo regras". Este componente só desenha.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Cpu } from 'lucide-react';
import type { IaTickerMessage, IaTickerTone } from '@/lib/visual/iaTicker';

const TONE_TEXT: Record<IaTickerTone, string> = {
  info: 'text-slate-100',
  ok: 'text-emerald-300',
  warn: 'text-amber-300',
  danger: 'text-rose-300',
  muted: 'text-slate-400',
};

type RespostaCore =
  | { motor: 'MVP_CORE_OLLAMA_LOCAL'; texto: string }
  | { motor: 'REGRAS_DETERMINISTICAS'; motivo: string };

/** Pede à MVP Core a tradução dos fatos (só quando há pelo menos 2 fatos com dado). */
function useTraducaoCore(fatos: string[], isEn: boolean, ativo: boolean) {
  const chave = ativo && fatos.length >= 2 ? `${isEn ? 'en' : 'pt'}|${fatos.join('\n')}` : null;
  const [estado, setEstado] = useState<{ chave: string; resp: RespostaCore } | null>(null);

  useEffect(() => {
    if (!chave) return;
    const ctrl = new AbortController();
    fetch('/api/mvp-core-traduz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensagens: fatos, isEn }),
      signal: ctrl.signal,
    })
      .then((r) => r.json() as Promise<RespostaCore>)
      .then((resp) => setEstado({ chave, resp }))
      .catch(() => {
        if (!ctrl.signal.aborted) setEstado({ chave, resp: { motor: 'REGRAS_DETERMINISTICAS', motivo: 'rede' } });
      });
    return () => ctrl.abort();
    // `fatos` e `isEn` já estão dentro de `chave`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);

  if (!chave) return { status: 'regras' as const, texto: null };
  if (!estado || estado.chave !== chave) return { status: 'pensando' as const, texto: null };
  return estado.resp.motor === 'MVP_CORE_OLLAMA_LOCAL'
    ? { status: 'core' as const, texto: estado.resp.texto }
    : { status: 'regras' as const, texto: null };
}

export interface IaTickerProps {
  messages: IaTickerMessage[];
  isEn: boolean;
  /** false = sem animação (acessibilidade/celular): o texto aparece parado. */
  motionOn: boolean;
  /** false = não consulta a MVP Core (só frases de regra). */
  core?: boolean;
  className?: string;
}

export function IaTicker({ messages, isEn, motionOn, core = true, className = '' }: IaTickerProps) {
  // Fatos para a Core: leitura, status, tendência e ORIGEM/JANELA (para não trocar previsão por passado).
  // Card sem dado ("não sei") não vai para a Core. A hora fica só nas regras.
  const fatos = useMemo(() => {
    if (!messages.some((m) => m.tone !== 'muted')) return [];
    return messages.filter((m) => !/^(Atualizado em|Updated at)/.test(m.text)).map((m) => m.text);
  }, [messages]);
  const traducao = useTraducaoCore(fatos, isEn, core);

  if (messages.length === 0) return null;

  // Com a frase da Core: ela abre a faixa; alertas, origem e hora continuam das regras (D6).
  const exibidas: IaTickerMessage[] = traducao.texto
    ? [{ text: traducao.texto, tone: 'info' }, ...messages.filter((m) => m.tone !== 'info' && m.tone !== 'ok')]
    : messages;

  const chars = exibidas.reduce((n, m) => n + m.text.length, 0);
  // Velocidade de leitura confortável: ~8 caracteres por segundo, mínimo de 18 s por volta.
  const duracao = `${Math.max(18, Math.round(chars / 8))}s`;

  const selo =
    traducao.status === 'core'
      ? isEn
        ? 'MVP Core answers'
        : 'MVP Core responde'
      : traducao.status === 'pensando'
        ? isEn
          ? 'MVP Core thinking…'
          : 'MVP Core pensando…'
        : isEn
          ? 'MVP Core • rules'
          : 'MVP Core • regras';
  const tituloSelo =
    traducao.status === 'core'
      ? isEn
        ? 'Sentence written by MVP Core (local AI) from the real data, checked: no number outside the source.'
        : 'Frase escrita pela MVP Core (IA local) a partir do dado real, conferida: nenhum número fora da fonte.'
      : isEn
        ? 'MVP Core offline or checking: deterministic sentences built straight from the source data.'
        : 'MVP Core desligada ou conferindo: frases de regra montadas direto do dado da fonte.';

  const linha = (keyPrefix: string) =>
    exibidas.map((m, i) => (
      <span key={`${keyPrefix}-${i}`} className={`inline-flex items-center ${TONE_TEXT[m.tone]}`}>
        {m.text}
        <span aria-hidden="true" className="mx-4 text-fuchsia-400/70">
          ✦
        </span>
      </span>
    ));

  const Icone = traducao.status === 'core' ? Cpu : Sparkles;

  return (
    <div
      className={`mvp-ia-ticker relative flex items-stretch overflow-hidden rounded-lg border ${
        traducao.status === 'core' ? 'border-emerald-400/40' : 'border-fuchsia-400/30'
      } bg-gradient-to-r from-fuchsia-950/60 via-[#0b0618]/80 to-cyan-950/40 ${className}`}
    >
      <span
        title={tituloSelo}
        className={`relative z-10 inline-flex shrink-0 items-center gap-1 border-r px-2 py-1 text-[9px] font-black uppercase tracking-wider ${
          traducao.status === 'core'
            ? 'border-emerald-400/40 bg-emerald-600/25 text-emerald-100'
            : 'border-fuchsia-400/30 bg-fuchsia-600/25 text-fuchsia-100'
        }`}
      >
        <Icone
          className={`h-3 w-3 ${traducao.status === 'core' ? 'text-emerald-300' : 'text-fuchsia-300'} ${
            traducao.status === 'pensando' ? 'animate-pulse' : ''
          }`}
        />
        {selo}
      </span>

      {/* Texto completo para leitores de tela (a faixa animada é decorativa). */}
      <span className="sr-only">
        {selo}: {exibidas.map((m) => m.text).join(' ')}
      </span>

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
          {exibidas.slice(0, 2).map((m, i) => (
            <span key={i} className={`${TONE_TEXT[m.tone]} mr-2`}>
              {m.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
