'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Eye,
  Globe,
  Layers,
  Maximize2,
  MoveHorizontal,
  Orbit,
  Play,
  Satellite,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  NasaMediaGalleryItem,
  NasaVisualExperienceResponse,
} from '@/app/api/nasa-media-live/route';
import { NasaRealStatsLab } from './NasaRealStatsLab';
import { NasaAskEarthWidget } from './NasaAskEarthWidget';

interface NasaVisualExperienceHubProps {
  idiomaGlobal?: 'PT-BR' | 'EN-US';
}

const INITIAL_FALLBACK: NasaVisualExperienceResponse = {
  origem: 'nasa-curated-fallback',
  apodStatus: 'fallback',
  imagesStatus: 'fallback',
  atualizadoEm: '2026-12-07T15:00:00.000Z',
  apod: {
    id: 'apod-earth-horizon',
    titulo: 'Horizonte Orbital da Terra • Blue Marble & Atmosfera (NASA EOS)',
    tituloEn: 'Earth Orbital Horizon • Blue Marble & Atmosphere (NASA EOS)',
    fonte: 'NASA Earth Observatory / APOD',
    categoria: 'APOD',
    imagemUrl: '/nasa-shuttle-cockpit-cristal-o2.jpg',
    linkOficial: 'https://apod.nasa.gov/apod/astropix.html',
    descricao:
      'Visualização orbital de alta resolução servindo de base para detecção de tendências climáticas com significância p < 0.05.',
    descricaoEn:
      'High-resolution orbital visualization serving as baseline for climate trend detection with p < 0.05 statistical significance.',
    data: '2026-12-07',
  },
  galeria: [
    {
      id: 'svs-31348-earth',
      titulo: 'NASA SVS • Simulação Cinemática de Dados Orbitais',
      tituloEn: 'NASA SVS • Cinematic Orbital Data Visualization',
      fonte: 'Scientific Visualization Studio (GSFC)',
      categoria: 'SVS',
      imagemUrl: '/cockpit-titulo-oficial-ref.jpg',
      linkOficial: 'https://svs.gsfc.nasa.gov/31348/',
      descricao:
        'Transformação de séries brutas de satélites (MODIS, EMIT, NISAR, GRACE-FO) em modelos visuais cinematográficos.',
      descricaoEn:
        'Transforming raw satellite series (MODIS, EMIT, NISAR, GRACE-FO) into cinematic visual models.',
      data: '2026',
    },
    {
      id: 'earth-obs-fires',
      titulo: 'NASA Earth Observatory • Monitoramento Amazônico e Cerrado',
      tituloEn: 'NASA Earth Observatory • Amazon & Cerrado Monitoring',
      fonte: 'NASA Earth Observatory',
      categoria: 'Earth Observatory',
      imagemUrl: '/cockpit-titulo-oficial-ref.jpg',
      linkOficial: 'https://earthobservatory.nasa.gov/',
      descricao:
        'Imagens de satélite em alta resolução capturando aerossóis, anomalias térmicas e dinâmica hídrica em tempo real.',
      descricaoEn:
        'High-resolution satellite imagery capturing aerosols, thermal anomalies, and water dynamics in real time.',
      data: '2026',
    },
  ],
  portais3D: [
    {
      id: 'eyes-earth',
      nome: "NASA's Eyes on the Earth",
      nomeEn: "NASA's Eyes on the Earth",
      subtitulo: 'Terra 3D com dados reais de satélites (CO₂, oceanos, furacões, umidade)',
      subtituloEn: '3D Earth with live satellite layers (CO₂, oceans, storms, soil moisture)',
      url: 'https://eyes.nasa.gov/apps/earth/',
      badge: '3D LIVE EARTH',
    },
    {
      id: 'eyes-solar',
      nome: "NASA's Eyes on the Solar System",
      nomeEn: "NASA's Eyes on the Solar System",
      subtitulo: '125+ sondas e rovers (Voyager, Perseverance, Artemis) de 1950 a 2050',
      subtituloEn: '125+ spacecraft & rovers (Voyager, Perseverance, Artemis) 1950–2050',
      url: 'https://eyes.nasa.gov/apps/solar-system/',
      badge: '125+ MISSIONS',
    },
    {
      id: 'eyes-exoplanets',
      nome: "NASA's Eyes on Exoplanets",
      nomeEn: "NASA's Eyes on Exoplanets",
      subtitulo: 'Exploração 3D de milhares de exoplanetas e atmosferas confirmadas',
      subtituloEn: '3D exploration of thousands of confirmed exoplanets & atmospheres',
      url: 'https://eyes.nasa.gov/apps/exoplanets/',
      badge: 'DEEP SPACE 3D',
    },
    {
      id: 'viewspace',
      nome: 'NASA / STScI ViewSpace',
      nomeEn: 'NASA / STScI ViewSpace',
      subtitulo: 'Comparador interativo de espectros (Webb Infravermelho vs. Hubble Visível)',
      subtituloEn: 'Interactive wavelength slider (Webb Infrared vs. Hubble Visible)',
      url: 'https://viewspace.org/',
      badge: 'SPECTRUM SLIDER',
    },
  ],
};

