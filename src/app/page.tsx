'use client';

import React, { useState } from 'react';
import { CapaGloboGoogleEarthView } from '../components/citizen/CapaGloboGoogleEarthView';
import { CentralAoVivoNasaStackView } from '../components/citizen/CentralAoVivoNasaStackView';
import { PainelSegurancaNasaStackView } from '../components/admin/PainelSegurancaNasaStackView';
import { Globe, Rocket, ShieldCheck, Layers } from 'lucide-react';

export default function NasaStackProduct002App() {
  const [abaProduto, setAbaProduto] = useState<
    'globo_capa' | 'central_ao_vivo' | 'painel_seguranca'
  >('globo_capa');

  return (
    <div className="min-h-screen bg-[#020611] text-white">
      {/* Barra Superior Exclusiva do Produto #02 (MVP29-PROD-002) */}
      <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-cyan-500/30 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div
            onClick={() => setAbaProduto('globo_capa')}
            className="flex items-center gap-3 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-700 flex items-center justify-center shadow-lg">
              <Globe className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded bg-amber-400 text-slate-950 uppercase">
                  CÓDIGO PRÓPRIO: MVP29-PROD-002
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  EMPRESA: MVP29 — INOVAÇÃO E TECNOLOGIA
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                NASA STACK BRASIL 2026 • Globo Interativo & Telemetria (MVP HOLDING)
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setAbaProduto('globo_capa')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                abaProduto === 'globo_capa'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Capa: Globo 3D (Google Earth Skin)</span>
            </button>

            <button
              onClick={() => setAbaProduto('central_ao_vivo')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                abaProduto === 'central_ao_vivo'
                  ? 'bg-cyan-400 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <Rocket className="w-4 h-4" />
              <span>Central Multimídia (Vídeos + Voz IA + Fluxo)</span>
            </button>

            <button
              onClick={() => setAbaProduto('painel_seguranca')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                abaProduto === 'painel_seguranca'
                  ? 'bg-emerald-400 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-emerald-300 hover:bg-slate-800 border border-emerald-500/30'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Painel Seguro (7 Camadas & 10 Pilares)</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {abaProduto === 'globo_capa' && (
          <CapaGloboGoogleEarthView
            onAbrirCentralMultimidia={() => setAbaProduto('central_ao_vivo')}
            onAbrirPainelSeguranca={() => setAbaProduto('painel_seguranca')}
          />
        )}

        {abaProduto === 'central_ao_vivo' && (
          <CentralAoVivoNasaStackView
            onVoltarCapa={() => setAbaProduto('globo_capa')}
            onAbrirPainelSeguranca={() => setAbaProduto('painel_seguranca')}
          />
        )}

        {abaProduto === 'painel_seguranca' && (
          <div className="bg-slate-100 text-slate-900 rounded-3xl p-4 sm:p-6">
            <PainelSegurancaNasaStackView
              perfilAtivo="Vereador"
              operadorNome="Marcus Vinicius Mattos de Pinho (MVP HOLDING)"
              onAbrirCentralAoVivo={() => setAbaProduto('central_ao_vivo')}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-4 px-6 text-center text-xs text-slate-400 flex flex-wrap items-center justify-between max-w-7xl mx-auto gap-2">
        <span className="flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-cyan-400" />
          <strong>MVP29-PROD-002 (NASA STACK BRASIL 2026)</strong> — Aplicação Independente Desacoplada (Porta 3002)
        </span>
        <span>
          Proprietária Intelectual & Criadora Universal:{' '}
          <strong>MVP HOLDING (Marcus Vinicius Mattos de Pinho)</strong>
        </span>
      </footer>
    </div>
  );
}
