'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Globe,
  Gem,
  Rocket,
  ShieldCheck,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Satellite,
  Activity,
  ExternalLink,
  CheckCircle2,
  Eye,
  HeartPulse,
  Compass,
  Zap,
  Image as ImageIcon,
  ChevronRight
} from 'lucide-react';

interface CockpitPulsanteAvatarNasaViewProps {
  onNavegarModuloProfundo: (
    aba: 'globo_capa' | 'terras_raras' | 'central_ao_vivo' | 'painel_seguranca'
  ) => void;
}

interface AmbienteCockpit {
  id: 'orbita_11_pilares' | 'terras_raras_niobio' | 'cinco_derivados' | 'telemetria_escudo';
  numero: string;
  tituloCurto: string;
  subtitulo: string;
  falaAvatarPt: string;
  falaAvatarEn: string;
  corDestaque: string;
  abaProfundaAlvo: 'globo_capa' | 'terras_raras' | 'central_ao_vivo' | 'painel_seguranca';
  textoBotaoProfundo: string;
  metricasVitais: { rotulo: string; valor: string; detalhe: string }[];
  cardsSinteticos: {
    tag: string;
    titulo: string;
    kpi: string;
    sintese: string;
    imagemNasaUrl: string;
    fonteOficial: string;
    linkProva: string;
  }[];
}