const getGibsDateD2 = () => {
  const d = new Date(Date.now() - 2 * 86_400_000);
  return d.toISOString().slice(0, 10);
};

const GIBS_DATE_D2 = getGibsDateD2();

const VIEWSPACE_PRESETS = [
  {
    id: 'amazon-bands721',
    labelPt: `Amazônia (${GIBS_DATE_D2}) • Espectro Visível (VIIRS TrueColor) vs. Infravermelho Falsa-Cor (VIIRS M11-I2-I1)`,
    labelEn: `Amazon (${GIBS_DATE_D2}) • Visible Spectrum (VIIRS TrueColor) vs. False-Color Infrared (VIIRS M11-I2-I1)`,
    leftLabelPt: 'VISÍVEL NATURAL (VIIRS TRUECOLOR)',
    leftLabelEn: 'NATURAL VISIBLE (VIIRS TRUECOLOR)',
    rightLabelPt: 'INFRAVERMELHO FALSA-COR (VIIRS M11-I2-I1)',
    rightLabelEn: 'FALSE-COLOR INFRARED (VIIRS M11-I2-I1)',
    leftImgUrl:
      `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&STYLES=&FORMAT=image/jpeg&TRANSPARENT=false&HEIGHT=540&WIDTH=960&CRS=EPSG:4326&BBOX=-16,-74,2,-42&TIME=${GIBS_DATE_D2}`,
    rightImgUrl:
      `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=VIIRS_SNPP_CorrectedReflectance_BandsM11I2I1&STYLES=&FORMAT=image/jpeg&TRANSPARENT=false&HEIGHT=540&WIDTH=960&CRS=EPSG:4326&BBOX=-16,-74,2,-42&TIME=${GIBS_DATE_D2}`,
    fallbackImg: '/nasa-shuttle-cockpit-cristal-o2.jpg',
    telemetry: 'NASA GIBS • VIIRS Suomi-NPP 375m (Zero Swath Gaps)',
    aiSummaryPt:
      'Leitura da IA (MVP Core): No lado esquerdo (Visível), você vê a cobertura de nuvens e o verde da floresta como o olho humano enxerga. No lado direito (Infravermelho Bands 7-2-1), a vegetação saudável aparece em verde vibrante, enquanto solo exposto, desmatamento recente e cicatrizes de queimadas destacam-se em tons de marrom, vermelho e laranja.',
    aiSummaryEn:
      'AI Translation (MVP Core): On the left (Visible), you see clouds and forest canopy as the human eye sees them. On the right (Infrared Bands 7-2-1), healthy vegetation appears bright green, while bare soil, recent clearing, and burn scars stand out in brown, red, and orange.'
  },
  {
    id: 'south-america-lights',
    labelPt: 'Brasil & Cone Sul • Relevo Diurno (Blue Marble) vs. Luzes Noturnas (VIIRS Black Marble)',
    labelEn: 'Brazil & South Cone • Daytime Relief (Blue Marble) vs. Nighttime Lights (VIIRS Black Marble)',
    leftLabelPt: 'RELEVO DIURNO (BLUE MARBLE)',
    leftLabelEn: 'DAYTIME RELIEF (BLUE MARBLE)',
    rightLabelPt: 'LUZES NOTURNAS (VIIRS BLACK MARBLE)',
    rightLabelEn: 'NIGHTTIME LIGHTS (VIIRS BLACK MARBLE)',
    leftImgUrl:
      'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=BlueMarble_ShadedRelief_Bathymetry&STYLES=&FORMAT=image/jpeg&TRANSPARENT=false&HEIGHT=540&WIDTH=960&CRS=EPSG:4326&BBOX=-35,-75,6,-32',
    rightImgUrl:
      'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=VIIRS_Black_Marble&STYLES=&FORMAT=image/jpeg&TRANSPARENT=false&HEIGHT=540&WIDTH=960&CRS=EPSG:4326&BBOX=-35,-75,6,-32',
    fallbackImg: '/cockpit-titulo-oficial-ref.jpg',
    telemetry: 'NASA GIBS • Blue Marble & VIIRS Day/Night Band',
    aiSummaryPt:
      'Leitura da IA (MVP Core): A comparação entre o relevo físico (esquerda) e o mosaico VIIRS Black Marble (direita) revela a concentração urbana, eixos rodoviários e demanda energética noturna em todo o território brasileiro e Cone Sul.',
    aiSummaryEn:
      'AI Translation (MVP Core): Comparing physical terrain (left) against the VIIRS Black Marble mosaic (right) highlights urban concentration, highway corridors, and nighttime energy footprint across Brazil and South America.'
  },
  {
    id: 'rondonia-temporal-2002-2025',
    labelPt: 'Comparador Temporal • Rondônia / Amazônia (Agosto 2002 vs. Agosto 2025)',
    labelEn: 'Temporal Comparator • Rondônia / Amazon (August 2002 vs. August 2025)',
    leftLabelPt: 'AGOSTO 2002 (MODIS TRUECOLOR)',
    leftLabelEn: 'AUGUST 2002 (MODIS TRUECOLOR)',
    rightLabelPt: 'AGOSTO 2025 (MODIS TRUECOLOR)',
    rightLabelEn: 'AUGUST 2025 (MODIS TRUECOLOR)',
    leftImgUrl:
      'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=MODIS_Terra_CorrectedReflectance_TrueColor&STYLES=&FORMAT=image/jpeg&TRANSPARENT=false&HEIGHT=540&WIDTH=960&CRS=EPSG:4326&BBOX=-13.5,-66.5,-8.0,-59.5&TIME=2002-08-15',
    rightImgUrl:
      'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=MODIS_Terra_CorrectedReflectance_TrueColor&STYLES=&FORMAT=image/jpeg&TRANSPARENT=false&HEIGHT=540&WIDTH=960&CRS=EPSG:4326&BBOX=-13.5,-66.5,-8.0,-59.5&TIME=2025-08-15',
    fallbackImg: '/nasa-shuttle-cockpit-cristal-o2.jpg',
    telemetry: 'NASA GIBS Time Machine • MODIS Terra 2002 ⇄ 2025',
    aiSummaryPt:
      'Leitura Temporal (MVP Core): Deslize o controle para comparar a mesma região de Rondônia em 15/08/2002 (esquerda) e 15/08/2025 (direita) na mesma camada MODIS TrueColor, evidenciando 23 anos de evolução territorial.',
    aiSummaryEn:
      'Temporal Reading (MVP Core): Slide to compare the exact same region of Rondônia on Aug 15, 2002 (left) vs. Aug 15, 2025 (right) using the same MODIS TrueColor layer, revealing 23 years of land-cover change.'
  },
  {
    id: 'pantanal-temporal-2005-2025',
    labelPt: 'Comparador Temporal • Pantanal (Setembro 2005 vs. Setembro 2025 • Bands 7-2-1)',
    labelEn: 'Temporal Comparator • Pantanal (September 2005 vs. September 2025 • Bands 7-2-1)',
    leftLabelPt: 'SETEMBRO 2005 (BANDS 7-2-1)',
    leftLabelEn: 'SEPTEMBER 2005 (BANDS 7-2-1)',
    rightLabelPt: 'SETEMBRO 2025 (BANDS 7-2-1)',
    rightLabelEn: 'SEPTEMBER 2025 (BANDS 7-2-1)',
    leftImgUrl:
      'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=MODIS_Terra_CorrectedReflectance_Bands721&STYLES=&FORMAT=image/jpeg&TRANSPARENT=false&HEIGHT=540&WIDTH=960&CRS=EPSG:4326&BBOX=-20.5,-59.5,-15.5,-54.5&TIME=2005-09-15',
    rightImgUrl:
      'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=MODIS_Terra_CorrectedReflectance_Bands721&STYLES=&FORMAT=image/jpeg&TRANSPARENT=false&HEIGHT=540&WIDTH=960&CRS=EPSG:4326&BBOX=-20.5,-59.5,-15.5,-54.5&TIME=2025-09-15',
    fallbackImg: '/cockpit-titulo-oficial-ref.jpg',
    telemetry: 'NASA GIBS Time Machine • MODIS Bands 7-2-1 (2005 ⇄ 2025)',
    aiSummaryPt:
      'Leitura Temporal (MVP Core): Comparação infravermelha (Bands 7-2-1) do Pantanal em 2005 vs. 2025, destacando cicatrizes térmicas, áreas alagadas e alteração da cobertura vegetal ao longo de duas décadas.',
    aiSummaryEn:
      'Temporal Reading (MVP Core): Infrared (Bands 7-2-1) comparison of the Pantanal in 2005 vs. 2025, highlighting burn scars, wetlands, and vegetation shifts across two decades.'
  },
];

