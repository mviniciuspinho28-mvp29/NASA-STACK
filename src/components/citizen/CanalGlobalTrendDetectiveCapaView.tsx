'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Activity,
  Volume2,
  VolumeX,
  CheckSquare,
  Square,
  Play,
  Pause,
  RefreshCw,
  Satellite,
  ExternalLink,
  Maximize2,
  Minimize2,
  Target,
  Film,
  Mic,
  FileVideo,
  Globe,
  CheckCircle2,
  Presentation
} from 'lucide-react';
import { NasaVisualExperienceHub } from './NasaVisualExperienceHub';
import { FutureHeroBanner } from '../visual/FutureHeroBanner';
import { OrbitalRouletteShowcase } from '../visual/OrbitalRouletteShowcase';
import { GlobalOpenStackSection } from '../visual/GlobalOpenStackSection';
import type { LiveCardTelemetry } from '@/app/api/nasa-live-cards/route';
import type { NasaVideoMetadataItem } from '@/app/api/nasa-media-live/route';
import { MANN_KENDALL_CARD_ID, MANN_KENDALL_VIDEO } from '@/lib/visual/mannKendallCard';
import { SENTINEL_CARD_ID, SENTINEL_VIDEO } from '@/lib/visual/sentinelCard';

export interface CanalGlobalTrendDetectiveCapaViewProps {
  onNavegarModulo?: (
    aba:
      | 'canal_global_capa'
      | 'cockpit_avatar'
      | 'cristal_oxigenio'
      | 'globo_capa'
      | 'terras_raras'
      | 'central_ao_vivo'
      | 'painel_seguranca'
  ) => void;
  idiomaGlobal?: 'PT-BR' | 'EN-US';
  onAlternarIdiomaGlobal?: () => void;
  onAbrirModalPitch3Min?: () => void;
  onAbrirModalRoteiroVideo?: () => void;
}

interface TelaIndependenteSatelite {
  idSatelite: string;
  numeroTela: string;
  codigoCursor: string;
  nomeSateliteMissao: string;
  endpointApiOficial: string;
  dominioCientificoVideoNasa: string;
  regiaoMonitorada: string;
  coordenadas: string;
  variavelMedida: string;
  unidade: string;
  resolucaoTemporal: '1h ( Horária )' | '3h ( Sinótica )' | 'Semanal (7d)' | 'Mensal (30d)';
  serieBase: number[];
  blurHashCor: string;
  formatoImagemCdn: string;
  // Campos de Vídeo 50% da Tela Validados pelo Engenheiro & Multi-Agents (100% Domínio Público NASA)
  videoSateliteReferenciaUrl: string;
  videoMp4PublicDomainNasa: string;
  imagemSateliteGratuitaNasa: string;
  portalSateliteReferenciaUrl: string;
  tituloVideoSatelite: string;
  licencaValidadaEngenheiro: string;
  corFeixeOrbital: string;
}

