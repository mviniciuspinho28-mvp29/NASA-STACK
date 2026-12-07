'use client';

import React, { useState } from 'react';
import { ExternalLink, MessageSquare, Send, Sparkles } from 'lucide-react';
import type { MannKendallSenResult } from '@/lib/mannKendallSen';

interface NasaAskEarthWidgetProps {
  isEn: boolean;
}

interface AskEarthResponse {
  sucesso: boolean;
  escopo?: string;
  motorResposta?: string;
  regiao?: string;
  parametro?: string;
  unidade?: string;
  fonteUrl?: string;
  estatistica?: MannKendallSenResult;
  resposta?: string;
  erro?: string;
}

const QUICK_QUESTIONS_PT = [
  'A temperatura em Sorocaba está subindo desde 1981?',
  'Como está a tendência de chuva na Amazônia?',
  'A radiação solar no Pantanal tem tendência significativa?',
];

const QUICK_QUESTIONS_EN = [
  'Is temperature in Sorocaba rising since 1981?',
  'What is the rainfall trend in the Amazon?',
  'Is solar irradiance in Wisconsin showing a significant trend?',
];

export const NasaAskEarthWidget: React.FC<NasaAskEarthWidgetProps> = ({ isEn }) => {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AskEarthResponse | null>(null);

  const askEarth = async (qText?: string) => {
    const finalQ = (qText ?? question).trim();
    if (!finalQ) return;
    if (qText) setQuestion(qText);
    setLoading(true);
    try {
      const res = await fetch('/api/nasa-ask-earth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: finalQ, lang: isEn ? 'EN-US' : 'PT-BR' }),
      });
      const json: AskEarthResponse = await res.json();
      setResult(json);
    } catch {
      setResult({
        sucesso: false,
        erro: isEn ? 'Connection error.' : 'Erro de conexão com o motor NASA.',
      });
    } finally {
      setLoading(false);
    }
  };

  const quickList = isEn ? QUICK_QUESTIONS_EN : QUICK_QUESTIONS_PT;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-[#061428] to-slate-950 border border-cyan-500/35 p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-cyan-300" />
          <h3 className="text-xs sm:text-sm font-mono font-black uppercase tracking-wider text-cyan-300">
            {isEn
              ? 'ASK THE EARTH (MVP CORE + REAL NASA POWER)'
              : 'PERGUNTE À TERRA (MVP CORE + NASA POWER REAL)'}
          </h3>
        </div>
        <span className="text-[10px] font-mono text-slate-400">
          {isEn
            ? 'Grounded in 1981–present satellite series • Zero hallucination'
            : 'Baseado em séries de satélite 1981–atual • Zero alucinação'}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {quickList.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => askEarth(q)}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/40 text-[11px] text-slate-200 cursor-pointer transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          askEarth();
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={
            isEn
              ? 'Ask about temperature, rain, or solar radiation (Sorocaba, Amazon, Pantanal, Wisconsin)...'
              : 'Pergunte sobre temperatura, chuva ou sol (Sorocaba, Amazônia, Pantanal, Wisconsin)...'
          }
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-cyan-400 focus:outline-none text-xs sm:text-sm text-white placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={loading || question.trim().length < 4}
          className="px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{loading ? (isEn ? 'Analyzing...' : 'Calculando...') : isEn ? 'Ask' : 'Perguntar'}</span>
        </button>
      </form>

      {result && (
        <div className="rounded-xl bg-black/65 border border-white/10 p-3.5 space-y-2">
          {result.sucesso ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                  <Sparkles className="w-3 h-3" />
                  {result.motorResposta === 'MVP_CORE_OLLAMA_LOCAL'
                    ? 'MVP CORE LOCAL (OLLAMA GPU) + NASA POWER'
                    : result.escopo === 'OUT_OF_SCOPE'
                    ? 'GUARDRAIL ANTI-ALUCINAÇÃO'
                    : 'MOTOR DETERMINÍSTICO NASA POWER'}
                </span>
                {result.estatistica && (
                  <span className="text-cyan-300">
                    p = {result.estatistica.pValue.toFixed(4)} | &tau; ={' '}
                    {result.estatistica.tau.toFixed(4)} | Sen ={' '}
                    {result.estatistica.senSlope.toFixed(4)} {result.unidade}/ano
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">{result.resposta}</p>
              {result.fonteUrl && (
                <a
                  href={result.fonteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] font-mono text-cyan-300 hover:underline"
                >
                  <span>{isEn ? 'Verify raw NASA POWER data' : 'Auditar dados brutos NASA POWER'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </>
          ) : (
            <p className="text-xs text-amber-300 font-mono">{result.erro}</p>
          )}
        </div>
      )}
    </div>
  );
};