export const NasaVisualExperienceHub: React.FC<NasaVisualExperienceHubProps> = ({
  idiomaGlobal = 'PT-BR',
}) => {
  const isEn = idiomaGlobal === 'EN-US';
  const [data, setData] = useState<NasaVisualExperienceResponse>(INITIAL_FALLBACK);
  const [sliderPos, setSliderPos] = useState<number>(52);
  const [presetIdx, setPresetIdx] = useState<number>(0);
  const [portalAtivoIdx, setPortalAtivoIdx] = useState<number>(0);
  const [itemLightbox, setItemLightbox] = useState<NasaMediaGalleryItem | null>(null);
  const [lightboxUseFallbackImg, setLightboxUseFallbackImg] = useState<boolean>(false);
  const [sliderImgError, setSliderImgError] = useState<boolean>(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadLiveNasa = async () => {
      try {
        const res = await fetch('/api/nasa-media-live');
        if (res.ok && mounted) {
          const json: NasaVisualExperienceResponse = await res.json();
          if (json?.apod && Array.isArray(json.galeria)) {
            setData(json);
          }
        }
      } catch {
        // Keeps deterministic fallback
      }
    };
    loadLiveNasa();
    return () => {
      mounted = false;
    };
  }, []);

  const presetAtual = VIEWSPACE_PRESETS[presetIdx];
  const portalAtual = data.portais3D[portalAtivoIdx] || data.portais3D[0];
  const todosItensGaleria = [data.apod, ...data.galeria];

  const navegarLightbox = useCallback(
    (delta: number) => {
      if (!itemLightbox) return;
      const idx = todosItensGaleria.findIndex((i) => i.id === itemLightbox.id);
      if (idx < 0) return;
      const next = (idx + delta + todosItensGaleria.length) % todosItensGaleria.length;
      setLightboxUseFallbackImg(false);
      setItemLightbox(todosItensGaleria[next]);
    },
    [itemLightbox, todosItensGaleria]
  );

  useEffect(() => {
    if (!itemLightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setItemLightbox(null);
      } else if (e.key === 'ArrowLeft') {
        navegarLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        navegarLightbox(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [itemLightbox, navegarLightbox]);

  return (
    <section
      aria-label="NASA Visual Showcase v2.0"
      className="rounded-3xl bg-[#04070E] border border-cyan-500/30 shadow-2xl overflow-hidden text-white"
    >
      {/* 1. CABEÇALHO COMERCIAL & PÚBLICO + STATUS DAS APIS NASA */}
      <div className="px-6 py-6 sm:px-8 border-b border-white/10 bg-gradient-to-r from-[#03050A] via-[#071124] to-[#03050A] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-mono text-[10px] font-bold tracking-widest uppercase">
              NASA STACK BRASIL • EARTH OBSERVATION HUB
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
                data.apodStatus === 'live' || data.apodStatus === 'video'
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                  : data.imagesStatus === 'live'
                  ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                  : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
              }`}
            >
              {data.apodStatus === 'live' || data.apodStatus === 'video'
                ? isEn
                  ? '● LIVE NASA APOD + IMAGES'
                  : '● LIVE NASA APOD + IMAGENS'
                : data.imagesStatus === 'live'
                ? isEn
                  ? '● LIVE NASA IMAGES (APOD CONTINGENCY)'
                  : '● IMAGENS NASA LIVE (APOD CONTINGÊNCIA)'
                : isEn
                ? '● OFFLINE CURATED CONTINGENCY'
                : '● CONTINGÊNCIA LOCAL CURADA'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight uppercase text-white">
            {isEn
              ? 'Live Earth Observation: Multi-Layer Satellite Inspector, NASA Eyes 3D & APOD/SVS'
              : 'Observação da Terra ao Vivo: Comparador Orbital, NASA Eyes 3D & Acervo APOD/SVS'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
            {isEn
              ? 'Public and commercial climate intelligence powered by NASA Open Data (GIBS, POWER, APOD, SVS) with AI translation for citizens, agribusiness, and decision-makers.'
              : 'Inteligência climática pública e comercial alimentada por dados abertos da NASA (GIBS, POWER, APOD, SVS) com tradução por IA para cidadãos, agronegócio e gestores.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-cyan-300">
            NASA SPD-41a • OPEN SCIENCE
          </span>
          <a
            href="https://worldview.earthdata.nasa.gov/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Orbit className="w-3.5 h-3.5 text-cyan-400" />
            <span>NASA WORLDVIEW</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* 2. COMPARADOR ESPECTRAL COM CAMADAS REAIS NASA GIBS */}
      <div className="p-6 sm:p-8 border-b border-white/10 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-2">
            <MoveHorizontal className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-sm sm:text-base font-extrabold tracking-wide uppercase text-white">
                {isEn
                  ? 'Multi-Layer Spectral Comparator (Real NASA GIBS Layers)'
                  : 'Comparador Espectral Multi-Camadas (Camadas Reais NASA GIBS)'}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                {isEn ? presetAtual.labelEn : presetAtual.labelPt} • {presetAtual.telemetry}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {VIEWSPACE_PRESETS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPresetIdx(idx);
                  setSliderImgError(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                  presetIdx === idx
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                }`}
              >
                {idx === 0 ? 'MODIS • AMAZÔNIA' : 'VIIRS • BRASIL'}
              </button>
            ))}
          </div>
        </div>

        {/* Viewport do Comparador com zero reflow */}
        <div className="relative w-full aspect-[16/8] sm:aspect-[16/6] rounded-2xl overflow-hidden border border-cyan-500/30 bg-black select-none">
          {/* Camada Direita (Camada GIBS Distinta: Bands 7-2-1 ou VIIRS Black Marble) */}
          <img
            src={sliderImgError ? presetAtual.fallbackImg : presetAtual.rightImgUrl}
            alt={isEn ? presetAtual.rightLabelEn : presetAtual.rightLabelPt}
            onError={() => setSliderImgError(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Camada Esquerda (Espectro Visível Natural) recortada pela posição do slider */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <img
              src={sliderImgError ? presetAtual.fallbackImg : presetAtual.leftImgUrl}
              alt={isEn ? presetAtual.leftLabelEn : presetAtual.leftLabelPt}
              onError={() => setSliderImgError(true)}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Labels dos Espectros */}
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/75 border border-white/20 font-mono text-[10px] font-bold text-white">
            {isEn ? presetAtual.leftLabelEn : presetAtual.leftLabelPt}
          </span>
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-black/75 border border-cyan-400/50 font-mono text-[10px] font-bold text-cyan-300">
            {isEn ? presetAtual.rightLabelEn : presetAtual.rightLabelPt}
          </span>

          {/* Linha Divisória + Manopla */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.9)] pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center shadow-xl border-2 border-white">
              <MoveHorizontal className="w-4 h-4" />
            </div>
          </div>

          {/* Controle Range Transparente para Arrasto Suave (Mouse/Touch/Teclado) */}
          <input
            type="range"
            min={5}
            max={95}
            value={sliderPos}
            aria-label={isEn ? 'Spectral comparison slider' : 'Controle deslizante de comparação espectral'}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
          />
        </div>

        {/* PARECER DA IA (MVP CORE) — TRADUÇÃO PARA O PÚBLICO */}
        <div className="rounded-2xl bg-gradient-to-r from-cyan-950/60 via-slate-900/90 to-emerald-950/50 border border-cyan-500/35 p-4 sm:p-5 flex flex-col sm:flex-row items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-400/15 border border-cyan-400/40 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-cyan-300" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono font-black uppercase tracking-wider text-cyan-300">
                {isEn
                  ? 'READING GUIDE (MVP CORE) • PUBLIC TRANSLATION'
                  : 'GUIA DE LEITURA (MVP CORE) • TRADUÇÃO PARA O PÚBLICO'}
              </span>
              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300">
                {isEn ? 'Open Satellite Interpretation' : 'Interpretação Orbital Aberta'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {isEn ? presetAtual.aiSummaryEn : presetAtual.aiSummaryPt}
            </p>
          </div>
        </div>

        {/* LABORATÓRIO ESTATÍSTICO REAL: MANN-KENDALL + DECLIVE DE SEN (NASA POWER 1981–ATUAL) */}
        <NasaRealStatsLab isEn={isEn} />

        {/* PERGUNTE À TERRA: MVP CORE + NASA POWER */}
        <NasaAskEarthWidget isEn={isEn} />
      </div>

      {/* 3. NASA'S EYES 3D + APOD & EARTH OBSERVATORY GALLERY */}
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 border-b border-white/10">
        {/* Coluna Esquerda: NASA's Eyes 3D Switcher (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl bg-white/[0.03] border border-white/10 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-300 uppercase">
                <Globe className="w-4 h-4" />
                <span>NASA&apos;s Eyes 3D &amp; ViewSpace</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200 font-mono text-[10px]">
                {portalAtual.badge}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {data.portais3D.map((portal, idx) => (
                <button
                  key={portal.id}
                  type="button"
                  onClick={() => setPortalAtivoIdx(idx)}
                  className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                    portalAtivoIdx === idx
                      ? 'bg-cyan-500/15 border-cyan-400 text-white'
                      : 'bg-black/40 border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <span className="block font-mono text-[9px] text-cyan-300">{portal.badge}</span>
                  <span className="block text-xs font-bold truncate mt-0.5">
                    {isEn ? portal.nomeEn : portal.nome}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-black/60 border border-white/10 p-4 space-y-3">
            <h4 className="text-sm font-extrabold text-white">
              {isEn ? portalAtual.nomeEn : portalAtual.nome}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isEn ? portalAtual.subtituloEn : portalAtual.subtitulo}
            </p>
            <a
              href={portalAtual.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-black flex items-center justify-center gap-2 transition-colors"
            >
              <Compass className="w-4 h-4" />
              <span>{isEn ? 'LAUNCH 3D EXPERIENCE' : 'ABRIR SIMULADOR 3D OFICIAL'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Coluna Direita: NASA APOD + Earth Observatory + SVS (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                {isEn
                  ? 'NASA APOD, SVS & Earth Observatory (Click to Inspect)'
                  : 'NASA APOD, SVS & Earth Observatory (Clique para Ampliar)'}
              </h3>
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              {todosItensGaleria.length} {isEn ? 'HIGH-RES ASSETS' : 'ATIVOS ALTA RESOLUÇÃO'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {todosItensGaleria.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setLightboxUseFallbackImg(false);
                  setItemLightbox(item);
                }}
                className="group relative rounded-xl overflow-hidden border border-white/10 bg-black text-left cursor-pointer aspect-[4/3] focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                <img
                  src={item.imagemUrl}
                  alt={isEn ? item.tituloEn : item.titulo}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 will-change-transform"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 border border-white/15 font-mono text-[9px] font-bold text-amber-300">
                  {item.categoria}
                  {item.mediaType === 'video' ? ' • VIDEO' : ''}
                </span>
                <span className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>
                <div className="absolute bottom-2 left-2.5 right-2.5">
                  <p className="text-[11px] font-bold text-white line-clamp-2 leading-snug">
                    {isEn ? item.tituloEn : item.titulo}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. ASSINATURA OFICIAL DA EQUIPE MULTI-AGENT (CRIADOR + CÉREBRO ESPELHO + AUDITOR) */}
      <div className="px-6 py-4 sm:px-8 bg-black/60 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] font-mono">
        <div className="flex flex-wrap items-center gap-2 text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="font-bold text-white">MVP HOLDING • NASA STACK BRASIL 2026:</span>
          <span>
            {isEn ? 'Creator & Orchestrator:' : 'Criador & Orquestrador:'}{' '}
            <strong className="text-amber-300">Marcus Vinicius Mattos de Pinho</strong>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-slate-400">
          <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
            <Satellite className="w-3 h-3 inline mr-1" />
            Antigravity (Cérebro Espelho)
          </span>
          <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
            <Layers className="w-3 h-3 inline mr-1" />
            Claude Code (Auditor Read-Only)
          </span>
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-200">
            <Eye className="w-3 h-3 inline mr-1" />
            Open Data NASA
          </span>
        </div>
      </div>

      {/* LIGHTBOX MODAL NA MESMA PÁGINA */}
      {itemLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setItemLightbox(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-2xl bg-[#070B14] border border-cyan-500/40 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div className="min-w-0 pr-4">
                <span className="font-mono text-[10px] font-bold text-cyan-300 uppercase block">
                  {itemLightbox.categoria} • {itemLightbox.fonte} • {itemLightbox.data}
                </span>
                <h4 className="text-sm sm:text-base font-bold text-white truncate">
                  {isEn ? itemLightbox.tituloEn : itemLightbox.titulo}
                </h4>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setItemLightbox(null)}
                aria-label={isEn ? 'Close lightbox (Esc)' : 'Fechar visualização (Esc)'}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-black flex items-center justify-center max-h-[68vh] relative">
              <img
                src={
                  lightboxUseFallbackImg
                    ? itemLightbox.imagemUrl
                    : itemLightbox.imagemHdUrl || itemLightbox.imagemUrl
                }
                onError={() => {
                  if (!lightboxUseFallbackImg && itemLightbox.imagemHdUrl) {
                    setLightboxUseFallbackImg(true);
                  }
                }}
                alt={isEn ? itemLightbox.tituloEn : itemLightbox.titulo}
                className="w-full max-h-[68vh] object-contain"
              />
              {itemLightbox.mediaType === 'video' && itemLightbox.videoUrl && (
                <a
                  href={itemLightbox.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-4 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-2 shadow-xl"
                >
                  <Play className="w-4 h-4" />
                  <span>{isEn ? 'Watch Official APOD Video' : 'Assistir Vídeo Oficial APOD'}</span>
                </a>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-slate-300 leading-relaxed">
                {isEn ? itemLightbox.descricaoEn : itemLightbox.descricao}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={itemLightbox.linkOficial}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold flex items-center gap-1"
                >
                  <span>{isEn ? 'NASA SOURCE' : 'FONTE NASA'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => navegarLightbox(-1)}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  aria-label={isEn ? 'Previous item' : 'Item anterior'}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navegarLightbox(1)}
                  className="p-2 rounded-lg bg-cyan-400 text-slate-950 hover:bg-cyan-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  aria-label={isEn ? 'Next item' : 'Próximo item'}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