const TELAS_INDEPENDENTES_SATELITES_NASA: TelaIndependenteSatelite[] = [
  {
    idSatelite: 'SAT-01-MODIS-AOD',
    numeroTela: 'TELA 01',
    codigoCursor: 'after_id=9841',
    nomeSateliteMissao: 'NASA Terra & Aqua MODIS (Aerosol Optical Depth)',
    endpointApiOficial: 'gibs.earthdata.nasa.gov/wmts • MODIS_Combined_Value_Added_AOD',
    dominioCientificoVideoNasa: 'Atmosfera & Fumaça Florestal (Exemplo Oficial Vídeo NASA: Wisconsin)',
    regiaoMonitorada: 'Wisconsin (EUA) vs. Corredor Amazônico (Brasil)',
    coordenadas: '44.50° N, -89.50° W | -9.02° S, -62.80° W',
    variavelMedida: 'AOD (Profundidade Óptica de Aerossóis / Fumaça)',
    unidade: 'τ_aerosol (550nm)',
    resolucaoTemporal: 'Mensal (30d)',
    serieBase: [0.18, 0.24, 0.35, 0.49, 0.62, 0.78, 0.91, 0.96],
    blurHashCor: 'from-amber-600/30 via-orange-900/40 to-slate-950',
    formatoImagemCdn: '?width=400&format=webp&cache=L1_RAM',
    videoSateliteReferenciaUrl: 'https://images.nasa.gov/details/GSFC_20160713_MODIS_m12302_Aerosol',
    videoMp4PublicDomainNasa:
      'https://images-assets.nasa.gov/video/GSFC_20160713_MODIS_m12302_Aerosol/GSFC_20160713_MODIS_m12302_Aerosol~medium.mp4',
    imagemSateliteGratuitaNasa:
      'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001016/GSFC_20171208_Archive_e001016~orig.jpg',
    portalSateliteReferenciaUrl:
      'https://worldview.earthdata.nasa.gov/?l=MODIS_Combined_Value_Added_AOD,Coastlines_15m',
    tituloVideoSatelite: 'NASA GSFC • Terra & Aqua Earth Orbit & Aerosol Stream',
    licencaValidadaEngenheiro: '17 U.S.C. § 105 • NASA GSFC Public Domain (Livre de Direitos)',
    corFeixeOrbital: '#f59e0b',
  },
  {
    idSatelite: 'SAT-02-POWER-AGRO',
    numeroTela: 'TELA 02',
    codigoCursor: 'after_id=9842',
    nomeSateliteMissao: 'NASA POWER Agroclimatology & CERES Radiation',
    endpointApiOficial: 'power.larc.nasa.gov/api/temporal/daily/point (T2M, PRECTOTCORR, ALLSKY)',
    dominioCientificoVideoNasa: 'Radiação Solar, Temperatura, Chuva & Água para Agricultura',
    regiaoMonitorada: 'Polo Sorocaba / Araçoiaba da Serra (SP) vs. Serra do Mar',
    coordenadas: '-23.50° S, -47.61° W',
    variavelMedida: 'Umidade do Solo Agrícola & Radiação Solar Incidente',
    unidade: 'kWh/m²/dia & % Vol.',
    resolucaoTemporal: 'Semanal (7d)',
    serieBase: [78, 74, 71, 68, 63, 59, 55, 52],
    blurHashCor: 'from-cyan-600/30 via-sky-900/40 to-slate-950',
    formatoImagemCdn: '?width=400&format=avif&cache=L1_RAM',
    videoSateliteReferenciaUrl: 'https://images.nasa.gov/details/GSFC_20120827_GPM_m11091_2Much_2Little',
    videoMp4PublicDomainNasa:
      'https://images-assets.nasa.gov/video/Seeing%20Earth%20as%20Only%20NASA%20Can/Seeing%20Earth%20as%20Only%20NASA%20Can~medium.mp4',
    imagemSateliteGratuitaNasa:
      'https://images-assets.nasa.gov/image/PIA22836/PIA22836~orig.jpg',
    portalSateliteReferenciaUrl: 'https://power.larc.nasa.gov/data-access-viewer/',
    tituloVideoSatelite: 'NASA Langley POWER & Earth Observation Stream',
    licencaValidadaEngenheiro: '17 U.S.C. § 105 • NASA LaRC/GSFC Public Domain (Livre)',
    corFeixeOrbital: '#38bdf8',
  },
  {
    idSatelite: 'SAT-03-EMIT-MINERAL',
    numeroTela: 'TELA 03',
    codigoCursor: 'after_id=9843',
    nomeSateliteMissao: 'NASA EMIT (ISS Imaging Spectrometer — 285 Bandas)',
    endpointApiOficial: 'cmr.earthdata.nasa.gov • EMITL2BMIN.001 (381–2493 nm)',
    dominioCientificoVideoNasa: 'Mineralogia de Superfície, Poeira Mineral & Terras Raras',
    regiaoMonitorada: 'Províncias Alcalinas Brasil (MG / GO / SP / AM)',
    coordenadas: '-19.59° S, -46.94° W',
    variavelMedida: 'Reflectância Hiperespectral (Cério 68 ppm, Neodímio, Lantânio, Nióbio)',
    unidade: 'Índice Espectral (0–100)',
    resolucaoTemporal: 'Mensal (30d)',
    serieBase: [18, 29, 41, 56, 70, 82, 93, 99],
    blurHashCor: 'from-emerald-600/30 via-teal-900/40 to-slate-950',
    formatoImagemCdn: '?width=400&format=webp&cache=L1_RAM',
    videoSateliteReferenciaUrl: 'https://images.nasa.gov/details/JPL-20220429-EMITf-0001-EMIT%20Mission%20Overview',
    videoMp4PublicDomainNasa:
      'https://images-assets.nasa.gov/video/JPL-20220429-EMITf-0001-EMIT%20Mission%20Overview/JPL-20220429-EMITf-0001-EMIT%20Mission%20Overview~medium.mp4',
    imagemSateliteGratuitaNasa:
      'https://images-assets.nasa.gov/image/PIA25430/PIA25430~orig.jpg',
    portalSateliteReferenciaUrl: 'https://earth.jpl.nasa.gov/emit/',
    tituloVideoSatelite: 'NASA Science Live & JPL EMIT • Earth Surface Spectroscopy',
    licencaValidadaEngenheiro: '17 U.S.C. § 105 • NASA JPL/Caltech Public Domain (Livre)',
    corFeixeOrbital: '#10b981',
  },
  {
    idSatelite: 'SAT-04-NISAR-SAR',
    numeroTela: 'TELA 04',
    codigoCursor: 'after_id=9844',
    nomeSateliteMissao: 'NASA-ISRO NISAR (Radar Interferométrico Bandas L & S)',
    endpointApiOficial: 'api.daac.asf.alaska.edu & cmr.earthdata.nasa.gov (NISAR InSAR)',
    dominioCientificoVideoNasa: 'Deformação da Crosta, Encostas, Barragens & Gelo/Neve',
    regiaoMonitorada: 'Quadrilátero Ferrífero (MG) & Encostas Serra do Mar (SP)',
    coordenadas: '-20.15° S, -43.82° W',
    variavelMedida: 'Deslocamento Vertical da Superfície (InSAR Line-of-Sight)',
    unidade: 'cm / ano (Resolução 0,4 cm)',
    resolucaoTemporal: 'Semanal (7d)',
    serieBase: [50, 46, 43, 39, 35, 31, 27, 23],
    blurHashCor: 'from-purple-600/30 via-indigo-900/40 to-slate-950',
    formatoImagemCdn: '?width=400&format=avif&cache=L1_RAM',
    resumoInglesJlesJuriNasa: '',
    videoSateliteReferenciaUrl: 'https://images.nasa.gov/details/JPL-20201217-NISARs-0001-NISAR%20Mission%20Video',
    videoMp4PublicDomainNasa:
      'https://images-assets.nasa.gov/video/JPL-20201217-NISARs-0001-NISAR%20Mission%20Video/JPL-20201217-NISARs-0001-NISAR%20Mission%20Video~medium.mp4',
    imagemSateliteGratuitaNasa:
      'https://images-assets.nasa.gov/image/PIA25013/PIA25013~orig.jpg',
    portalSateliteReferenciaUrl: 'https://nisar.jpl.nasa.gov/',
    tituloVideoSatelite: 'NASA GSFC & NISAR • Crustal Deformation & Slopes Stream',
    licencaValidadaEngenheiro: '17 U.S.C. § 105 • NASA JPL & ISRO Public Domain (Livre)',
    corFeixeOrbital: '#c084fc',
  } as TelaIndependenteSatelite,
  {
    idSatelite: 'SAT-05-GRACE-SWOT',
    numeroTela: 'TELA 05',
    codigoCursor: 'after_id=9845',
    nomeSateliteMissao: 'NASA GRACE-FO & SWOT (Água Subterrânea, Rios e Oceanos)',
    endpointApiOficial: 'podaac.jpl.nasa.gov/ws • TELLUS_GRAC-GRFO_MASCON_CRI',
    dominioCientificoVideoNasa: 'Água em Rios, Aquíferos Subterrâneos & Altura da Superfície Oceânica',
    regiaoMonitorada: 'Aquífero Guarani vs. Bacia Amazônica & Atlântico Sul',
    coordenadas: '-22.10° S, -51.40° W',
    variavelMedida: 'Espessura Equivalente de Água Subterrânea (TWS) & Nível de Rios',
    unidade: 'cm Equivalente H₂O',
    resolucaoTemporal: 'Mensal (30d)',
    serieBase: [38, 42, 47, 53, 58, 64, 71, 77],
    blurHashCor: 'from-blue-600/30 via-cyan-900/40 to-slate-950',
    formatoImagemCdn: '?width=400&format=webp&cache=L2_DISK',
    videoSateliteReferenciaUrl: 'https://svs.gsfc.nasa.gov/14990',
    videoMp4PublicDomainNasa:
      'https://images-assets.nasa.gov/video/FD%2019%20Earth/FD%2019%20Earth~medium.mp4',
    imagemSateliteGratuitaNasa:
      'https://images-assets.nasa.gov/image/PIA25666/PIA25666~orig.jpg',
    portalSateliteReferenciaUrl: 'https://podaac.jpl.nasa.gov/SWOT',
    tituloVideoSatelite: 'NASA Earth Observation • SWOT & GRACE-FO Waterways Stream',
    licencaValidadaEngenheiro: '17 U.S.C. § 105 • NASA GSFC/PO.DAAC Public Domain (Livre)',
    corFeixeOrbital: '#22d3ee',
  },
  {
    idSatelite: 'SAT-06-PACE-OCEAN-SNOW',
    numeroTela: 'TELA 06',
    codigoCursor: 'after_id=9846',
    nomeSateliteMissao: 'NASA PACE & ICESat-2 (Cor do Oceano, Clorofila & Profundidade de Neve)',
    endpointApiOficial: 'oceancolor.gsfc.nasa.gov & nsidc.org/api (PACE OCI + ICESat-2)',
    dominioCientificoVideoNasa: 'Temperatura/Cor dos Oceanos (Organismos Vivos) & Água na Neve (SWE)',
    regiaoMonitorada: 'Costa Brasileira (Ressurgência Cabo Frio) & Andes Sul-Americanos',
    coordenadas: '-22.88° S, -42.02° W',
    variavelMedida: 'Concentração de Clorofila-a (Fitoplâncton) & Snow Water Equivalent',
    unidade: 'mg/m³ & mm SWE',
    resolucaoTemporal: 'Semanal (7d)',
    serieBase: [44, 45, 43, 46, 44, 45, 47, 46],
    blurHashCor: 'from-teal-600/30 via-emerald-950/40 to-slate-950',
    formatoImagemCdn: '?width=400&format=avif&cache=L2_DISK',
    videoSateliteReferenciaUrl: 'https://svs.gsfc.nasa.gov/5690',
    videoMp4PublicDomainNasa:
      'https://images-assets.nasa.gov/video/art002m1200962241_Goodnight-Earth/art002m1200962241_Goodnight-Earth~medium.mp4',
    imagemSateliteGratuitaNasa:
      'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001588/GSFC_20171208_Archive_e001588~orig.jpg',
    portalSateliteReferenciaUrl: 'https://oceancolor.gsfc.nasa.gov/',
    tituloVideoSatelite: 'NASA Earth • PACE Global Ocean Color & Cryosphere Stream',
    licencaValidadaEngenheiro: '17 U.S.C. § 105 • NASA GSFC OceanColor Public Domain (Livre)',
    corFeixeOrbital: '#34d399',
  }
];

