'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CanalGlobalTrendDetectiveCapaView } from '../components/citizen/CanalGlobalTrendDetectiveCapaView';
import { CockpitPulsanteAvatarNasaView } from '../components/citizen/CockpitPulsanteAvatarNasaView';
import { CapaGloboGoogleEarthView } from '../components/citizen/CapaGloboGoogleEarthView';
import { CentralAoVivoNasaStackView } from '../components/citizen/CentralAoVivoNasaStackView';
import { PainelSegurancaNasaStackView } from '../components/admin/PainelSegurancaNasaStackView';
import { PainelGestaoCristalOxigenioView } from '../components/admin/PainelGestaoCristalOxigenioView';
import { TerrasRarasDerivadosNasaView } from '../components/citizen/TerrasRarasDerivadosNasaView';
import {
  Globe,
  Rocket,
  ShieldCheck,
  Layers,
  Gem,
  Sparkles,
  Activity,
  Radio,
  FileText
} from 'lucide-react';

type AbaProduto =
  | 'canal_global_capa'
  | 'cockpit_avatar'
  | 'cristal_oxigenio'
  | 'globo_capa'
  | 'terras_raras'
  | 'central_ao_vivo'
  | 'painel_seguranca';

export default function Home() {
  const [abaProduto, setAbaProduto] = useState<AbaProduto>('canal_global_capa');
  const [idiomaGlobal, setIdiomaGlobal] = useState<'PT-BR' | 'EN-US'>('PT-BR');
  const isEn = idiomaGlobal === 'EN-US';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      queueMicrotask(() => {
        try {
          const salvo = localStorage.getItem('nasa_lang');
          if (salvo === 'en') setIdiomaGlobal('EN-US');
        } catch {}
      });
    }
  }, []);

  const alternarIdiomaGlobal = () => {
    setIdiomaGlobal((prev) => {
      const next = prev === 'PT-BR' ? 'EN-US' : 'PT-BR';
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('nasa_lang', next === 'EN-US' ? 'en' : 'pt');
        } catch {}
      }
      return next;
    });
  };

  const irParaCockPit = () => {
    setAbaProduto('cristal_oxigenio');
    if (typeof window !== 'undefined') {
      setTimeout(() => {
        const el = document.getElementById('credenciais-cockpit-comandante-engenheiro');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  return (
    <div className="min-h-screen bg-[#020611] text-white flex flex-col justify-between">
      {/* Barra Superior Comercial e Pública */}
      <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-cyan-500/30 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              onClick={() => setAbaProduto('canal_global_capa')}
              className="flex items-center gap-3 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-400 via-sky-500 to-emerald-400 flex items-center justify-center shadow-lg shrink-0">
                <Radio className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded bg-cyan-400 text-slate-950 uppercase">
                    NASA STACK BRASIL • MVP HOLDING
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    {isEn ? 'OPEN EARTH INTELLIGENCE' : 'INTELIGÊNCIA ORBITAL ABERTA'}
                  </span>
                </div>
                <h1 className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                  {isEn
                    ? 'GLOBAL EARTH CHANNEL • Climate & Satellite Intelligence'
                    : 'GRANDE CANAL MUNDIAL • Inteligência Climática & Satélites'}
                </h1>
              </div>
            </div>

            {/* Chave de Idioma PT-BR ⇄ EN-US */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={alternarIdiomaGlobal}
                className="px-3 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border-2 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)] flex items-center gap-2 cursor-pointer transition-all"
                title="Alternar idioma entre Português Brasil (PT-BR) e Inglês (EN-US)"
              >
                <span
                  className={`text-[11px] font-mono font-black px-2 py-0.5 rounded-lg transition-all ${
                    !isEn ? 'bg-emerald-400 text-slate-950 shadow' : 'text-slate-400'
                  }`}
                >
                  🇧🇷 PT-BR
                </span>
                <div className="w-9 h-5 rounded-full bg-slate-950 border border-cyan-400/60 relative flex items-center p-0.5">
                  <div
                    className={`w-3.5 h-3.5 rounded-full transition-all duration-300 ${
                      isEn ? 'translate-x-4 bg-amber-400' : 'translate-x-0 bg-emerald-400'
                    }`}
                  />
                </div>
                <span
                  className={`text-[11px] font-mono font-black px-2 py-0.5 rounded-lg transition-all ${
                    isEn ? 'bg-amber-400 text-slate-950 shadow' : 'text-slate-400'
                  }`}
                >
                  🇺🇸 EN-US
                </span>
              </button>
            </div>
          </div>

          {/* Navegação Principal da Plataforma */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setAbaProduto('canal_global_capa')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  abaProduto === 'canal_global_capa'
                    ? 'bg-gradient-to-r from-cyan-300 via-sky-400 to-emerald-300 text-slate-950 shadow-lg'
                    : 'bg-slate-900 text-cyan-200 hover:bg-slate-800 border border-cyan-400/50'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>
                  {isEn
                    ? '🌐 COVER: Satellite Hub & 06 Orbital Panels'
                    : '🌐 CAPA: Satélites ao Vivo & 06 Painéis Orbitais'}
                </span>
              </button>

              <button
                onClick={() => setAbaProduto('globo_capa')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  abaProduto === 'globo_capa'
                    ? 'bg-amber-400 text-slate-950 shadow-md'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{isEn ? '1. 3D Globe (11 Pillars)' : '1. Globo 3D (11 Pilares)'}</span>
              </button>

              <button
                onClick={() => setAbaProduto('terras_raras')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  abaProduto === 'terras_raras'
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow-md'
                    : 'bg-slate-900 text-amber-300 hover:bg-slate-800 border border-amber-400/40'
                }`}
              >
                <Gem className="w-3.5 h-3.5" />
                <span>{isEn ? '2. Rare Earths & EMIT' : '2. Terras Raras & EMIT'}</span>
              </button>

              <button
                onClick={() => setAbaProduto('central_ao_vivo')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  abaProduto === 'central_ao_vivo'
                    ? 'bg-cyan-400 text-slate-950 shadow-md'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <Rocket className="w-3.5 h-3.5" />
                <span>{isEn ? '3. Live NASA TV' : '3. TV NASA Ao Vivo'}</span>
              </button>

              <button
                onClick={() => setAbaProduto('cockpit_avatar')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  abaProduto === 'cockpit_avatar'
                    ? 'bg-gradient-to-r from-amber-300 to-cyan-300 text-slate-950 shadow-md'
                    : 'bg-slate-900 text-amber-300 hover:bg-slate-800 border border-amber-500/40'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isEn ? '4. AI Voice & Assistant' : '4. Voz & Assistente IA'}</span>
              </button>

              <button
                onClick={irParaCockPit}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  abaProduto === 'cristal_oxigenio'
                    ? 'bg-gradient-to-r from-amber-300 via-emerald-300 to-cyan-400 text-slate-950 shadow-lg'
                    : 'bg-slate-900 text-emerald-300 hover:bg-slate-800 border border-emerald-500/40'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>{isEn ? '5. Telemetry Console' : '5. Painel de Telemetria'}</span>
              </button>

              <button
                onClick={() => setAbaProduto('painel_seguranca')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  abaProduto === 'painel_seguranca'
                    ? 'bg-emerald-400 text-slate-950 shadow-md'
                    : 'bg-slate-900 text-emerald-300 hover:bg-slate-800 border border-emerald-500/30'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isEn ? '6. Security & Governance' : '6. Segurança & Governança'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
        {abaProduto === 'canal_global_capa' && (
          <CanalGlobalTrendDetectiveCapaView
            onNavegarModulo={(aba) => setAbaProduto(aba)}
            idiomaGlobal={idiomaGlobal}
            onAlternarIdiomaGlobal={alternarIdiomaGlobal}
          />
        )}

        {abaProduto === 'cristal_oxigenio' && <PainelGestaoCristalOxigenioView isEn={isEn} />}

        {abaProduto === 'cockpit_avatar' && (
          <CockpitPulsanteAvatarNasaView
            onNavegarModuloProfundo={() => setAbaProduto('cristal_oxigenio')}
          />
        )}

        {abaProduto === 'globo_capa' && (
          <CapaGloboGoogleEarthView
            onAbrirCentralMultimidia={() => setAbaProduto('central_ao_vivo')}
            onAbrirPainelSeguranca={irParaCockPit}
          />
        )}

        {abaProduto === 'terras_raras' && <TerrasRarasDerivadosNasaView />}

        {abaProduto === 'central_ao_vivo' && (
          <CentralAoVivoNasaStackView
            onVoltarCapa={() => setAbaProduto('canal_global_capa')}
            onAbrirPainelSeguranca={irParaCockPit}
          />
        )}

        {abaProduto === 'painel_seguranca' && (
          <div className="bg-slate-100 text-slate-900 rounded-3xl p-4 sm:p-6">
            <PainelSegurancaNasaStackView
              perfilAtivo="Vereador"
              operadorNome="MVP HOLDING — Plataforma Comercial"
              onAbrirCentralAoVivo={irParaCockPit}
            />
          </div>
        )}
      </main>

      {/* Rodapé Comercial & Atribuição de Dados Abertos */}
      <footer className="bg-slate-950 border-t border-white/10 py-4 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              <strong className="text-slate-200">NASA STACK BRASIL • MVP HOLDING</strong> —{' '}
              {isEn
                ? 'Open Data Attribution: NASA Earthdata / SPD-41a (17 U.S.C. § 105)'
                : 'Dados Abertos: NASA Earthdata / SPD-41a (17 U.S.C. § 105)'}
            </span>
          </div>
          <Link
            href="/apresentacao"
            className="text-xs text-slate-400 hover:text-cyan-300 flex items-center gap-1.5 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{isEn ? 'Institutional Archive' : 'Acervo Institucional'}</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}