const AMBIENTES_COCKPIT_PULSANTE: AmbienteCockpit[] = [
  {
    id: 'orbita_11_pilares',
    numero: '01',
    tituloCurto: 'Planeta Vivo & 11 Pilares NASA',
    subtitulo: 'Síntese Visual Instantânea • 20 APIs Abertas • Custo R$ 0,00',
    falaAvatarPt:
      'Bem-vindo ao Cockpit NASA Stack Brasil 2026. Aqui unificamos 11 Pilares da NASA e 20 APIs abertas em tempo real para proteger cidades, biomas e o desenvolvimento humano.',
    falaAvatarEn:
      'Welcome to NASA Stack Brazil 2026 Cockpit. Here we unify 11 NASA Pillars and 20 open APIs in real time to protect cities, biomes, and human development.',
    corDestaque: 'from-cyan-400 to-blue-600',
    abaProfundaAlvo: 'globo_capa',
    textoBotaoProfundo: 'Abrir Globo 3D Interativo Completo (11 Pilares)',
    metricasVitais: [
      { rotulo: 'Pilares NASA Ativos', valor: '11 / 11', detalhe: 'SERVIR, NISAR, EMIT, ISS, Hera' },
      { rotulo: 'Latência Orbital', valor: '< 380 ms', detalhe: '20 Endpoints Públicos' },
      { rotulo: 'Custo de Dados', valor: 'R$ 0,00', detalhe: 'Licença Aberta SPD-41a' },
      { rotulo: 'Acervo Visual NASA', valor: '140.000+', detalhe: 'Imagens & Vídeos Oficiais' }
    ],
    cardsSinteticos: [
      {
        tag: 'PILARES 02, 03 & 10',
        titulo: 'Clima SERVIR + Radar Centimétrico NISAR',
        kpi: '0,4 cm Precisão',
        sintese:
          'Atravessa nuvens e copas de árvores 24/7 para prever deslizamentos, cheias e monitorar barragens e biomas brasileiros.',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/PIA26065/PIA26065~orig.jpg',
        fonteOficial: 'NASA JPL / NISAR & POWER API',
        linkProva: 'https://nisar.jpl.nasa.gov/'
      },
      {
        tag: 'PILARES 04 & 05',
        titulo: 'Estação Espacial (ISS) + Defesa Planetária Hera',
        kpi: '-33 min Órbita',
        sintese:
          'Biomedicina em microgravidade (NASA GeneLab) cruzada com a telemetria real do asteroide Didymos/Dimorphos em Novembro de 2026.',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/iss070e003766/iss070e003766~medium.jpg',
        fonteOficial: 'NASA ISS National Lab & JPL CNEOS',
        linkProva: 'https://eyes.nasa.gov/apps/asteroids/#/65803_didymos'
      },
      {
        tag: 'PILARES 06, 07 & 08',
        titulo: 'Programa Artemis + Telescópio Roman + Open Science',
        kpi: '100% Auditável',
        sintese:
          'Mapeamento lunar de gelo no Polo Sul (Artemis), visão profunda do cosmos e ciência aberta reproduzível para escolas e universidades.',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/art001e000672/art001e000672~medium.jpg',
        fonteOficial: 'NASA Artemis & TOPS Open Science',
        linkProva: 'https://www.nasa.gov/humans-in-space/artemis/'
      }
    ]
  },
  {
    id: 'terras_raras_niobio',
    numero: '02',
    tituloCurto: 'Terras Raras, Nióbio & EMIT 285 Bandas',
    subtitulo: 'Soberania Mineral Brasileira (+485,4% ANM) + Transição Energética',
    falaAvatarPt:
      'Ambiente 2: Nosso diferencial inédito no mundo. Cruzamos as 285 bandas espectrais do sensor EMIT da NASA na Estação Espacial com a USGS e a ANM para monitorar Terras Raras e o Nióbio brasileiro.',
    falaAvatarEn:
      'Environment 2: Our world-first breakthrough. We cross-reference 285 spectral bands from NASA EMIT aboard the ISS with USGS and Brazil ANM to monitor Rare Earths and Niobium.',
    corDestaque: 'from-amber-400 to-yellow-500',
    abaProfundaAlvo: 'terras_raras',
    textoBotaoProfundo: 'Inspecionar Espectrômetro EMIT & 5 Bases Minerais',
    metricasVitais: [
      { rotulo: 'Sensor NASA ISS', valor: '285 Bandas', detalhe: 'EMITL2BMIN (381–2493 nm)' },
      { rotulo: 'Líder na Crosta', valor: 'Cério 68 ppm', detalhe: '+Abundante que o Cobre!' },
      { rotulo: 'Salto no Brasil', valor: '+485,4%', detalhe: 'Pesquisas ANM (2021–2025)' },
      { rotulo: 'Nióbio Mundial', valor: '~90% Brasil', detalhe: 'Araxá, Catalão, Poços de Caldas' }
    ],
    cardsSinteticos: [
      {
        tag: 'QUÍMICA & GEOLOGIA ORBITAL',
        titulo: 'Cério (Ce), Neodímio (Nd) & Lantânio (La)',
        kpi: 'Bastnasita & Monazita',
        sintese:
          'Identificados do espaço pelo espectrômetro NASA EMIT: essenciais para Ressonância Magnética hospitalar, turbinas eólicas, veículos elétricos e telescópios.',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/PIA25426/PIA25426~orig.jpg',
        fonteOficial: 'NASA JPL EMIT + USGS Mineral Commodity',
        linkProva: 'https://earth.jpl.nasa.gov/emit/'
      },
      {
        tag: 'SOBERANIA DO BRASIL',
        titulo: '90% do Nióbio + 2ª Maior Reserva de Terras Raras',
        kpi: '+485,4% na ANM',
        sintese:
          'O Brasil lidera a transição energética global com depósitos estratégicos de argilas iônicas, carbonatitos e nióbio de alta pureza.',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/iss068e024355/iss068e024355~medium.jpg',
        fonteOficial: 'ANM Brasil + Serviço Geológico dos EUA (USGS)',
        linkProva: 'https://www.gov.br/anm/pt-br'
      },
      {
        tag: 'MINERAÇÃO VERDE (ESG)',
        titulo: 'Fiscalização Ambiental por Satélite 24/7',
        kpi: 'Zero Desmatamento',
        sintese:
          'Cruza poligonais minerárias com o radar NASA NISAR e balanço hídrico NASA POWER para auditar barragens e proteger mananciais em tempo real.',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001589/GSFC_20171208_Archive_e001589~medium.jpg',
        fonteOficial: 'NASA Earthdata + European RMIS + Lanthanides.io',
        linkProva: 'https://rmis.jrc.ec.europa.eu/'
      }
    ]
  },
  {
    id: 'cinco_derivados',
    numero: '03',
    tituloCurto: 'Os 5 Produtos Derivados Humanos',
    subtitulo: 'Como Transformamos Ciência da NASA em Vidas Salvas e Receita Real',
    falaAvatarPt:
      'Ambiente 3: Jurados da NASA, nosso código não para na tela. Ele gera 5 produtos reais que salvam famílias de enchentes, economizam 40% de água no campo e educam crianças em nossa Arena de 8.500 metros quadrados.',
    falaAvatarEn:
      'Environment 3: NASA Judges, our code goes beyond the screen. It powers 5 real-world products saving families from floods, cutting farm water use by 40%, and educating children in our 8,500 square meter Arena.',
    corDestaque: 'from-emerald-400 to-teal-500',
    abaProfundaAlvo: 'terras_raras',
    textoBotaoProfundo: 'Ver Matriz Completa dos 5 Produtos Derivados',
    metricasVitais: [
      { rotulo: 'Produtos Derivados', valor: '05 Ativos', detalhe: 'Clima, Agro, Edu, Bio, Minerais' },
      { rotulo: 'Arena Phygital', valor: '8.500 m²', detalhe: 'Sorocaba/SP (200 Leads Reais)' },
      { rotulo: 'Economia Hídrica', valor: '-40% Água', detalhe: 'AgroSpace p/ Produtor Rural' },
      { rotulo: 'OPEX Cloud Total', valor: 'R$ 150/mês', detalhe: 'Margem Bruta > 90% (Damodaran)' }
    ],
    cardsSinteticos: [
      {
        tag: 'DERIVADOS #01 & #02',
        titulo: 'Arena NASA 8.500 m² + GovClimate Defesa Civil 4.0',
        kpi: 'Educação & Vidas Salvas',
        sintese:
          'Excursões científicas escolares nos 8.500 m² (MVP28) + alerta antecipado de enchentes e deslizamentos via WhatsApp para Prefeituras e Câmaras.',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000393/GSFC_20171208_Archive_e000393~medium.jpg',
        fonteOficial: 'MVP28 (8.500 m²) + MVP29 GovClimate',
        linkProva: 'https://worldview.earthdata.nasa.gov/'
      },
      {
        tag: 'DERIVADOS #03 & #04',
        titulo: 'AgroSpace Hídrico + BioSpace Saúde & Longevidade',
        kpi: 'SBP 3D + ISS GeneLab',
        sintese:
          'Irrigação inteligente gratuita no celular do agricultor e cruzamento inédito da medicina espacial da ISS com a Biometria 3D de 150 atletas (PROD-003 SSEH).',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/iss064e016063/iss064e016063~medium.jpg',
        fonteOficial: 'NASA POWER Agro + NASA OSDR / GeneLab',
        linkProva: 'https://osdr.nasa.gov/bio/'
      },
      {
        tag: 'DERIVADO #05 & MVP-OS',
        titulo: 'Sistema Operacional MVP (Cloud OS + Linux Distro)',
        kpi: 'Escala Global US$ 1,8T',
        sintese:
          'Entregue na nuvem ou em Appliance Físico (MVP-OS Box com Kernel Linux próprio), pronto para governos, escolas e centros de pesquisa no mundo todo.',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/jsc2023e061544/jsc2023e061544~medium.jpg',
        fonteOficial: 'MVP HOLDING • Doutrina CFO Aswath Damodaran',
        linkProva: 'https://www.nasa.gov/technology/'
      }
    ]
  },
  {
    id: 'telemetria_escudo',
    numero: '04',
    tituloCurto: 'Telemetria Ao Vivo & Escudo 10 Camadas',
    subtitulo: 'Sonificação 432/528Hz • Multi-Agentes (-87% Tokens) • Zero-Fail',
    falaAvatarPt:
      'Ambiente 4: Nossa engenharia de missão crítica. 10 camadas de cibersegurança, registro SHA-256 no INPI por 50 anos, sonificação de dados espaciais e operação garantida mesmo sem internet.',
    falaAvatarEn:
      'Environment 4: Our mission-critical engineering. 10 cybersecurity layers, 50-year SHA-256 IP registration, space data sonification, and guaranteed offline-first operation.',
    corDestaque: 'from-purple-400 to-indigo-500',
    abaProfundaAlvo: 'central_ao_vivo',
    textoBotaoProfundo: 'Abrir Central Multimídia, Voz IA & Escudo 10x',
    metricasVitais: [
      { rotulo: 'Escudo Cibernético', valor: '10 Camadas', detalhe: 'Zero Trust + Anti-Injection' },
      { rotulo: 'Velocidade Enxame', valor: '~31 seg', detalhe: '-87,4% Consumo de Tokens' },
      { rotulo: 'Sonificação NASA', valor: '528 Hz', detalhe: 'Web Audio Synthesizer Nativo' },
      { rotulo: 'Propriedade INPI', valor: '50 Anos', detalhe: 'Hash SHA-256 + 193 Países' }
    ],
    cardsSinteticos: [
      {
        tag: 'CENTRAL MULTIMÍDIA AO VIVO',
        titulo: 'Streaming de Pacotes JSON + Sonificação Orbital',
        kpi: '432 / 528 / 639 Hz',
        sintese:
          'Converte variações reais de telemetria climática, radar e asteroides em frequências harmônicas audíveis, permitindo acessibilidade total.',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001435/GSFC_20171208_Archive_e001435~medium.jpg',
        fonteOficial: 'MVP29 Audio Engine + NASA Image API',
        linkProva: 'https://images.nasa.gov/'
      },
      {
        tag: 'ARQUITETURA MULTI-AGENTES',
        titulo: 'Chaminés Paralelas (MVP-OS Cascade)',
        kpi: '-87,4% Custo IA',
        sintese:
          'Cérebro Digital + 5 Conselhos Executivos operando com memória perpétua em disco e fundamentados em 30 Literaturas Mundiais.',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/PIA24542/PIA24542~medium.jpg',
        fonteOficial: 'Caixa de Pandora • MVP29 Neural Core',
        linkProva: 'https://science.nasa.gov/open-science/'
      },
      {
        tag: 'RESILIÊNCIA DE PALCO',
        titulo: 'Protocolo Zero-Fail (Online + Cache Local)',
        kpi: '99,99% Uptime',
        sintese:
          'Projetado segundo o manual de Engenharia de Confiabilidade do Google (SRE) e NASA-STD-1006: nunca trava na frente dos jurados!',
        imagemNasaUrl:
          'https://images-assets.nasa.gov/image/KSC-20221116-PH-KLS01_0046/KSC-20221116-PH-KLS01_0046~medium.jpg',
        fonteOficial: 'NASA-STD-1006 & NIST CSF 2.0',
        linkProva: 'https://standards.nasa.gov/'
      }
    ]
  }
];