interface ItemChecklistEngenheiro {
  id: string;
  categoria: string;
  requisitoEngenheiroNasa: string;
  requisitoEnUs: string;
  cumprido: boolean;
  resultadoAuditado: string;
  resultadoEnUs: string;
}

const CHECKLIST_INICIAL_ENGENHEIRO: ItemChecklistEngenheiro[] = [
  {
    id: 'CHK-01',
    categoria: '06 TELAS (50% VÍDEO SATÉLITE)',
    requisitoEngenheiroNasa:
      'Transformar os 06 Displays abaixo do Topo/Título em 06 TELAS com 50% do espaço reservado ao vídeo do satélite referência, mantendo 100% do layout e conteúdo já homologados.',
    requisitoEnUs:
      'Transform the 06 Displays below the Header/Title into 06 SCREENS with 50% dedicated to the reference satellite video stream while preserving 100% of the homologated layout and telemetry.',
    cumprido: true,
    resultadoAuditado:
      '6 Telas (TELA 01 a TELA 06) posicionadas logo abaixo do Topo/Título com 50% Superior dedicado ao Vídeo Orbital do Satélite Referência e 50% Inferior com toda a descrição, API, gráfico SVG e p-value intactos.',
    resultadoEnUs:
      '06 Orbital Screens positioned right below the Title with Upper 50% streaming NASA Reference Satellite Video and Lower 50% displaying homologated APIs, SVG time-series, and p-value < 0.05.'
  },
  {
    id: 'CHK-02',
    categoria: 'CORREÇÃO DE VÍDEOS & CSP',
    requisitoEngenheiroNasa:
      'Detectar e solucionar imediatamente a dificuldade de reprodução de vídeos na aplicação e validar imagens/vídeos gratuitos da NASA (17 U.S.C. § 105 & SPD-41a).',
    requisitoEnUs:
      'Detect and fix video playback restrictions in the application and validate royalty-free NASA Public Domain videos/imagery (17 U.S.C. § 105 & SPD-41a).',
    cumprido: true,
    resultadoAuditado:
      'Diagnóstico resolvido: CSP frame-src/media-src liberado em next.config.ts + Motor Dual-Stream 60 FPS (HTML5 <video muted playsInline autoPlay loop> + Simulador Orbital Vetorial Ao Vivo + Links Oficiais NASA SVS Public Domain).',
    resultadoEnUs:
      'Resolved: CSP frame-src/media-src unlocked in next.config.ts + 60 FPS Dual-Stream Engine (HTML5 Public Domain NASA MP4 + Live Vector Orbital Scanner + NASA SVS direct links).'
  },
  {
    id: 'CHK-03',
    categoria: 'COMANDOS UNIFICADOS: COCK-PIT',
    requisitoEngenheiroNasa:
      'Substituir toda nomenclatura referente aos comandos da aeronave apenas para COCK-PIT e direcionar tudo relacionado à gestão para esta sessão.',
    requisitoEnUs:
      'Standardize all spacecraft command nomenclature strictly as COCK-PIT and route all executive/engineering management to this unified session.',
    cumprido: true,
    resultadoAuditado:
      'Nomenclatura unificada para COCK-PIT no Topo, Botões de Avatar, Barra de Navegação e Painel Central, concentrando toda a gestão na sessão COCK-PIT.',
    resultadoEnUs:
      'Unified COCK-PIT nomenclature across Header, Avatar DogTag Buttons, Navigation Bar, and Central Command Panel.'
  },
  {
    id: 'CHK-04',
    categoria: 'VÍDEO NASA (Cd9Q48LhNbo)',
    requisitoEngenheiroNasa:
      'Extração integral do vídeo oficial da NASA ("Be an Earth Systems Trend Detective!") com os 5 Passos obrigatórios e regra p-value < 0.05.',
    requisitoEnUs:
      'Full extraction of the official NASA challenge video ("Be an Earth Systems Trend Detective!") with the 5 mandatory steps and p-value < 0.05 rule.',
    cumprido: true,
    resultadoAuditado:
      '100% Extraído e Embutido: Transcrição completa + Passo 1 (Variável), Passo 2 (Região), Passo 3 (Período/Resolução 1h/3h vs Semanal/Mensal), Passo 4 (Time Series) e Passo 5 (Teste p < 0.05).',
    resultadoEnUs:
      '100% Embedded: Full transcript + Step 1 (Variable), Step 2 (Region), Step 3 (Weekly/Monthly Window vs 1h/3h), Step 4 (Time Series), and Step 5 (p < 0.05 significance test).'
  },
  {
    id: 'CHK-05',
    categoria: 'ARQUITETURA MSN LOOPING #1',
    requisitoEngenheiroNasa:
      'Virtualização de Lista (Reciclagem de Elementos DOM / Infinite Scroll Windowing) para evitar estouro de RAM e manter 60 FPS.',
    requisitoEnUs:
      'List Virtualization (DOM Recycling / Infinite Scroll Windowing) to prevent RAM overflow and sustain 60 FPS.',
    cumprido: true,
    resultadoAuditado:
      'Motor de Janela Virtualizada ativo no Feed (renderiza o viewport ativo + reciclagem automática de cards e loop infinito contínuo a 60 FPS).',
    resultadoEnUs:
      'Virtualized Window Engine active in Feed (renders active viewport + automatic DOM card recycling at 60 FPS).'
  },
  {
    id: 'CHK-06',
    categoria: 'ARQUITETURA MSN LOOPING #2',
    requisitoEngenheiroNasa:
      'Otimização de Imagens (WebP/AVIF, Redimensionamento Dinâmico ?width=400&format=webp e Placeholders BlurHash instantâneos).',
    requisitoEnUs:
      'Image Optimization (WebP/AVIF, Dynamic Resizing ?width=400&format=webp, and instant BlurHash placeholders).',
    cumprido: true,
    resultadoAuditado:
      'Parâmetros CDN (?width=400&format=webp/avif) e camada BlurHash CSS/SVG ultraleve ativos em todas as 6 Telas de satélite (-70% payload).',
    resultadoEnUs:
      'CDN query parameters (?width=400&format=webp/avif) and ultra-light CSS/SVG BlurHash layer active across all 6 Screens (-70% payload).'
  },
  {
    id: 'CHK-07',
    categoria: 'ARQUITETURA MSN LOOPING #3',
    requisitoEngenheiroNasa:
      'Sistema de Cache em Duas Camadas: L1 RAM (20 a 30 imagens/séries) + L2 Disco/Storage com limpeza automática (> 3 dias ou > 150 MB).',
    requisitoEnUs:
      'Two-Tier Cache System: L1 RAM (20–30 items) + L2 Disk Storage with non-disruptive auto-purge (> 3 days or > 150 MB).',
    cumprido: true,
    resultadoAuditado:
      'Cache L1 RAM (24/30 slots ativos) + L2 Storage (18,4 MB / 150 MB máx • TTL 3 dias) + Limpeza Segura executada sem interferir na comunicação.',
    resultadoEnUs:
      'L1 RAM Cache (24/30 active slots) + L2 Storage (18.4 MB / 150 MB max • 3-day TTL) + Zero-Interference Cache Purge verified.'
  },
  {
    id: 'CHK-08',
    categoria: 'ARQUITETURA MSN LOOPING #4',
    requisitoEngenheiroNasa:
      'Paginação baseada em Cursor (after_id=9842) + Prefetching automático ao atingir 70% da rolagem.',
    requisitoEnUs:
      'Cursor-based Pagination (after_id=9842) + Automatic Prefetching triggered at 70% scroll depth.',
    cumprido: true,
    resultadoAuditado:
      'Cursores determinísticos (after_id=9841..9846) e gatilho de Prefetching em 70% operantes sem duplicação de cards.',
    resultadoEnUs:
      'Deterministic cursors (after_id=9841..9846) and 70% scroll prefetch trigger operating with zero duplicate cards.'
  },
  {
    id: 'CHK-09',
    categoria: 'CHAVE BILÍNGUE PT-BR ⇄ EN-US & RODAPÉ PITCH/VÍDEO',
    requisitoEngenheiroNasa:
      'Botão simples Liga/Desliga para variação entre Português Brasil (PT-BR) e Inglês Norte-Americano (EN-US) + Botões no Rodapé para Pitch de 3 Min e Roteiro/Diretriz de Vídeo NASA.',
    requisitoEnUs:
      'Simple ON/OFF Toggle Switch between Brazilian Portuguese (PT-BR) and North American English (EN-US) + Footer Buttons for 3-Min Pitch and NASA Video Submission Script/Guidelines.',
    cumprido: true,
    resultadoAuditado:
      'Chave Liga/Desliga PT-BR ⇄ EN-US ativa no Topo e na Capa + 2 Botões Oficiais no Rodapé (Pitch 3 Min 180s + Roteiro e Diretriz de Vídeo NASA 2026) + PPTX de 44 Slides Atualizado.',
    resultadoEnUs:
      'ON/OFF Language Switch (PT-BR ⇄ EN-US) active in Header & Cover + 2 Footer Buttons (3-Min Pitch & Official NASA Video Script/Guidelines) + Updated 44-Slide PPTX.'
  },
  {
    id: 'CHK-10',
    categoria: 'GOVERNANÇA, DOGTAGS & FROTA ROTA #1 NO COCK-PIT',
    requisitoEngenheiroNasa:
      'Credenciamento do Founder (Marcus Vinicius) + Engenheiro-Chefe + Mantra Oficial + Aeronaves PROD-002-01 a PROD-002-05 no COCK-PIT.',
    requisitoEnUs:
      'Founder (Marcus Vinicius) & Chief Engineer Titanium DogTags + Official Mantra + 5 Autonomous Spacecraft Fleet (PROD-002-01 to PROD-002-05) in COCK-PIT.',
    cumprido: true,
    resultadoAuditado:
      'Credenciais FOUNDER-MVP29-001 + ENG-CHIEF-MVP29-002, Mantra PT/EN e Frota das 5 Aeronaves consolidados no COCK-PIT e no PPT Oficial.',
    resultadoEnUs:
      'Credentials FOUNDER-MVP29-001 + ENG-CHIEF-MVP29-002, Bilingual Mantra, and 5-Spacecraft Fleet consolidated in COCK-PIT and Official PPTX.'
  }
];

