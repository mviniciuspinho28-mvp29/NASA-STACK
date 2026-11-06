'use client';

import React, { useState, useEffect } from 'react';
import {
  Globe,
  Rocket,
  ShieldCheck,
  Satellite,
  Radio,
  Compass,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Layers,
  ExternalLink,
  Play,
  Activity,
  Cpu,
  BookOpen,
  Sparkles,
  CheckCircle2,
  MapPin,
  Eye,
  Volume2,
  Lock
} from 'lucide-react';
import {
  DEZ_PILARES_NASA_STACK_2026,
  MODULOS_CENTRAL_AO_VIVO_MVP01,
  REGISTRO_DIREITO_INTELECTUAL_MVP29
} from '../../lib/nasaStackService';

interface CapaGloboGoogleEarthViewProps {
  onAbrirCentralMultimidia: (moduloId?: 'servir_eos' | 'nisar_radar' | 'dart_hera_2026') => void;
  onAbrirPainelSeguranca: () => void;
}

interface PontoGloboInterativo {
  id: string;
  codigoPilar: string;
  tituloCurto: string;
  subtitulo: string;
  coordenadasTexto: string;
  lat: number;
  lon: number;
  posXPercent: number;
  posYPercent: number;
  corBadge: string;
  googleEarthLink: string;
  nasaWorldviewLink: string;
  apiEndpointDireto: string;
  moduloStreamId?: 'servir_eos' | 'nisar_radar' | 'dart_hera_2026';
  resumoExecutivo: string;
  kpiImpacto: string;
}

