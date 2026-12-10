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
  FileText,
  Menu,
  X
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
  const [menuMobileAberto, setMenuMobileAberto] = useState(false);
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

  const navItems: {
    id: AbaProduto;
    labelPt: string;
    labelEn: string;
    icon: React.ReactNode;
    onSelect?: () => void;
  }[] = [
    {
      id: 'canal_global_capa',
      labelPt: 'Capa',
      labelEn: 'Cover',
      icon: <Radio className="w-3.5 h-3.5" />,
    },
    {
      id: 'globo_capa',
      labelPt: '1. Globo 3D',
      labelEn: '1. 3D Globe',
      icon: <Globe className="w-3.5 h-3.5" />,
    },
    {
      id: 'terras_raras',
      labelPt: '2. Terras Raras',
      labelEn: '2. Rare Earths',
      icon: <Gem className="w-3.5 h-3.5" />,
    },
    {
      id: 'central_ao_vivo',
      labelPt: '3. TV MVP29 Earth',
      labelEn: '3. MVP29 Earth TV',
      icon: <Rocket className="w-3.5 h-3.5" />,
    },
    {
      id: 'cockpit_avatar',
      labelPt: '4. Voz IA',
      labelEn: '4. AI Voice',
      icon: <Sparkles className="w-3.5 h-3.5" />,
    },
    {
      id: 'cristal_oxigenio',
      labelPt: '5. Telemetria',
      labelEn: '5. Telemetry',
      icon: <Activity className="w-3.5 h-3.5" />,
      onSelect: irParaCockPit,
    },
    {
      id: 'painel_seguranca',
      labelPt: '6. Segurança',
      labelEn: '6. Security',
      icon: <ShieldCheck className="w-3.5 h-3.5" />,
    },
  ];

  const selecionarAba = (item: (typeof navItems)[number]) => {
    setMenuMobileAberto(false);
    if (item.onSelect) {
      item.onSelect();
      return;
    }
    setAbaProduto(item.id);
  };

  return (
    <div className="min-h-screen bg-[#020611] text-white flex flex-col justify-between">
      {/* Barra Superior Limpa — Padrão Internacional (linha única translúcida) */}
      <header className="sticky top-0 z-40 bg-[#030712]/80 backdrop-blur-xl border-b border-white/[0.08] px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1440px] mx-auto h-16 flex items-center justify-between gap-4">
          {/* Esquerda: Marca Enxuta */}
          <button
            type="button"
            onClick={() => {
              setAbaProduto('canal_global_capa');
              setMenuMobileAberto(false);
            }}
            className="flex items-center gap-2.5 cursor-pointer text-left shrink-0 group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center shadow-[0_0_20px_-4px_rgba(34,211,238,0.6)] group-hover:scale-105 transition-transform">
              <Radio className="w-4 h-4 text-slate-950" />
            </div>
            <div className="leading-tight">
              <span className="block text-[10px] font-mono uppercase tracking-[0.18em] text-cyan-300/90">
                MVP HOLDING • MVP29
              </span>
              <span className="block text-xs sm:text-sm font-bold tracking-tight text-white">
                {isEn ? 'GLOBAL EARTH CHANNEL' : 'GRANDE CANAL MUNDIAL'}
              </span>
            </div>
          </button>

          {/* Centro: Pílula Única de Navegação (sem quebra de linha) */}
          <nav
            aria-label={isEn ? 'Primary navigation' : 'Navegação principal'}
            className="hidden xl:flex items-center gap-0.5 rounded-full bg-white/[0.04] border border-white/[0.09] p-1"
          >
            {navItems.map((item) => {
              const ativo = abaProduto === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selecionarAba(item)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-tight flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                    ativo
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  <span className={ativo ? 'text-slate-950' : 'text-cyan-300/80'}>
                    {item.icon}
                  </span>
                  <span>{isEn ? item.labelEn : item.labelPt}</span>
                </button>
              );
            })}
          </nav>

          {/* Direita: Chave PT-BR / EN-US Minimalista + Menu Compacto (< xl) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={alternarIdiomaGlobal}
              className="h-8 px-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] flex items-center gap-1 cursor-pointer transition-all"
              title="Alternar idioma entre Português Brasil (PT-BR) e Inglês (EN-US)"
            >
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full transition-all ${
                  !isEn ? 'bg-emerald-400 text-slate-950' : 'text-slate-400'
                }`}
              >
                PT
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full transition-all ${
                  isEn ? 'bg-amber-300 text-slate-950' : 'text-slate-400'
                }`}
              >
                EN
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuMobileAberto((v) => !v)}
              aria-label={isEn ? 'Toggle navigation menu' : 'Abrir menu de navegação'}
              className="xl:hidden w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] flex items-center justify-center text-slate-200 cursor-pointer"
            >
              {menuMobileAberto ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Drawer compacto para telas < xl */}
        {menuMobileAberto && (
          <nav
            aria-label={isEn ? 'Mobile navigation' : 'Navegação móvel'}
            className="xl:hidden max-w-[1440px] mx-auto pb-3 pt-2 border-t border-white/[0.08] flex flex-wrap gap-1.5"
          >
            {navItems.map((item) => {
              const ativo = abaProduto === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selecionarAba(item)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    ativo
                      ? 'bg-white text-slate-950'
                      : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1] hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{isEn ? item.labelEn : item.labelPt}</span>
                </button>
              );
            })}
          </nav>
        )}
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