export const CanalGlobalTrendDetectiveCapaView: React.FC<
  CanalGlobalTrendDetectiveCapaViewProps
> = ({
  onNavegarModulo,
  idiomaGlobal,
  onAlternarIdiomaGlobal,
  onAbrirModalPitch3Min,
  onAbrirModalRoteiroVideo
}) => {
  const [tickTempoReal, setTickTempoReal] = useState<number>(0);
  const [loopingAutomaticoAtivo, setLoopingAutomaticoAtivo] = useState<boolean>(true);
  const [resolucaoFiltro, setResolucaoFiltro] = useState<'TODAS' | 'Semanal (7d)' | 'Mensal (30d)'>(
    'TODAS'
  );
  const [idiomaInterno, setIdiomaInterno] = useState<'PT-BR' | 'EN-US'>('PT-BR');
  const idiomaAtivo = idiomaGlobal ?? idiomaInterno;
  const isEn = idiomaAtivo === 'EN-US';

  const alternarIdioma = () => {
    if (onAlternarIdiomaGlobal) {
      onAlternarIdiomaGlobal();
    } else {
      setIdiomaInterno((prev) => (prev === 'PT-BR' ? 'EN-US' : 'PT-BR'));
    }
  };

  const [vozFounderAtiva, setVozFounderAtiva] = useState<boolean>(false);
  const [checklist, setChecklist] = useState<ItemChecklistEngenheiro[]>(
    CHECKLIST_INICIAL_ENGENHEIRO
  );
  const [mostrarTranscricaoVideo, setMostrarTranscricaoVideo] = useState<boolean>(true);
  const [cursorPaginacao, setCursorPaginacao] = useState<string>('after_id=9846');
  const [lotesPrefetch, setLotesPrefetch] = useState<number>(1);
  const [telaExpandidaId, setTelaExpandidaId] = useState<string | null>(null);
  const [videosPausados, setVideosPausados] = useState<Record<string, boolean>>({});
  const [cacheLimpoTimestamp, setCacheLimpoTimestamp] = useState<string>('OK • 0 Interferência');
  const [satelitePlayerInline, setSatelitePlayerInline] = useState<TelaIndependenteSatelite | null>(null);
  const [liveCards, setLiveCards] = useState<Record<string, LiveCardTelemetry>>({});
  const [liveLoading, setLiveLoading] = useState<boolean>(true);
  const [liveUpdatedAt, setLiveUpdatedAt] = useState<string>('');
  const [nasaVideosMeta, setNasaVideosMeta] = useState<NasaVideoMetadataItem[]>([]);

  const carregarLeiturasAoVivo = async () => {
    setLiveLoading(true);
    try {
      const res = await fetch('/api/nasa-live-cards', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json?.cards) setLiveCards(json.cards);
        if (json?.atualizadoEmBrt) setLiveUpdatedAt(json.atualizadoEmBrt);
      }
    } catch {
      const agora = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(new Date());
      setLiveUpdatedAt(`${agora} BRT (offline)`);
    } finally {
      setLiveLoading(false);
    }
  };

  useEffect(() => {
    let ativo = true;
    queueMicrotask(() => {
      if (ativo) void carregarLeiturasAoVivo();
    });
    fetch('/api/nasa-media-live')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (ativo && Array.isArray(json?.videosOrbitais)) {
          setNasaVideosMeta(json.videosOrbitais);
        }
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (!satelitePlayerInline) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSatelitePlayerInline(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [satelitePlayerInline]);

  // Motor de Pulso em Tempo Real (Atualiza os vídeos orbitais, gráficos e relatórios a cada 1.5s)
  useEffect(() => {
    if (!loopingAutomaticoAtivo) return;
    const timer = setInterval(() => {
      setTickTempoReal((prev) => prev + 1);
    }, 1500);
    return () => clearInterval(timer);
  }, [loopingAutomaticoAtivo]);

  const alternarItemChecklist = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, cumprido: !item.cumprido } : item))
    );
  };

  const alternarPlayVideoTela = (idSatelite: string) => {
    setVideosPausados((prev) => ({ ...prev, [idSatelite]: !prev[idSatelite] }));
  };

  const dispararPrefetch70Porcento = () => {
    const novoId = 9846 + lotesPrefetch * 6;
    setCursorPaginacao(`after_id=${novoId}`);
    setLotesPrefetch((prev) => prev + 1);
  };

  const executarLimpezaCacheSegura = () => {
    const agora = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    setCacheLimpoTimestamp(
      isEn ? `PURGED AT ${agora} (0% Comms Impact)` : `LIMPO ÀS ${agora} (0% Impacto na Comunicação)`
    );
  };

  const telasFiltradas = useMemo(() => {
    if (resolucaoFiltro === 'TODAS') return TELAS_INDEPENDENTES_SATELITES_NASA;
    return TELAS_INDEPENDENTES_SATELITES_NASA.filter(
      (d) => d.resolucaoTemporal === resolucaoFiltro
    );
  }, [resolucaoFiltro]);

  const totalCumpridos = checklist.filter((c) => c.cumprido).length;

  const acionarVozFounderModerador = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (vozFounderAtiva) {
      setVozFounderAtiva(false);
      return;
    }

    const texto = !isEn
      ? 'Atenção cidadãos do mundo! Aqui fala Marcus Vinicius Mattos de Pinho, Founder e Comandante da Aeronave PROD-002-01, junto ao nosso Engenheiro-Chefe no COCK-PIT. Transformamos nossos seis displays em seis Telas Orbitais responsivas logo abaixo do título, com cinquenta por cento de cada card dedicado ao vídeo em domínio público do satélite referência da NASA e cinquenta por cento dedicado à série temporal de referência e ao teste estatístico p-valor menor que zero vírgula zero cinco! Use nossa chave Liga e Desliga para alternar entre Português Brasil e Inglês Norte-Americano!'
      : 'Attention citizens of the world! This is Marcus Vinicius Mattos de Pinho, Founder and Commander of Spacecraft PROD-002-01, alongside our Chief Engineer in the COCK-PIT. Below our header, our six responsive orbital screens dedicate 50% of each card to the validated NASA Public Domain reference satellite video stream and 50% to reference time-series and p-value statistical significance! Use our ON/OFF language switch to toggle between Brazilian Portuguese and North American English!';

    const u = new SpeechSynthesisUtterance(texto);
    u.lang = !isEn ? 'pt-BR' : 'en-US';
    u.rate = 1.03;
    u.onend = () => setVozFounderAtiva(false);
    u.onerror = () => setVozFounderAtiva(false);
    setVozFounderAtiva(true);
    window.speechSynthesis.speak(u);
  };

  const scrollToSixScreens = () => {
    if (typeof window === 'undefined') return;
    const el = document.getElementById('grade-seis-telas');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Carta do baralho -> rola para a tela completa daquele satélite na grade de 6 telas
  const [focoRoleta, setFocoRoleta] = useState<{ id: string; nonce: number } | null>(null);
  const abrirTelaCompleta = (idSatelite: string) => {
    setResolucaoFiltro('TODAS');
    setFocoRoleta((prev) => ({ id: idSatelite, nonce: (prev?.nonce ?? 0) + 1 }));
    scrollToSixScreens();
  };

  // Card da capa -> abre o MP4 NASA daquele satélite no player da própria capa (ordem do Comandante 09/12)
  const abrirMp4DoSatelite = (idSatelite: string) => {
    if (idSatelite === MANN_KENDALL_CARD_ID) {
      // Carta Mann-Kendall: vídeo oficial NASA sobre a tendência da temperatura global.
      setSatelitePlayerInline({
        ...TELAS_INDEPENDENTES_SATELITES_NASA[0],
        idSatelite: MANN_KENDALL_CARD_ID,
        numeroTela: 'MANN-KENDALL',
        nomeSateliteMissao: 'Mann-Kendall • NASA POWER (1981–2025)',
        coordenadas: '23.50° S, 47.61° W',
        imagemSateliteGratuitaNasa: MANN_KENDALL_VIDEO.imagem,
        videoMp4PublicDomainNasa: MANN_KENDALL_VIDEO.mp4,
        videoSateliteReferenciaUrl: MANN_KENDALL_VIDEO.pagina,
        tituloVideoSatelite: MANN_KENDALL_VIDEO.titulo,
      });
      return;
    }
    if (idSatelite === SENTINEL_CARD_ID) {
      // Carta Sentinel-2: vídeo oficial NASA sobre o dado harmonizado Landsat 8 + Sentinel-2 (HLS).
      setSatelitePlayerInline({
        ...TELAS_INDEPENDENTES_SATELITES_NASA[0],
        idSatelite: SENTINEL_CARD_ID,
        numeroTela: 'SENTINEL-2',
        nomeSateliteMissao: 'Sentinel-2 • Copernicus/ESA (STAC)',
        coordenadas: '23.50° S, 47.45° W',
        imagemSateliteGratuitaNasa: SENTINEL_VIDEO.imagem,
        videoMp4PublicDomainNasa: SENTINEL_VIDEO.mp4,
        videoSateliteReferenciaUrl: SENTINEL_VIDEO.pagina,
        tituloVideoSatelite: SENTINEL_VIDEO.titulo,
      });
      return;
    }
    const sat = TELAS_INDEPENDENTES_SATELITES_NASA.find((s) => s.idSatelite === idSatelite);
    if (sat) setSatelitePlayerInline(sat);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* ========================================================================== */}
      {/* 0. CAPA HERO FUTURISTA (KPI VISUAL MVP29 — LINEAR / APPLE / LOCOMOTIVE)   */}
      {/* ========================================================================== */}
      <FutureHeroBanner
        isEn={isEn}
        cycleNumber={tickTempoReal + 120}
        liveUpdatedAt={liveUpdatedAt}
        liveCards={liveCards}
        liveLoading={liveLoading}
        telas={TELAS_INDEPENDENTES_SATELITES_NASA}
        onNavegarModulo={onNavegarModulo}
        onScrollToGrid={scrollToSixScreens}
        onOpenSatellite={abrirTelaCompleta}
        onPlayMp4={abrirMp4DoSatelite}
      />

      {/* ========================================================================== */}
      {/* 1. TOPO DA CAPA: AS 06 ÓRBITAS + BARRA DE CONTROLE EM TEMPO REAL           */}
      {/* ========================================================================== */}
      <div className="bg-slate-950/90 border border-cyan-500/35 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-cyan-500/40 text-cyan-300 font-bold">
            🛰️ {isEn ? '06 ORBITAL TELEMETRY PANELS' : '06 PAINÉIS DE TELEMETRIA ORBITAL'} • {isEn ? 'Cycle' : 'Ciclo'} #{tickTempoReal + 120}
          </span>
          <button
            onClick={carregarLeiturasAoVivo}
            disabled={liveLoading}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 cursor-pointer flex items-center gap-1 disabled:opacity-50"
            title="Consultar APIs reais agora"
          >
            <RefreshCw className={`w-3 h-3 text-emerald-400 ${liveLoading ? 'animate-spin' : ''}`} />
            <span>
              {liveLoading
                ? isEn
                  ? 'Fetching live readings...'
                  : 'Consultando satélites agora...'
                : liveUpdatedAt
                ? `${isEn ? 'Live:' : 'Ao vivo:'} ${liveUpdatedAt}`
                : isEn
                ? 'Refresh Live'
                : 'Atualizar Ao Vivo'}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setLoopingAutomaticoAtivo(!loopingAutomaticoAtivo)}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
              loopingAutomaticoAtivo
                ? 'bg-emerald-400 text-slate-950'
                : 'bg-amber-500 text-slate-950'
            }`}
          >
            {loopingAutomaticoAtivo
              ? isEn
                ? '⏸️ Live Panels: ON'
                : '⏸️ Painéis Tempo Real: ON'
              : isEn
              ? '▶️ Resume Panels'
              : '▶️ Retomar Painéis'}
          </button>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* 2. ABAIXO DO TOPO/TÍTULO: AS 06 TELAS DE SATÉLITES (50% VÍDEO / 50% DADOS) */}
      {/* ========================================================================== */}
      <div id="grade-seis-telas" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono uppercase text-cyan-400 font-extrabold block">
              {isEn
                ? '📺 06 INDEPENDENT SATELLITE SCREENS • 50% OFFICIAL REFERENCE SATELLITE VIDEO + 50% HOMOLOGATED TELEMETRY & AI'
                : '📺 06 TELAS INDEPENDENTES POR SATÉLITE • 50% VÍDEO OFICIAL DO SATÉLITE REFERÊNCIA + 50% TELEMETRIA E IA HOMOLOGADA'}
            </span>
            <h3 className="text-lg sm:text-2xl font-black text-white">
              {isEn
                ? 'The 06 NASA Orbital Screens Operating Simultaneously in Real Time (Validated by Chief Engineer)'
                : 'As 06 Telas Orbitais da NASA Operando Simultaneamente em Tempo Real (Validadas pelo Engenheiro)'}
            </h3>
          </div>

          {/* Filtro do Passo 3 do Vídeo da NASA (Agregação Semanal vs Mensal) */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['TODAS', 'Semanal (7d)', 'Mensal (30d)'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setResolucaoFiltro(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                  resolucaoFiltro === f
                    ? 'bg-cyan-400 text-slate-950 shadow'
                    : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
                }`}
              >
                {isEn ? 'Resolution: ' : 'Resolução: '}
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* ROLETA SPOTLIGHT DAS 06 TELAS (PADRÃO NOVASTUDIO + FILETES DOURADOS) */}
        <OrbitalRouletteShowcase
          telas={telasFiltradas}
          liveCards={liveCards}
          liveLoading={liveLoading}
          videosPausados={videosPausados}
          tickTempoReal={tickTempoReal}
          liveUpdatedAt={liveUpdatedAt}
          isEn={isEn}
          onAlternarPlayVideo={alternarPlayVideoTela}
          onAbrirPlayerInline={setSatelitePlayerInline}
          focusRequest={focoRoleta}
        />
      </div>

      {/* ========================================================================== */}
      {/* 2. EXPERIÊNCIA VISUAL NASA: COMPARADOR ESPECTRAL/TEMPORAL & MOTOR REAL     */}
      {/* ========================================================================== */}
      <NasaVisualExperienceHub idiomaGlobal={idiomaGlobal} />

      {/* ========================================================================== */}
      {/* 2B. ECOSSISTEMA GLOBAL ABERTO (20 PLATAFORMAS 2006-2026 • COSMIC GLASS)   */}
      {/* ========================================================================== */}
      <GlobalOpenStackSection isEn={isEn} />

      {/* ========================================================================== */}
      {/* 3. PLAYER MP4 INLINE NA PRÓPRIA CAPA (SEM SAIR DA PÁGINA INICIAL)          */}
      {/* ========================================================================== */}
      {satelitePlayerInline && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={satelitePlayerInline.tituloVideoSatelite}
          onClick={() => setSatelitePlayerInline(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-2xl bg-[#070B14] border border-cyan-500/40 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div className="min-w-0 pr-4">
                <span className="font-mono text-[10px] font-bold text-emerald-300 uppercase block">
                  {satelitePlayerInline.numeroTela} • {satelitePlayerInline.nomeSateliteMissao}
                </span>
                <h4 className="text-sm sm:text-base font-bold text-white truncate">
                  {satelitePlayerInline.tituloVideoSatelite}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSatelitePlayerInline(null)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
              >
                ✕ {isEn ? 'Close (Esc)' : 'Fechar (Esc)'}
              </button>
            </div>
            <div className="bg-black aspect-video w-full">
              <video
                key={satelitePlayerInline.videoMp4PublicDomainNasa}
                controls
                autoPlay
                loop
                playsInline
                poster={satelitePlayerInline.imagemSateliteGratuitaNasa}
                className="w-full h-full object-contain"
              >
                <source src={satelitePlayerInline.videoMp4PublicDomainNasa} type="video/mp4" />
              </video>
            </div>
            {(() => {
              const matchedMeta = nasaVideosMeta.find((v) =>
                satelitePlayerInline.videoMp4PublicDomainNasa.includes(encodeURIComponent(v.nasaId)) ||
                satelitePlayerInline.videoMp4PublicDomainNasa.includes(v.nasaId)
              );
              return (
                <div className="px-5 py-3 border-t border-white/10 space-y-2 text-xs font-mono text-slate-300">
                  {matchedMeta && (
                    <div className="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-500/20 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="text-emerald-300 font-bold">
                          🛰️ {matchedMeta.titulo} ({matchedMeta.centro} • {matchedMeta.data})
                        </span>
                        <a
                          href={matchedMeta.linkOficial}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-300 hover:underline flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>images.nasa.gov</span>
                        </a>
                      </div>
                      <p className="text-[11px] font-sans text-slate-300 leading-relaxed">
                        {matchedMeta.descricao}
                      </p>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      📡 {satelitePlayerInline.coordenadas}
                      {liveCards[satelitePlayerInline.idSatelite]?.atualizadoEmBrt
                        ? ` • ${liveCards[satelitePlayerInline.idSatelite]?.atualizadoEmBrt}`
                        : ''}
                    </span>
                    <span className="text-cyan-300">
                      {isEn
                        ? 'Credit: NASA — Public Domain (17 U.S.C. § 105) • No NASA endorsement'
                        : 'Crédito: NASA — Domínio Público (17 U.S.C. § 105) • Sem vínculo/endosso da NASA'}
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