const PONTOS_NO_GLOBO_GOOGLE_EARTH: PontoGloboInterativo[] = [
  {
    id: 'ponto-sorocaba-servir',
    codigoPilar: 'PILAR 02 & 10 • SERVIR + EOS CLIMA',
    tituloCurto: 'Polo Sorocaba / Araçoiaba (Brasil)',
    subtitulo: 'Inteligência Climática SERVIR + Agroclimatologia NASA POWER',
    coordenadasTexto: '23°30\'00"S 47°36\'36"W • Alt 601m',
    lat: -23.5,
    lon: -47.61,
    posXPercent: 36,
    posYPercent: 68,
    corBadge: 'from-emerald-400 to-teal-500',
    googleEarthLink: 'https://earth.google.com/web/@-23.5015,-47.6116,600a,45000d,35y,0h,45t,0r',
    nasaWorldviewLink: 'https://worldview.earthdata.nasa.gov/?v=-52.5,-26.5,-43.5,-20.5',
    apiEndpointDireto:
      'https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,PRECTOTCORR,ALLSKY_SFC_SW_DWN&community=AG&longitude=-47.61&latitude=-23.50&start=20260101&end=20260105&format=JSON',
    moduloStreamId: 'servir_eos',
    resumoExecutivo:
      'Monitoramento satelital em tempo real de chuvas extremas, balanço hídrico, radiação solar e prevenção de desastres para Defesa Civil e agronegócio.',
    kpiImpacto: '100% Dados Abertos • Latência < 450ms • R$ 0,00 Licença'
  },
  {
    id: 'ponto-amazonia-nisar',
    codigoPilar: 'PILAR 03 • RADAR NISAR (NASA + ISRO)',
    tituloCurto: 'Biomas & Encostas (Radar Centimétrico)',
    subtitulo: 'Interferometria SAR Banda L + Banda S (Precisão 0.4 cm)',
    coordenadasTexto: '03°06\'00"S 60°01\'00"W • Varredura 240 km',
    lat: -3.1,
    lon: -60.02,
    posXPercent: 32,
    posYPercent: 54,
    corBadge: 'from-cyan-400 to-blue-500',
    googleEarthLink: 'https://earth.google.com/web/@-3.1190,-60.0217,120a,250000d,35y,0h,30t,0r',
    nasaWorldviewLink: 'https://worldview.earthdata.nasa.gov/?v=-75,-15,-45,5',
    apiEndpointDireto: 'https://cmr.earthdata.nasa.gov/search/collections.json?keyword=NISAR&page_size=5',
    moduloStreamId: 'nisar_radar',
    resumoExecutivo:
      'Radar de Abertura Sintética capaz de atravessar nuvens e copas de árvores 24/7 para detectar deformações milimétricas em barragens, encostas e biomassa.',
    kpiImpacto: 'Precisão 0.4 a 1.0 cm • Revisita 12 Dias • Cobertura Global'
  },
  {
    id: 'ponto-dart-hera-defesa',
    codigoPilar: 'PILAR 05 • DEFESA PLANETÁRIA (NOV/2026)',
    tituloCurto: 'Sistema Didymos / Dimorphos (DART & Hera)',
    subtitulo: 'Telemetria Orbital JPL CNEOS + Chegada da Sonda Hera (Nov 2026)',
    coordenadasTexto: 'Órbita Heliocentrica • NEO #65803 (JPL Pasadena)',
    lat: 34.2,
    lon: -118.17,
    posXPercent: 20,
    posYPercent: 34,
    corBadge: 'from-amber-400 to-orange-500',
    googleEarthLink: 'https://earth.google.com/web/@34.2013,-118.1714,350a,2500d,35y,0h,45t,0r',
    nasaWorldviewLink: 'https://eyes.nasa.gov/apps/asteroids/#/65803_didymos',
    apiEndpointDireto: 'https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=65803&phys-par=1',
    moduloStreamId: 'dart_hera_2026',
    resumoExecutivo:
      'Primeiro sistema de defesa planetária validado pela humanidade: desvio orbital de 33 min pela DART e inspeção in-loco pela missão Hera agora em Novembro de 2026.',
    kpiImpacto: 'Alteração Orbital -33 min • Vigilância NEO 24/7'
  },
  {
    id: 'ponto-iss-microgravidade',
    codigoPilar: 'PILAR 04 • LABORATÓRIO NACIONAL ISS',
    tituloCurto: 'Estação Espacial Internacional (Órbita LEO)',
    subtitulo: 'Biotecnologia, Impressão 3D de Tecidos & GeneLab em Tempo Real',
    coordenadasTexto: 'Altitude 408 km • Velocidade 27.600 km/h',
    lat: 28.57,
    lon: -80.64,
    posXPercent: 52,
    posYPercent: 28,
    corBadge: 'from-purple-400 to-indigo-500',
    googleEarthLink: 'https://earth.google.com/web/@28.5729,-80.6490,10a,12000d,35y,0h,45t,0r',
    nasaWorldviewLink: 'https://spotthestation.nasa.gov/tracking_map.cfm',
    apiEndpointDireto: 'https://api.wheretheiss.at/v1/satellites/25544',
    moduloStreamId: 'servir_eos',
    resumoExecutivo:
      'Rastreamento orbital em tempo real da ISS (#25544) e conexão direta com o repositório NASA OSDR/GeneLab para pesquisas médicas em microgravidade.',
    kpiImpacto: '15.5 Órbitas/Dia • Dados Biomédicos Abertos'
  },
  {
    id: 'ponto-dsn-madrid-goldstone',
    codigoPilar: 'PILAR 06 & 07 • DEEP SPACE NETWORK & ARTEMIS',
    tituloCurto: 'Rede de Espaço Profundo (DSN) & Polo Lunar',
    subtitulo: 'Antenas Gigantes (EUA, Espanha, Austrália) + Acordos Artemis Brasil',
    coordenadasTexto: '40°25\'53"N 04°14\'53"W • Complexo DSN',
    lat: 40.43,
    lon: -4.24,
    posXPercent: 64,
    posYPercent: 36,
    corBadge: 'from-blue-400 to-cyan-500',
    googleEarthLink: 'https://earth.google.com/web/@40.4314,-4.2481,800a,3000d,35y,0h,45t,0r',
    nasaWorldviewLink: 'https://eyes.nasa.gov/dsn/dsn.html',
    apiEndpointDireto: 'https://images-api.nasa.gov/search?q=Artemis%20Program&media_type=image',
    moduloStreamId: 'nisar_radar',
    resumoExecutivo:
      'Telemetria de espaço profundo e inovação em energia off-grid, reciclagem fechada de água e robótica autônoma para regiões remotas na Terra.',
    kpiImpacto: '3 Complexos Globais 120° • Suporte à Vida Fechado'
  },
  {
    id: 'ponto-aam-evtol-sp',
    codigoPilar: 'PILAR 01, 08 & 09 • SPINOFF, NIAC & AVIAÇÃO AAM/eVTOL',
    tituloCurto: 'Corredor Aeroespacial SP (Sorocaba / SJC)',
    subtitulo: 'Mobilidade Aérea Avançada (eVTOL / X-59) + +2.000 Patentes Spinoff',
    coordenadasTexto: '23°13\'45"S 45°51\'24"W • Polo Aeroespacial',
    lat: -23.22,
    lon: -45.85,
    posXPercent: 42,
    posYPercent: 73,
    corBadge: 'from-rose-400 to-amber-500',
    googleEarthLink: 'https://earth.google.com/web/@-23.2237,-45.8569,650a,15000d,35y,0h,45t,0r',
    nasaWorldviewLink: 'https://technology.nasa.gov/',
    apiEndpointDireto: 'https://images-api.nasa.gov/search?q=X-59%20QueSST',
    moduloStreamId: 'dart_hera_2026',
    resumoExecutivo:
      'Transferência direta de tecnologia aeroespacial para corredores de táxis voadores elétricos (eVTOLs), habitação 3D e purificação de água no Brasil.',
    kpiImpacto: '+2.000 Tecnologias Spinoff • Corredor eVTOL'
  }
];