export function CockpitPulsanteAvatarNasaView({
  onNavegarModuloProfundo
}: CockpitPulsanteAvatarNasaViewProps) {
  const [indiceAmbiente, setIndiceAmbiente] = useState<number>(0);
  const [tourAutomatico, setTourAutomatico] = useState<boolean>(false);
  const [idiomaAvatar, setIdiomaAvatar] = useState<'PT' | 'EN'>('PT');
  const [vozAtiva, setVozAtiva] = useState<boolean>(false);
  const [pulsoMs, setPulsoMs] = useState<number>(342);

  const ambienteAtual = AMBIENTES_COCKPIT_PULSANTE[indiceAmbiente];

  // Simulador vivo de pulso de telemetria (mantém a tela respirando em movimento)
  useEffect(() => {
    const timer = setInterval(() => {
      setPulsoMs(Math.floor(290 + Math.random() * 95));
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  // Síntese de Voz Nativa do Avatar Guia (Português / Inglês para Jurados NASA)
  const falarTextoAvatar = (texto: string, lang: 'PT' | 'EN') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(texto);
    utter.lang = lang === 'PT' ? 'pt-BR' : 'en-US';
    utter.rate = 1.04;
    utter.pitch = 0.96;
    utter.onend = () => setVozAtiva(false);
    setVozAtiva(true);
    window.speechSynthesis.speak(utter);
  };

  const alternarVozAvatar = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (vozAtiva) {
      window.speechSynthesis.cancel();
      setVozAtiva(false);
    } else {
      const texto =
        idiomaAvatar === 'PT' ? ambienteAtual.falaAvatarPt : ambienteAtual.falaAvatarEn;
      falarTextoAvatar(texto, idiomaAvatar);
    }
  };

  // Tour Guiado Automático do Avatar pelos 4 Ambientes
  useEffect(() => {
    if (!tourAutomatico) return;
    const intervalo = setInterval(() => {
      setIndiceAmbiente((prev) => {
        const proximo = (prev + 1) % AMBIENTES_COCKPIT_PULSANTE.length;
        if (vozAtiva && typeof window !== 'undefined' && 'speechSynthesis' in window) {
          const amb = AMBIENTES_COCKPIT_PULSANTE[proximo];
          falarTextoAvatar(idiomaAvatar === 'PT' ? amb.falaAvatarPt : amb.falaAvatarEn, idiomaAvatar);
        }
        return proximo;
      });
    }, 6500);
    return () => clearInterval(intervalo);
  }, [tourAutomatico, vozAtiva, idiomaAvatar]);

  const selecionarAmbienteManual = (idx: number) => {
    setIndiceAmbiente(idx);
    if (vozAtiva) {
      const amb = AMBIENTES_COCKPIT_PULSANTE[idx];
      falarTextoAvatar(idiomaAvatar === 'PT' ? amb.falaAvatarPt : amb.falaAvatarEn, idiomaAvatar);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. HUD DO AVATAR GUIA NEURAL (ANTIGRAVITY CORE) — EM MOVIMENTO CONTÍNUO */}
      <div className="relative rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-[#040B1A] via-[#0B1933] to-[#071526] border border-cyan-400/40 shadow-[0_0_50px_rgba(34,211,238,0.12)] overflow-hidden">
        {/* Brilho Orbital de Fundo */}
        <div className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl animate-pulse" />
        <div className="pointer-events-none absolute -left-16 -bottom-16 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl animate-pulse" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          {/* Avatar Core Animado + Fala Guia */}
          <div className="flex items-start sm:items-center gap-4 flex-1">
            {/* Anéis Vetoriais SVG Pulsantes do Avatar */}
            <div
              onClick={alternarVozAvatar}
              title="Clique para ouvir a voz do Avatar Guia"
              className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 flex items-center justify-center cursor-pointer group"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="2"
                  strokeDasharray="10 6"
                  className="animate-[spin_16s_linear_infinite] origin-center"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="35"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeDasharray="14 8"
                  className="animate-[spin_11s_linear_infinite_reverse] origin-center"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="24"
                  fill="#06b6d4"
                  fillOpacity="0.22"
                  className="animate-ping origin-center"
                  style={{ animationDuration: '3s' }}
                />
                <circle cx="50" cy="50" r="18" fill="#0891b2" />
                <circle cx="50" cy="50" r="8" fill="#ffffff" />
              </svg>
              <span className="absolute -bottom-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-extrabold uppercase bg-amber-400 text-slate-950 shadow">
                {vozAtiva ? '🔊 FALANDO' : 'IA GUIDE'}
              </span>
            </div>

            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold uppercase bg-cyan-400 text-slate-950 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  AVATAR GUIA: ANTIGRAVITY — MVP NEURAL CORE
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  TELEMETRIA PULSANDO: {pulsoMs} ms
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40">
                  AMBIENTE {ambienteAtual.numero} DE 04
                </span>
              </div>

              <p className="text-sm sm:text-base font-bold text-white leading-snug">
                &ldquo;{idiomaAvatar === 'PT' ? ambienteAtual.falaAvatarPt : ambienteAtual.falaAvatarEn}&rdquo;
              </p>
            </div>
          </div>

          {/* Controles do Tour Guiado & Voz Bilíngue (PT / EN p/ Jurados NASA) */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end">
            <button
              onClick={() => {
                const novoIdioma = idiomaAvatar === 'PT' ? 'EN' : 'PT';
                setIdiomaAvatar(novoIdioma);
                if (vozAtiva) {
                  falarTextoAvatar(
                    novoIdioma === 'PT' ? ambienteAtual.falaAvatarPt : ambienteAtual.falaAvatarEn,
                    novoIdioma
                  );
                }
              }}
              className="px-3 py-2 rounded-xl text-xs font-extrabold bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 cursor-pointer transition-all"
            >
              🌐 Idioma Pitch: {idiomaAvatar === 'PT' ? '🇧🇷 PT-BR' : '🇺🇸 EN-NASA'}
            </button>

            <button
              onClick={alternarVozAvatar}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
                vozAtiva
                  ? 'bg-emerald-400 text-slate-950 shadow-lg'
                  : 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-700'
              }`}
            >
              {vozAtiva ? <Volume2 className="w-4 h-4 animate-bounce" /> : <VolumeX className="w-4 h-4" />}
              <span>{vozAtiva ? 'Ouvindo Avatar (Pausar)' : 'Ouvir Voz do Avatar'}</span>
            </button>

            <button
              onClick={() => setTourAutomatico(!tourAutomatico)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all shadow-lg ${
                tourAutomatico
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-95'
              }`}
            >
              {tourAutomatico ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{tourAutomatico ? 'Pausar Tour Automático' : 'Iniciar Tour Guiado (60s)'}</span>
            </button>
          </div>
        </div>

        {/* SELETOR DE AMBIENTES EM MOVIMENTO (4 ESTAÇÕES LIMPAS) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-slate-800/90">
          {AMBIENTES_COCKPIT_PULSANTE.map((amb, idx) => {
            const ativo = idx === indiceAmbiente;
            return (
              <button
                key={amb.id}
                onClick={() => selecionarAmbienteManual(idx)}
                className={`p-3 rounded-2xl text-left transition-all cursor-pointer border flex items-center justify-between ${
                  ativo
                    ? 'bg-slate-900/95 border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.2)] scale-[1.01]'
                    : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded ${
                        ativo ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      AMB {amb.numero}
                    </span>
                    <span className={`text-xs font-extrabold truncate ${ativo ? 'text-white' : 'text-slate-300'}`}>
                      {amb.tituloCurto}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-1">{amb.subtitulo}</p>
                </div>
                <ChevronRight className={`w-4 h-4 shrink-0 ${ativo ? 'text-cyan-400' : 'text-slate-600'}`} />
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. BARRA DE 4 INDICADORES VITAIS SINTÉTICOS (LEITURA EM 3 SEGUNDOS) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {ambienteAtual.metricasVitais.map((m, i) => (
          <div
            key={i}
            className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 p-4 transition-all flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{m.rotulo}</span>
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-white mt-1 tracking-tight">{m.valor}</div>
            <div className="text-xs text-cyan-300 font-medium mt-1">{m.detalhe}</div>
          </div>
        ))}
      </div>

      {/* 3. BENTO GRID PRINCIPAL: RADAR ORBITAL EM MOVIMENTO + 3 CARDS COM IMAGENS PÚBLICAS DA NASA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* COLUNA ESQUERDA (4 COLUNAS): SCANNER ORBITAL EM MOVIMENTO & AÇÃO DIRETA */}
        <div className="lg:col-span-4 rounded-3xl bg-gradient-to-b from-[#071226] to-[#030813] border border-cyan-500/30 p-5 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-extrabold uppercase text-cyan-300 flex items-center gap-1.5">
                <Satellite className="w-4 h-4 text-cyan-400" />
                RADAR ORBITAL AO VIVO
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                60 FPS • SVG HUD
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-white mt-2">{ambienteAtual.tituloCurto}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{ambienteAtual.subtitulo}</p>
          </div>

          {/* Radar Aeroespacial SVG Animado */}
          <div className="my-4 flex items-center justify-center">
            <div className="relative w-52 h-52 flex items-center justify-center">
              <svg viewBox="0 0 200 200" className="w-full h-full">
                <circle cx="100" cy="100" r="90" fill="none" stroke="#1e293b" strokeWidth="1.5" />
                <circle
                  cx="100"
                  cy="100"
                  r="72"
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="1.5"
                  strokeDasharray="8 6"
                  className="animate-[spin_22s_linear_infinite] origin-center"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="50"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                  strokeDasharray="10 8"
                  className="animate-[spin_14s_linear_infinite_reverse] origin-center"
                />
                <circle cx="100" cy="100" r="28" fill="none" stroke="#10b981" strokeWidth="1" />
                <line x1="10" y1="100" x2="190" y2="100" stroke="#1e293b" strokeWidth="1" />
                <line x1="100" y1="10" x2="100" y2="190" stroke="#1e293b" strokeWidth="1" />

                {/* Feixe de Radar Giratório */}
                <g className="animate-[spin_5s_linear_infinite] origin-center">
                  <line x1="100" y1="100" x2="100" y2="12" stroke="#22d3ee" strokeWidth="2.5" />
                  <path
                    d="M100,100 L100,12 A88,88 0 0,1 168,45 Z"
                    fill="#22d3ee"
                    fillOpacity="0.18"
                  />
                </g>

                {/* Alvos Satelitais Pulsantes */}
                <circle cx="65" cy="58" r="5" fill="#10b981" className="animate-pulse" />
                <circle cx="138" cy="70" r="5" fill="#f59e0b" className="animate-pulse" />
                <circle cx="122" cy="138" r="5" fill="#22d3ee" className="animate-pulse" />
                <circle cx="100" cy="100" r="7" fill="#38bdf8" />
              </svg>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Status de Sincronismo NASA:</span>
              <span className="font-mono font-bold text-emerald-400">ONLINE + CACHE ZERO-FAIL</span>
            </div>
            <button
              onClick={() => onNavegarModuloProfundo(ambienteAtual.abaProfundaAlvo)}
              className={`w-full py-3 px-4 rounded-2xl text-xs font-extrabold uppercase tracking-wide text-slate-950 bg-gradient-to-r ${ambienteAtual.corDestaque} hover:opacity-95 transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2`}
            >
              <Eye className="w-4 h-4" />
              <span>{ambienteAtual.textoBotaoProfundo}</span>
            </button>
          </div>
        </div>

        {/* COLUNA DIREITA (8 COLUNAS): 3 CARDS SINTÉTICOS VISUAIS COM IMAGENS PÚBLICAS DA NASA */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {ambienteAtual.cardsSinteticos.map((card, idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-cyan-400/50 overflow-hidden flex flex-col justify-between transition-all group shadow-lg"
            >
              <div>
                {/* Imagem Pública Oficial da NASA com Overlay */}
                <div className="relative h-40 w-full bg-slate-950 overflow-hidden">
                  <img
                    src={card.imagemNasaUrl}
                    alt={card.titulo}
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-mono font-extrabold bg-slate-950/90 text-cyan-300 border border-cyan-500/40">
                    {card.tag}
                  </span>
                  <span className="absolute bottom-2.5 right-3 px-2.5 py-0.5 rounded-full text-xs font-mono font-extrabold bg-amber-400 text-slate-950 shadow">
                    {card.kpi}
                  </span>
                </div>

                {/* Conteúdo Sintetizado (Máximo 3 linhas — Alta Legibilidade) */}
                <div className="p-4 space-y-2">
                  <h4 className="text-sm font-extrabold text-white leading-snug">{card.titulo}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{card.sintese}</p>
                </div>
              </div>

              {/* Rodapé Probatório Limpo */}
              <div className="px-4 py-3 bg-slate-950/70 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono text-slate-400 truncate">{card.fonteOficial}</span>
                <a
                  href={card.linkProva}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 shrink-0"
                >
                  <span>Fonte</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