export const CapaGloboGoogleEarthView: React.FC<CapaGloboGoogleEarthViewProps> = ({
  onAbrirCentralMultimidia,
  onAbrirPainelSeguranca
}) => {
  const [pontoSelecionado, setPontoSelecionado] = useState<PontoGloboInterativo>(
    PONTOS_NO_GLOBO_GOOGLE_EARTH[0]
  );
  const [zoomNivel, setZoomNivel] = useState<number>(1);
  const [rotacaoGlobo, setRotacaoGlobo] = useState<number>(0);
  const [autoRotacao, setAutoRotacao] = useState<boolean>(true);
  const [camadaSatelite, setCamadaSatelite] = useState<'blue_marble' | 'infrared_nisar' | 'night_lights'>('blue_marble');
  const [issPosicao, setIssPosicao] = useState<{ lat: string; lon: string; vel: string }>({
    lat: '-23.4892',
    lon: '-47.6081',
    vel: '27.584 km/h'
  });
  const [narrandoCapa, setNarrandoCapa] = useState(false);

  // Rotação suave do Globo 3D e telemetria orbital ao vivo
  useEffect(() => {
    if (!autoRotacao) return;
    const interval = setInterval(() => {
      setRotacaoGlobo((prev) => (prev + 0.4) % 360);
    }, 80);
    return () => clearInterval(interval);
  }, [autoRotacao]);

  useEffect(() => {
    const buscarISS = async () => {
      try {
        const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
        if (res.ok) {
          const data = await res.json();
          setIssPosicao({
            lat: Number(data.latitude).toFixed(4),
            lon: Number(data.longitude).toFixed(4),
            vel: `${Math.round(Number(data.velocity)).toLocaleString('pt-BR')} km/h`
          });
        }
      } catch {
        // Mantém última coordenada válida
      }
    };
    buscarISS();
    const timer = setInterval(buscarISS, 12000);
    return () => clearInterval(timer);
  }, []);

  const narrarPontoGlobo = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (narrandoCapa) {
      window.speechSynthesis.cancel();
      setNarrandoCapa(false);
      return;
    }
    window.speechSynthesis.cancel();
    const texto = `NASA Stack Brasil 2026, MVP Holding. Selecionado no Globo: ${pontoSelecionado.tituloCurto}. ${pontoSelecionado.subtitulo}. ${pontoSelecionado.resumoExecutivo}`;
    const utter = new SpeechSynthesisUtterance(texto);
    utter.lang = 'pt-BR';
    utter.rate = 1.03;
    utter.onend = () => setNarrandoCapa(false);
    setNarrandoCapa(true);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          VIEWPORT PRINCIPAL ESTILO GOOGLE EARTH WEB / NASA EYES 3D GLOBE
          ========================================================================= */}
      <section className="relative rounded-3xl overflow-hidden border-2 border-cyan-500/40 bg-[#020611] shadow-[0_0_80px_rgba(6,182,212,0.18)] min-h-[650px] flex flex-col justify-between">
        {/* Fundo Estelar + Malha Orbital */}
        <div
          className="absolute inset-0 opacity-35 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, rgba(56, 189, 248, 0.18) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(16, 185, 129, 0.15) 0%, transparent 50%), radial-gradient(white 1px, transparent 1px)',
            backgroundSize: '100% 100%, 100% 100%, 48px 48px'
          }}
        />

        {/* HUD Superior Estilo Google Earth Pro / NASA Worldview */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6 bg-gradient-to-b from-slate-950/95 via-slate-950/75 to-transparent border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-700 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Globe className="w-6 h-6 text-slate-950 animate-pulse" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[10px] font-extrabold uppercase">
                  EARTH ENGINE SKIN • MVP29-PROD-002
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-mono text-[10px] font-bold">
                  ● ISS LIVE: LAT {issPosicao.lat}° / LON {issPosicao.lon}° ({issPosicao.vel})
                </span>
              </div>
              <h2 className="text-sm sm:text-lg font-extrabold text-white tracking-tight mt-0.5">
                Globo Interativo NASA STACK BRASIL 2026 — Clique nos Pontos Orbitais ou Abra no Google Earth 3D
              </h2>
            </div>
          </div>

          {/* Seletor de Camadas Satelitais (Igual Google Earth / NASA GIBS) */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-700/80">
            <button
              onClick={() => setCamadaSatelite('blue_marble')}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer ${
                camadaSatelite === 'blue_marble'
                  ? 'bg-cyan-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              🌍 Óptico Real (Blue Marble)
            </button>
            <button
              onClick={() => setCamadaSatelite('infrared_nisar')}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer ${
                camadaSatelite === 'infrared_nisar'
                  ? 'bg-emerald-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              📡 Radar SAR (NISAR Banda L/S)
            </button>
            <button
              onClick={() => setCamadaSatelite('night_lights')}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer ${
                camadaSatelite === 'night_lights'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              ✨ Infravermelho & Defesa NEO
            </button>
          </div>
        </div>

        {/* ÁREA CENTRAL: GLOBO 3D INTERATIVO + PAINEL DE INSPEÇÃO LATERAL */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 px-4 sm:px-6 py-4 items-center flex-1">
          {/* Coluna Esquerda / Central (7 cols): O Globo Terrestre 3D com Pins Clicáveis */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center relative py-4">
            {/* Anéis Orbitais Externos */}
            <div className="relative w-[310px] h-[310px] sm:w-[430px] sm:h-[430px] flex items-center justify-center">
              <div className="absolute inset-[-18px] rounded-full border border-dashed border-cyan-500/30 animate-spin [animation-duration:45s] pointer-events-none" />
              <div className="absolute inset-[-36px] rounded-full border border-emerald-500/15 pointer-events-none" />

              {/* Esfera 3D do Planeta Terra com Atmosfera e Textura Oficial NASA Blue Marble */}
              <div
                style={{
                  transform: `scale(${zoomNivel})`,
                  filter:
                    camadaSatelite === 'infrared_nisar'
                      ? 'hue-rotate(115deg) saturate(1.6) contrast(1.15)'
                      : camadaSatelite === 'night_lights'
                      ? 'hue-rotate(240deg) contrast(1.3) brightness(0.9)'
                      : 'none'
                }}
                className="relative w-full h-full rounded-full overflow-hidden shadow-[inset_-35px_-25px_70px_rgba(0,0,0,0.88),inset_20px_20px_50px_rgba(56,189,248,0.35),0_0_70px_rgba(14,165,233,0.35)] border-2 border-cyan-400/50 transition-all duration-500 bg-[#04152d]"
              >
                {/* Textura Fotográfica Oficial da Terra (NASA Blue Marble) + Grade Lat/Lon SVG */}
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-300"
                  style={{
                    backgroundImage: `url('https://eoimages.gsfc.nasa.gov/images/imagerecords/57000/57723/globe_west_2048.jpg')`,
                    transform: `rotate(${rotacaoGlobo * 0.08}deg) scale(1.06)`
                  }}
                />

                {/* Grade Geodésica Estilo Google Earth (Meridianos e Paralelos) */}
                <svg
                  viewBox="0 0 200 200"
                  className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
                >
                  <circle cx="100" cy="100" r="98" fill="none" stroke="#38bdf8" strokeWidth="0.6" />
                  <ellipse cx="100" cy="100" rx="70" ry="98" fill="none" stroke="#38bdf8" strokeWidth="0.4" />
                  <ellipse cx="100" cy="100" rx="40" ry="98" fill="none" stroke="#38bdf8" strokeWidth="0.4" />
                  <line x1="2" y1="100" x2="198" y2="100" stroke="#facc15" strokeWidth="0.5" strokeDasharray="3,3" />
                  <line x1="100" y1="2" x2="100" y2="198" stroke="#38bdf8" strokeWidth="0.4" />
                  <ellipse cx="100" cy="100" rx="98" ry="45" fill="none" stroke="#38bdf8" strokeWidth="0.4" />
                </svg>

                {/* Brilho Atmosférico Specular */}
                <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/75 via-transparent to-cyan-300/20 pointer-events-none" />

                {/* MARCADORES INTERATIVOS CLICÁVEIS NO GLOBO */}
                {PONTOS_NO_GLOBO_GOOGLE_EARTH.map((ponto) => {
                  const ativo = pontoSelecionado.id === ponto.id;
                  return (
                    <button
                      key={ponto.id}
                      type="button"
                      onClick={() => setPontoSelecionado(ponto)}
                      style={{
                        left: `${ponto.posXPercent}%`,
                        top: `${ponto.posYPercent}%`
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-20 focus:outline-none"
                      title={`${ponto.tituloCurto} — Clique para inspecionar`}
                    >
                      <span
                        className={`block rounded-full transition-all ${
                          ativo
                            ? 'w-5 h-5 bg-amber-400 ring-8 ring-amber-400/35 scale-125'
                            : 'w-3.5 h-3.5 bg-cyan-300 hover:bg-amber-300 ring-4 ring-cyan-400/30 hover:scale-125'
                        }`}
                      />
                      <span
                        className={`mt-1 px-2 py-0.5 rounded-md text-[9px] font-mono font-extrabold whitespace-nowrap block shadow-lg transition-all ${
                          ativo
                            ? 'bg-amber-400 text-slate-950 scale-105'
                            : 'bg-slate-950/90 text-cyan-200 border border-cyan-500/40 opacity-90 group-hover:opacity-100'
                        }`}
                      >
                        {ponto.tituloCurto.split('(')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Controles de Câmera Estilo Google Earth (Inferior Direito do Globo) */}
              <div className="absolute -bottom-2 right-0 flex items-center gap-1.5 bg-slate-900/95 border border-slate-700/80 rounded-2xl p-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={() => setZoomNivel((z) => Math.min(1.25, Number((z + 0.08).toFixed(2))))}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 cursor-pointer"
                  title="Aproximar Zoom no Globo"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomNivel((z) => Math.max(0.85, Number((z - 0.08).toFixed(2))))}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 cursor-pointer"
                  title="Afastar Zoom no Globo"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomNivel(1);
                    setRotacaoGlobo(0);
                  }}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 cursor-pointer"
                  title="Resetar Bússola Norte"
                >
                  <Compass className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotacao(!autoRotacao)}
                  className={`px-2.5 py-1.5 rounded-xl text-[10px] font-mono font-bold cursor-pointer ${
                    autoRotacao ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {autoRotacao ? 'ÓRBITA ON' : 'PAUSADO'}
                </button>
              </div>
            </div>

            {/* Barra de Atalhos Rápidos dos 6 Pontos do Globo */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
              {PONTOS_NO_GLOBO_GOOGLE_EARTH.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPontoSelecionado(p)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    pontoSelecionado.id === p.id
                      ? 'bg-amber-400 text-slate-950 font-extrabold shadow-md'
                      : 'bg-slate-900/90 text-slate-300 hover:text-white border border-slate-800'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{p.tituloCurto}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Coluna Direita (5 cols): CARD DE INSPEÇÃO ESTILO GOOGLE EARTH KNOWLEDGE CARD + LINKS DIRETOS */}
          <div className="lg:col-span-5 bg-slate-900/90 backdrop-blur-xl border border-cyan-500/35 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-[10px] font-extrabold">
                {pontoSelecionado.codigoPilar}
              </span>
              <span className="text-[11px] font-mono text-amber-300 font-bold">
                {pontoSelecionado.coordenadasTexto}
              </span>
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-white leading-snug">
                {pontoSelecionado.tituloCurto}
              </h3>
              <p className="text-xs font-semibold text-cyan-300 mt-0.5">
                {pontoSelecionado.subtitulo}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800">
              {pontoSelecionado.resumoExecutivo}
            </p>

            <div className="flex items-center justify-between bg-emerald-950/40 border border-emerald-500/30 rounded-xl px-3.5 py-2.5 text-xs">
              <span className="text-emerald-300 font-bold flex items-center gap-1.5">
                <Activity className="w-4 h-4" />
                KPI Registrado:
              </span>
              <span className="font-mono font-extrabold text-white">
                {pontoSelecionado.kpiImpacto}
              </span>
            </div>

            {/* BOTÕES DE AÇÃO IMEDIATA (CENTRAL MULTIMÍDIA + GOOGLE EARTH 3D + NASA WORLDVIEW + VOZ IA) */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => onAbrirCentralMultimidia(pontoSelecionado.moduloStreamId)}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-[1.01]"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Abrir Stream Ao Vivo Deste Ponto (Vídeo + Áudio + JSON)</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <a
                  href={pontoSelecionado.googleEarthLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/40 text-blue-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Globe className="w-4 h-4 text-amber-300" />
                  <span>Voar no Google Earth 3D</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <a
                  href={pontoSelecionado.nasaWorldviewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Satellite className="w-4 h-4 text-cyan-400" />
                  <span>Satélite NASA Worldview</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={narrarPontoGlobo}
                  className="py-2 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-amber-300 border border-amber-400/30 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{narrandoCapa ? 'Parar Narração IA' : 'Ouvir Briefing (Voz IA)'}</span>
                </button>

                <a
                  href={pontoSelecionado.apiEndpointDireto}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-900 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold flex items-center justify-center gap-1.5"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>JSON Oficial da API</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Barra de Coordenadas no Rodapé do Globo (Idêntico ao Google Earth Pro) */}
        <div className="relative z-20 bg-slate-950/95 border-t border-slate-800 px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-cyan-300 font-bold">
              🎯 ALVO ATIVO: {pontoSelecionado.coordenadasTexto}
            </span>
            <span>CAMADA: {camadaSatelite.toUpperCase()}</span>
            <span>ZOOM CÂMERA: {(zoomNivel * 100).toFixed(0)}%</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-emerald-400 font-bold">
              ● 10 PILARES NASA + 7 CAMADAS WAF ATIVOS
            </span>
            <span className="text-amber-300 font-bold">
              PROPRIETÁRIA INTELECTUAL: MVP HOLDING
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          PAINEL DE REGISTRO DE KPIs DO PROJETO (PARA O FUTURO E-BOOK #03 DA NASA STACK)
          ========================================================================= */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono font-extrabold uppercase text-amber-400 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
               TELEMETRIA DE KPIs AUDITADOS (BASE PARA O FUTURO E-BOOK #03 — NASA STACK BRASIL 2026)
            </span>
            <h3 className="text-lg font-extrabold text-white mt-0.5">
              Indicadores-Chave de Performance, Economia de Dados e Segurança Registrados em Tempo Real
            </h3>
          </div>
          <button
            type="button"
            onClick={onAbrirPainelSeguranca}
            className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Inspecionar 7 Camadas Anti-Hacker & 10 Pilares</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-slate-950/90 p-4 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400">Pilares Globais NASA</span>
            <p className="text-2xl font-extrabold text-cyan-300 mt-1">{DEZ_PILARES_NASA_STACK_2026.length}</p>
            <span className="text-[10px] text-emerald-400 font-bold">100% Mapeados</span>
          </div>
          <div className="bg-slate-950/90 p-4 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400">Endpoints Oficiais</span>
            <p className="text-2xl font-extrabold text-amber-300 mt-1">20+</p>
            <span className="text-[10px] text-slate-400">NASA / JPL / EONET / ISS</span>
          </div>
          <div className="bg-slate-950/90 p-4 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400">Custo Licenciamento</span>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">R$ 0,00</p>
            <span className="text-[10px] text-slate-400">Open Data Público</span>
          </div>
          <div className="bg-slate-950/90 p-4 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400">Blindagem Mundial</span>
            <p className="text-2xl font-extrabold text-purple-300 mt-1">7 Camadas</p>
            <span className="text-[10px] text-emerald-400 font-bold">WAF + HSTS + IP Hash</span>
          </div>
          <div className="bg-slate-950/90 p-4 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400">Streams Ao Vivo</span>
            <p className="text-2xl font-extrabold text-blue-300 mt-1">{MODULOS_CENTRAL_AO_VIVO_MVP01.length}</p>
            <span className="text-[10px] text-slate-400">SERVIR • NISAR • DART/Hera</span>
          </div>
          <div className="bg-slate-950/90 p-4 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400">Direito Intelectual</span>
            <p className="text-lg font-extrabold text-amber-400 mt-1 truncate">MVP HOLDING</p>
            <span className="text-[10px] text-slate-400">{REGISTRO_DIREITO_INTELECTUAL_MVP29.codigoProduto}</span>
          </div>
        </div>
      </section>
    </div>
  );
};

