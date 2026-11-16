'use client';

import React, { useState, useEffect } from 'react';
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
  Mic,
  FileVideo,
  X,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Download,
  ExternalLink
} from 'lucide-react';

interface BlocoPitch3Min {
  tempo: string;
  tituloPt: string;
  tituloEn: string;
  falaPt: string;
  falaEn: string;
  kpiDestaque: string;
}

const BLOCOS_PITCH_3_MIN: BlocoPitch3Min[] = [
  {
    tempo: '00:00 – 00:30 (30s)',
    tituloPt: '1. Gancho Oficial & O Mantra do Desafio NASA 2026',
    tituloEn: '1. Official Hook & The NASA 2026 Challenge Mantra',
    falaPt:
      'Olá Jurados da NASA Space Apps Challenge 2026! Eu sou Marcus Vinicius Mattos de Pinho, Founder da MVP Holding e Comandante da Aeronave Autônoma PROD-002-01, operando na Rota #1: "Be An Earth System Trend Detective!". A mudança é constante na Terra, mas como separar ruído climático de uma tendência estatisticamente significativa? Criamos o Grande Canal Mundial da Terra que transforma dados brutos da NASA em decisão instantânea a custo R$ 0,00 de API!',
    falaEn:
      'Hello NASA Space Apps Challenge 2026 Judges! I am Marcus Vinicius Mattos de Pinho, Founder of MVP Holding and Commander of Autonomous Spacecraft PROD-002-01, flying Route #1: "Be An Earth System Trend Detective!". Change is constant on Earth, but how do we separate weather noise from a statistically significant trend? We built the Global Earth Channel that turns raw NASA data into instant action at $0.00 API cost!',
    kpiDestaque: 'Rota #1 • Mantra Oficial NASA • Custo API: US$ 0.00'
  },
  {
    tempo: '00:30 – 01:15 (45s)',
    tituloPt: '2. As 06 Telas Vivas (50% Vídeo do Satélite Referência + 50% p-value < 0.05)',
    tituloEn: '2. The 06 Live Screens (50% Reference Satellite Video + 50% p-value < 0.05)',
    falaPt:
      'Logo abaixo do nosso topo, transformamos a capa em 06 Telas Orbitais operando a 60 FPS com arquitetura MSN Looping, Virtualização DOM e Cache L1/L2. Cada Tela reserva 50% superior ao vídeo em domínio público do satélite referência validado pelo nosso Engenheiro-Chefe e pelo Dr. James Acker (MODIS AOD sobre Wisconsin e Amazônia, NASA POWER Agro, EMIT 285 bandas, NISAR Radar, GRACE-FO/SWOT e PACE), e 50% inferior à série temporal com cálculo automático de Mann-Kendall e p-value menor que 0,05!',
    falaEn:
      'Right below our header, we transformed our cover into 06 Orbital Screens running at 60 FPS with MSN Looping architecture, DOM virtualization, and L1/L2 caching. Each Screen dedicates its upper 50% to the NASA Public Domain reference satellite video validated by our Chief Engineer and Dr. James Acker (MODIS AOD over Wisconsin & Amazon, NASA POWER Agro, EMIT 285-band, NISAR SAR, GRACE-FO/SWOT, and PACE), and its lower 50% to real-time series with Mann-Kendall and p-value < 0.05 significance testing!',
    kpiDestaque: '06 Telas 50%/50% • p < 0.05 Auditado • 60 FPS MSN Looping'
  },
  {
    tempo: '01:15 – 02:00 (45s)',
    tituloPt: '3. Gestão Centralizada no COCK-PIT & Frota de 5 Aeronaves Autônomas',
    tituloEn: '3. Centralized Management in COCK-PIT & 5 Autonomous Spacecraft Fleet',
    falaPt:
      'Toda a governança da aeronave foi unificada na sessão COCK-PIT. Lá estão cravadas as DogTags físicas em titânio do Comandante e do Dr. James Acker, o Cristal de Oxigênio a 100% PSI e nossa frota desacoplada de 5 Aeronaves Autônomas (PROD-002-01 a PROD-002-05). Enquanto a TELA 03 usa o espectrômetro EMIT na ISS para mapear Terras Raras sem perfuração (+485% com p = 0.0001), a TELA 06 prova rigor científico ao identificar p = 0.1420 (> 0.05) como variação cíclica natural!',
    falaEn:
      'All spacecraft governance is unified inside our COCK-PIT session. It houses the Titanium DogTags of the Commander and Dr. James Acker, the 100% PSI Oxygen Crystal, and our decoupled fleet of 5 Autonomous Spacecraft (PROD-002-01 to PROD-002-05). While SCREEN 03 uses the ISS EMIT spectrometer to map Rare Earths non-invasively (+485% at p = 0.0001), SCREEN 06 proves scientific rigor by flagging p = 0.1420 (> 0.05) as natural cyclical variation!',
    kpiDestaque: 'COCK-PIT Unificado • 5 Aeronaves • EMIT p=0.0001 vs PACE p=0.1420'
  },
  {
    tempo: '02:00 – 02:35 (35s)',
    tituloPt: '4. Viabilidade Econômica (Damodaran) & Tração Real (ALESP e Arena 8.500 m²)',
    tituloEn: '4. Economic Viability (Damodaran) & Real Traction (ALESP & 8,500 m² Arena)',
    falaPt:
      'Auditado pela metodologia de Aswath Damodaran (NYU Stern), nosso motor consome APIs abertas sob a diretriz NASA SPD-41a e 17 U.S.C. § 105: custo marginal de API de R$ 0,00 para escalar para 5.570 municípios brasileiros e 195 países! Isso não é apenas teoria: já temos tração institucional na ALESP (18/05/2026) e implantação física na Arena Parque Tecnológico de 8.500 metros quadrados em Araçoiaba da Serra e Sorocaba!',
    falaEn:
      'Audited under Aswath Damodaran’s valuation framework, our engine consumes open APIs under NASA SPD-41a and 17 U.S.C. § 105: $0.00 marginal API cost to scale across 5,570 Brazilian municipalities and 195 countries! This is real-world traction: institutional summit at ALESP State Parliament (May 18, 2026) and physical deployment at our 8,500 m² Tech Park Arena in Sorocaba / Araçoiaba da Serra!',
    kpiDestaque: 'Damodaran Valuation • ALESP 18/05/2026 • Arena 8.500 m²'
  },
  {
    tempo: '02:35 – 03:00 (25s)',
    tituloPt: '5. Legado Educacional (Livros KIDS & TEENS) e Convocação Final à Banca',
    tituloEn: '5. Educational Legacy (KIDS & TEENS Books) & Final Call to the Jury',
    falaPt:
      'E para eternizar essa ciência, entregamos 2 livros físicos prontos para impressão gráfica: o Livro Infantil KIDS-01 e o Manual Técnico TEENS-01. Com um clique na nossa chave Liga/Desliga, nossa aplicação opera em Português Brasil ou Inglês Norte-Americano. Jurados da NASA: embarquem agora no nosso COCK-PIT. O planeta Terra ganhou o seu Detetive de Tendências em Tempo Real!',
    falaEn:
      'To make this science timeless, we deliver 2 print-ready physical books: the KIDS-01 Illustrated Book and the TEENS-01 Technical Manual. With one click on our ON/OFF switch, our platform runs in Brazilian Portuguese or North American English. NASA Judges: step into our COCK-PIT. Planet Earth now has its Real-Time Trend Detective!',
    kpiDestaque: '2 Livros Físicos (KIDS & TEENS) • Chave PT-BR ⇄ EN-US • Campeão Mundial'
  }
];

interface CenaRoteiroVideoNasa {
  cena: string;
  janelaTempo: string;
  enquadramentoTela: string;
  acaoVisualCamera: string;
  locucaoPtBr: string;
  locucaoEnUs: string;
}

const ROTEIRO_CENAS_VIDEO_NASA: CenaRoteiroVideoNasa[] = [
  {
    cena: 'CENA 01',
    janelaTempo: '00:00 – 00:25',
    enquadramentoTela: 'Topo da Aplicação + Chave Liga/Desliga PT-BR ⇄ EN-US + Banner Onde Queremos Chegar',
    acaoVisualCamera:
      'Gravar a tela em 1080p (60 FPS) mostrando o título PROD-002-01, acionar o botão Liga/Desliga de PT-BR para EN-US e destacar o selo de vídeos validados pelo Engenheiro.',
    locucaoPtBr:
      'Apresentamos o PROD-002-01, nosso Detetive de Tendências do Sistema Terrestre para o NASA Space Apps 2026. Com chave bilíngue instantânea PT-BR e EN-US, respondemos o que muda, onde muda, quanto muda e se p é menor que 0,05.',
    locucaoEnUs:
      'We present PROD-002-01, our Earth System Trend Detective for NASA Space Apps 2026. With an instant PT-BR and EN-US toggle switch, we answer what is changing, where, how much, and whether p is less than 0.05.'
  },
  {
    cena: 'CENA 02',
    janelaTempo: '00:25 – 01:10',
    enquadramentoTela: 'Grid das 06 Telas Orbitais (50% Vídeo do Satélite Referência + 50% Gráfico e p < 0.05)',
    acaoVisualCamera:
      'Passar o cursor pelas TELAS 01 a 06 mostrando os vídeos MP4 da NASA em Domínio Público rodando nos 50% superiores e os gráficos SVG + p-value nos 50% inferiores. Clicar no filtro de Resolução Semanal (7d) / Mensal (30d).',
    locucaoPtBr:
      'Abaixo do topo, nossas 06 Telas dedicam 50% de cada card ao vídeo oficial do satélite referência da NASA — MODIS AOD em Wisconsin e Amazônia, POWER, EMIT, NISAR, GRACE-FO e PACE — e 50% à série temporal auditada com p < 0,05.',
    locucaoEnUs:
      'Below the header, our 06 Screens dedicate 50% of each card to the official NASA reference satellite video — MODIS AOD over Wisconsin and the Amazon, POWER, EMIT, NISAR, GRACE-FO, and PACE — and 50% to the audited p < 0.05 time series.'
  },
  {
    cena: 'CENA 03',
    janelaTempo: '01:10 – 01:50',
    enquadramentoTela: 'Extração do Vídeo Oficial do Dr. James Acker (Cd9Q48LhNbo) + Checklist 10/10 do Engenheiro',
    acaoVisualCamera:
      'Rolar até o player do vídeo oficial da NASA (Cd9Q48LhNbo), exibir os 5 Passos obrigatórios e ticar ao vivo o Checklist de 10 premissas do Engenheiro-Chefe (100% Cumprido).',
    locucaoPtBr:
      'Nosso enxame multi-agentes decodificou os 5 passos do Dr. James Acker no vídeo oficial da NASA e validou 100% das premissas de engenharia: virtualização a 60 FPS, cache L1/L2, cursores determinísticos e segurança CSP.',
    locucaoEnUs:
      'Our multi-agent swarm decoded Dr. James Acker’s 5 steps from the official NASA video and validated 100% of our engineering premises: 60 FPS virtualization, L1/L2 caching, cursor pagination, and CSP security.'
  },
  {
    cena: 'CENA 04',
    janelaTempo: '01:50 – 02:30',
    enquadramentoTela: 'Clique nos Botões Superiores de Avatar -> Sessão Unificada COCK-PIT',
    acaoVisualCamera:
      'Clicar no botão superior com a foto do Comandante Marcus Vinicius / Dr. James Acker para abrir a sessão COCK-PIT. Mostrar as duas DogTags em titânio, o Cristal de O2 100% PSI e a frota de 5 aeronaves.',
    locucaoPtBr:
      'Toda a gestão e comando da aeronave convergem para a sessão COCK-PIT, com as DogTags do Comandante Marcus Vinicius e do Dr. James Acker, telemetria O2 100% nominal e nossa frota de 5 aeronaves autônomas.',
    locucaoEnUs:
      'All spacecraft command and management converge into the COCK-PIT session, featuring the Titanium DogTags of Commander Marcus Vinicius and Dr. James Acker, 100% nominal O2 telemetry, and our 5 autonomous spacecraft fleet.'
  },
  {
    cena: 'CENA 05',
    janelaTempo: '02:30 – 03:00',
    enquadramentoTela: 'Módulo Terras Raras EMIT + Créditos Finais NASA SPD-41a & Apache 2.0',
    acaoVisualCamera:
      'Mostrar rapidamente a aba Terras Raras & EMIT e encerrar com o card de créditos exibindo as APIs abertas da NASA (17 U.S.C. § 105), custo zero de API e repositório Open Source.',
    locucaoPtBr:
      'Com custo zero de API, tração real na ALESP e Arena de 8.500 m², além dos livros físicos KIDS e TEENS, entregamos à NASA uma solução pronta para a humanidade. Obrigado!',
    locucaoEnUs:
      'With zero API cost, real traction at ALESP Parliament and our 8,500 m² Arena, plus print-ready KIDS and TEENS books, we deliver to NASA a solution ready for humanity. Thank you!'
  }
];

export default function NasaStackProduct002App() {
  const [abaProduto, setAbaProduto] = useState<
    | 'canal_global_capa'
    | 'cockpit_avatar'
    | 'cristal_oxigenio'
    | 'globo_capa'
    | 'terras_raras'
    | 'central_ao_vivo'
    | 'painel_seguranca'
  >('canal_global_capa');

  // Chave Simples Liga/Desliga de Idioma (PT-BR ⇄ EN-US)
  const [idiomaGlobal, setIdiomaGlobal] = useState<'PT-BR' | 'EN-US'>('PT-BR');
  const isEn = idiomaGlobal === 'EN-US';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const params = new URLSearchParams(window.location.search);
        const urlLang = params.get('lang');
        const savedLang = urlLang || localStorage.getItem('nasa_lang');
        if (savedLang === 'en') {
          setIdiomaGlobal('EN-US');
        }
      } catch (e) {}
    }
  }, []);

  const alternarIdiomaGlobal = () => {
    setIdiomaGlobal((prev) => {
      const next = prev === 'PT-BR' ? 'EN-US' : 'PT-BR';
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('nasa_lang', next === 'EN-US' ? 'en' : 'pt');
        } catch (e) {}
      }
      return next;
    });
  };

  // Estados dos Modais do Rodapé (Pitch de 3 Min + Roteiro e Diretriz de Vídeo NASA)
  const [modalPitchAberto, setModalPitchAberto] = useState<boolean>(false);
  const [modalRoteiroVideoAberto, setModalRoteiroVideoAberto] = useState<boolean>(false);

  // Cronômetro de 180s (3 Minutos) do Pitch
  const [segundosRestantesPitch, setSegundosRestantesPitch] = useState<number>(180);
  const [cronometroPitchAtivo, setCronometroPitchAtivo] = useState<boolean>(false);
  const [vozPitchAtiva, setVozPitchAtiva] = useState<boolean>(false);

  useEffect(() => {
    if (!cronometroPitchAtivo) return;
    const t = setInterval(() => {
      setSegundosRestantesPitch((prev) => {
        if (prev <= 1) {
          setCronometroPitchAtivo(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [cronometroPitchAtivo]);

  const formatarTempoPitch = (seg: number) => {
    const m = Math.floor(seg / 60);
    const s = seg % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const narrarPitch3Minutos = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (vozPitchAtiva) {
      setVozPitchAtiva(false);
      return;
    }

    const textoCompleto = BLOCOS_PITCH_3_MIN.map((b) => (isEn ? b.falaEn : b.falaPt)).join(' ');
    const u = new SpeechSynthesisUtterance(textoCompleto);
    u.lang = isEn ? 'en-US' : 'pt-BR';
    u.rate = 1.04;
    u.onend = () => setVozPitchAtiva(false);
    u.onerror = () => setVozPitchAtiva(false);
    setVozPitchAtiva(true);
    setCronometroPitchAtivo(true);
    window.speechSynthesis.speak(u);
  };

  const [gravandoCapCut, setGravandoCapCut] = useState(false);
  const [tempoGravacao, setTempoGravacao] = useState(30);

  const executarGravacaoCapCut = async (segundos: number = 30) => {
    if (typeof window === 'undefined' || !navigator.mediaDevices?.getDisplayMedia) {
      alert('Seu navegador não suporta captura de tela nativa. Utilize o Google Chrome ou Microsoft Edge.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'browser',
          frameRate: { ideal: 60, max: 60 },
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      });

      const chunks: Blob[] = [];
      let mimeType = 'video/webm;codecs=vp9';
      if (MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')) {
        mimeType = 'video/mp4;codecs=avc1';
      } else if (MediaRecorder.isTypeSupported('video/mp4')) {
        mimeType = 'video/mp4';
      } else if (MediaRecorder.isTypeSupported('video/webm;codecs=h264')) {
        mimeType = 'video/webm;codecs=h264';
      }

      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8000000 });
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `DEMO_NASA_SPACE_APPS_2026_${segundos}s_FORMATO_CAPCUT.${ext}`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        }, 150);
        stream.getTracks().forEach((t) => t.stop());
        setGravandoCapCut(false);
        alert(`✅ Gravação de ${segundos}s concluída com sucesso!\nO arquivo "DEMO_NASA_SPACE_APPS_2026_${segundos}s_FORMATO_CAPCUT.${ext}" foi baixado e está 100% pronto para o CapCut!`);
      };

      recorder.start();
      setGravandoCapCut(true);
      setTempoGravacao(segundos);

      const alturaTotal = document.body.scrollHeight;
      const passoScroll = alturaTotal / (segundos * 10);
      let scrollPos = 0;

      const intervalScroll = setInterval(() => {
        scrollPos += passoScroll;
        window.scrollTo({ top: scrollPos, behavior: 'smooth' });
      }, 100);

      let restante = segundos;
      const timer = setInterval(() => {
        restante--;
        setTempoGravacao(restante);
        if (restante <= 0) {
          clearInterval(timer);
          clearInterval(intervalScroll);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          if (recorder.state !== 'inactive') {
            recorder.stop();
          }
        }
      }, 1000);
    } catch (err) {
      console.error(err);
      setGravandoCapCut(false);
    }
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
      {/* Barra Superior Exclusiva e Responsiva da Aeronave Autônoma #01 (PROD-002-01-IN-MVP29 FLIGHT NOMINAL NASA 2026) */}
      <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-cyan-500/30 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-3">
          {/* LINHA 1 DO HEADER: IDENTIDADE DA NAVE + CHAVE LIGA/DESLIGA PT-BR ⇄ EN-US + OS 2 BOTÕES DE AVATAR (COCK-PIT) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              onClick={() => setAbaProduto('canal_global_capa')}
              className="flex items-center gap-3 cursor-pointer"
            >
              {/* LOGOS OFICIAIS NASA SPACE APPS CHALLENGE + GODDARD SPACE FLIGHT CENTER */}
              <div className="flex items-center gap-2.5 bg-slate-900/90 border border-cyan-500/50 px-3 py-1 rounded-2xl shadow-[0_0_20px_rgba(34,211,238,0.25)] shrink-0">
                <img src="/logo-nasa-space-apps.png" alt="NASA Space Apps Challenge 2026" className="h-8 w-auto object-contain drop-shadow" />
                <div className="w-px h-6 bg-cyan-500/40"></div>
                <img src="/logo-nasa-goddard.png" alt="NASA Goddard Space Flight Center" className="h-8 w-auto object-contain drop-shadow" />
              </div>

              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-400 via-sky-500 to-emerald-400 flex items-center justify-center shadow-lg shrink-0">
                <Radio className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded bg-cyan-400 text-slate-950 uppercase">
                    PROD-002-01-IN-MVP29 FLIGHT NOMINAL NASA 2026 • {isEn ? 'ROUTE #1' : 'ROTA #1'}
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    {isEn
                      ? 'O₂ 100% PSI NOMINAL • 06 LIVE SATELLITE SCREENS'
                      : 'O₂ 100% PSI NOMINAL • 06 TELAS DE SATÉLITES AO VIVO'}
                  </span>
                </div>
                <h1 className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                  {isEn
                    ? 'GLOBAL EARTH CHANNEL • "Be An Earth System Trend Detective!"'
                    : 'GRANDE CANAL MUNDIAL • "Be An Earth System Trend Detective!"'}
                </h1>
              </div>
            </div>

            {/* ========================================================================== */}
            {/* CHAVE LIGA/DESLIGA + BOTÕES DE AVATAR -> COCK-PIT                          */}
            {/* ========================================================================== */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* BOTÃO SIMPLES LIGA E DESLIGA: PORTUGUÊS BRASIL ⇄ INGLÊS NORTE-AMERICANO */}
              <button
                onClick={alternarIdiomaGlobal}
                className="px-3 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border-2 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.3)] flex items-center gap-2 cursor-pointer transition-all"
                title="Botão Liga e Desliga: Alternar apresentação entre Português Brasil (PT-BR) e Inglês Norte-Americano (EN-US)"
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

              {/* BOTÃO 1: COMANDANTE & FOUNDER MARCUS VINICIUS -> ABRE COCK-PIT */}
              <button
                onClick={irParaCockPit}
                className="group flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-300 hover:from-amber-300 hover:to-cyan-200 text-slate-950 border-2 border-white shadow-[0_0_25px_rgba(245,158,11,0.45)] transition-all cursor-pointer"
                title="Ir para COCK-PIT (Credencial Física, DogTag & Comandos do Comandante)"
              >
                <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-slate-950 shrink-0 shadow-md bg-slate-900">
                  <img
                    src="/avatar-comandante-marcus.png"
                    alt="Comandante Marcus Vinicius Mattos de Pinho"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="text-left">
                  <span className="block text-[9px] font-mono font-black uppercase text-slate-900 tracking-wider">
                    🪪 {isEn ? 'FOUNDER & COMMANDER (COCK-PIT)' : 'FOUNDER & COMMANDER (IR P/ COCK-PIT)'}
                  </span>
                  <strong className="block text-xs font-black leading-tight text-slate-950">
                    Marcus Vinicius Pinho • DogTag
                  </strong>
                </div>
              </button>

              {/* BOTÃO 2: DR. JAMES ACKER & ENGENHEIRO-CHEFE -> ABRE COCK-PIT */}
              <button
                onClick={irParaCockPit}
                className="group flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 hover:from-emerald-300 hover:to-cyan-200 text-slate-950 border-2 border-white shadow-[0_0_25px_rgba(16,185,129,0.4)] transition-all cursor-pointer"
                title="Ir para COCK-PIT (Credencial Física do Engenheiro & NASA GSFC)"
              >
                <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-slate-950 shrink-0 shadow-md bg-slate-900">
                  <img
                    src="/avatar-engenheiro-acker.jpg"
                    alt="Dr. James Acker — NASA Goddard & Engenheiro-Chefe"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="text-left">
                  <span className="block text-[9px] font-mono font-black uppercase text-slate-900 tracking-wider">
                    🛰️ {isEn ? 'ENGINEER & NASA GSFC (COCK-PIT)' : 'ENGENHEIRO & NASA GSFC (IR P/ COCK-PIT)'}
                  </span>
                  <strong className="block text-xs font-black leading-tight text-slate-950">
                    Dr. James Acker &amp; {isEn ? 'Chief Eng.' : 'Eng. Chefe'}
                  </strong>
                </div>
              </button>
            </div>
          </div>

          {/* LINHA 2 DO HEADER: NAVEGAÇÃO RESPONSIVA (COMANDOS E GESTÃO CENTRALIZADOS EM COCK-PIT) */}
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
                    ? '🌐 COVER: 06 Orbital Screens & Global Channel'
                    : '🌐 CAPA: 06 Telas Orbitais & Grande Canal Mundial'}
                </span>
              </button>

              <button
                onClick={irParaCockPit}
                className={`px-4 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  abaProduto === 'cristal_oxigenio'
                    ? 'bg-gradient-to-r from-amber-300 via-emerald-300 to-cyan-400 text-slate-950 shadow-lg ring-2 ring-amber-300'
                    : 'bg-slate-900 text-emerald-300 hover:bg-slate-800 border border-emerald-500/40'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>🎛️ COCK-PIT</span>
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
                <span>{isEn ? '⚡ COCK-PIT: Voice & AI Avatar' : '⚡ COCK-PIT: Voz & Avatar IA'}</span>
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
                onClick={() => setAbaProduto('painel_seguranca')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  abaProduto === 'painel_seguranca'
                    ? 'bg-emerald-400 text-slate-950 shadow-md'
                    : 'bg-slate-900 text-emerald-300 hover:bg-slate-800 border border-emerald-500/30'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isEn ? '4. COCK-PIT: Shield & Gov' : '4. COCK-PIT: Escudo & Gov'}</span>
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
            onAbrirModalPitch3Min={() => setModalPitchAberto(true)}
            onAbrirModalRoteiroVideo={() => setModalRoteiroVideoAberto(true)}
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
              operadorNome="Marcus Vinicius Mattos de Pinho (Founder & Commander MVP29)"
              onAbrirCentralAoVivo={irParaCockPit}
            />
          </div>
        )}
      </main>

      {/* ========================================================================== */}
      {/* RODAPÉ OFICIAL COM OS BOTÕES DE PITCH DE 3 MIN, ROTEIRO DE VÍDEO & PPTX    */}
      {/* ========================================================================== */}
      <footer className="sticky bottom-0 z-30 bg-slate-950/95 backdrop-blur-md border-t-2 border-cyan-500/50 py-3.5 px-4 sm:px-6 shadow-[0_-10px_30px_rgba(0,0,0,0.7)]">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-3">
          {/* Identificação da Aeronave e Comandante */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <Layers className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              <strong>PROD-002-01-IN-MVP29 FLIGHT NOMINAL NASA 2026</strong> —{' '}
              {isEn
                ? 'Route #1 • Unified COCK-PIT • Commander Marcus Vinicius Pinho & Dr. James Acker'
                : 'Rota #1 • COCK-PIT Unificado • Comandante Marcus Vinicius Pinho & Dr. James Acker'}
            </span>
          </div>

          {/* BOTÕES OBRIGATÓRIOS DO RODAPÉ: PITCH DE 3 MIN + ROTEIRO & DIRETRIZ DE VÍDEO + CHAVE PT/EN */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {/* BOTÃO RODAPÉ 1: PITCH DE 3 MINUTOS (180s) */}
            <button
              onClick={() => setModalPitchAberto(true)}
              className="px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-black text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.4)] border border-white cursor-pointer transition-all"
            >
              <Mic className="w-4 h-4" />
              <span>
                {isEn
                  ? '🎤 3-MIN PITCH (180s — EN-US / PT-BR)'
                  : '🎤 PITCH DE 3 MIN (180s — PT-BR / EN-US)'}
              </span>
            </button>

            {/* BOTÃO RODAPÉ 2: ROTEIRO DE VÍDEO & DIRETRIZ DE SUBMISSÃO NASA 2026 */}
            <button
              onClick={() => setModalRoteiroVideoAberto(true)}
              className="px-4 py-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950 font-black text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.4)] border border-white cursor-pointer transition-all"
            >
              <FileVideo className="w-4 h-4" />
              <span>
                {isEn
                  ? '🎬 VIDEO SCRIPT & NASA SUBMISSION GUIDELINES'
                  : '🎬 ROTEIRO DE VÍDEO & DIRETRIZ DE SUBMISSÃO NASA'}
              </span>
            </button>
          </div>
        </div>
      </footer>

      {/* ========================================================================== */}
      {/* MODAL 1 DO RODAPÉ: PITCH DE 3 MINUTOS (180s) BILÍNGUE PT-BR / EN-US        */}
      {/* ========================================================================== */}
      {modalPitchAberto && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#071326] border-2 border-amber-400 rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 space-y-5 shadow-[0_0_60px_rgba(245,158,11,0.3)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-mono text-[10px] font-black uppercase">
                  🎤 {isEn ? 'OFFICIAL 3-MINUTE PITCH (180 SECONDS) • NASA SPACE APPS JURY DEFENSE' : 'PITCH OFICIAL DE 3 MINUTOS (180 SEGUNDOS) • DEFESA BANCA NASA SPACE APPS 2026'}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                  {isEn
                    ? 'PROD-002-01 • 3-Minute Championship Pitch (North American English & Brazilian Portuguese)'
                    : 'PROD-002-01 • Pitch Campeão de 3 Minutos (Português Brasil & Inglês Norte-Americano)'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={alternarIdiomaGlobal}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-amber-400 text-amber-300 font-mono text-xs font-black cursor-pointer"
                >
                  {isEn ? '🇺🇸 EN-US ⇄ 🇧🇷 PT-BR' : '🇧🇷 PT-BR ⇄ 🇺🇸 EN-US'}
                </button>
                <button
                  onClick={() => {
                    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                    }
                    setVozPitchAtiva(false);
                    setModalPitchAberto(false);
                  }}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-red-600/30 border border-slate-700 text-slate-300 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Barra de Controle do Cronômetro de 180s e Sintetizador de Voz */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-amber-400/40 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="px-4 py-2 rounded-2xl bg-amber-400/15 border border-amber-400 text-amber-300 font-mono text-2xl font-black">
                  ⏱️ {formatarTempoPitch(segundosRestantesPitch)}
                </div>
                <div className="text-xs text-slate-300">
                  <strong className="text-white block">
                    {isEn ? 'Official 180-Second Jury Timer' : 'Cronômetro Oficial de 180 Segundos da Banca'}
                  </strong>
                  <span>
                    {isEn
                      ? 'Structured into 5 precision blocks covering Science (p < 0.05), 06 Screens, COCK-PIT, Damodaran Economics, and Social Impact.'
                      : 'Dividido em 5 blocos de precisão cobrindo Ciência (p < 0.05), 06 Telas, COCK-PIT, Economia Damodaran e Impacto Social.'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setCronometroPitchAtivo(!cronometroPitchAtivo)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  {cronometroPitchAtivo ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>
                    {cronometroPitchAtivo
                      ? isEn
                        ? 'Pause Timer'
                        : 'Pausar Cronômetro'
                      : isEn
                      ? 'Start 3-Min Timer'
                      : 'Iniciar 3 Minutos'}
                  </span>
                </button>
                <button
                  onClick={() => {
                    setCronometroPitchAtivo(false);
                    setSegundosRestantesPitch(180);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset 03:00</span>
                </button>
                <button
                  onClick={narrarPitch3Minutos}
                  className={`px-4 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 cursor-pointer ${
                    vozPitchAtiva ? 'bg-red-500 text-white' : 'bg-cyan-400 text-slate-950'
                  }`}
                >
                  {vozPitchAtiva ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>
                    {vozPitchAtiva
                      ? isEn
                        ? 'Stop AI Voice'
                        : 'Parar Locução IA'
                      : isEn
                      ? '🔊 Narrate Full Pitch in EN-US'
                      : '🔊 Narrar Pitch em PT-BR'}
                  </span>
                </button>
              </div>
            </div>

            {/* Os 5 Blocos do Pitch de 3 Minutos */}
            <div className="space-y-3">
              {BLOCOS_PITCH_3_MIN.map((bloco, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-xs font-black">
                        {bloco.tempo}
                      </span>
                      <h3 className="text-sm sm:text-base font-black text-white">
                        {isEn ? bloco.tituloEn : bloco.tituloPt}
                      </h3>
                    </div>
                    <span className="text-[11px] font-mono text-emerald-300 font-bold">
                      ★ {bloco.kpiDestaque}
                    </span>
                  </div>

                  {/* Texto Principal no Idioma Selecionado + Tradução Espelhada */}
                  <p className="text-xs sm:text-sm text-cyan-100 leading-relaxed font-medium">
                    {isEn ? bloco.falaEn : bloco.falaPt}
                  </p>
                  <p className="text-[11px] text-slate-400 italic border-t border-slate-800/80 pt-1.5">
                    <strong>{isEn ? '🇧🇷 Versão PT-BR:' : '🇺🇸 North American English Version:'}</strong>{' '}
                    {isEn ? bloco.falaPt : bloco.falaEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================== */}
      {/* MODAL 2 DO RODAPÉ: ROTEIRO DE VÍDEO & DIRETRIZ DE SUBMISSÃO NASA 2026      */}
      {/* ========================================================================== */}
      {modalRoteiroVideoAberto && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#061325] border-2 border-cyan-400 rounded-3xl max-w-6xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 space-y-5 shadow-[0_0_60px_rgba(34,211,238,0.3)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="px-2.5 py-1 rounded-lg bg-cyan-400 text-slate-950 font-mono text-[10px] font-black uppercase">
                  🎬 {isEn ? 'OFFICIAL NASA VIDEO SUBMISSION GUIDELINES & STORYBOARD (VALIDATED BY CHIEF ENGINEER)' : 'DIRETRIZ OFICIAL DE VÍDEO NECESSÁRIA PARA VALIDAR E SUBMETER O PROJETO + ROTEIRO CENA A CENA'}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                  {isEn
                    ? 'NASA Space Apps Challenge 2026 • Video Validation Directives & Scene-by-Scene Script'
                    : 'Diretrizes Obrigatórias de Vídeo NASA Space Apps 2026 & Roteiro de Gravação (PT-BR / EN-US)'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={alternarIdiomaGlobal}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-amber-400 text-amber-300 font-mono text-xs font-black cursor-pointer"
                >
                  {isEn ? '🇺🇸 EN-US ⇄ 🇧🇷 PT-BR' : '🇧🇷 PT-BR ⇄ 🇺🇸 EN-US'}
                </button>
                <button
                  onClick={() => setModalRoteiroVideoAberto(false)}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-red-600/30 border border-slate-700 text-slate-300 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* BLOCO 1: AS 06 DIRETRIZES TÉCNICAS OBRIGATÓRIAS DA NASA PARA VALIDAR E SUBMETER O VÍDEO */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-950 border-2 border-emerald-400/50 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-black text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>
                    {isEn
                      ? '1. MANDATORY VIDEO DIRECTIVES REQUIRED TO VALIDATE & SUBMIT TO NASA SPACE APPS 2026 (CHIEF ENGINEER AUDIT)'
                      : '1. DIRETRIZ DE VÍDEO NECESSÁRIA PARA VALIDAR E SUBMETER O PROJETO NA NASA SPACE APPS 2026 (LAUDO DO ENGENHEIRO-CHEFE)'}
                  </span>
                </h3>
                <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[11px] font-bold">
                  100% COMPLIANT • DR. JAMES ACKER &amp; ENG-CHIEF-MVP29-002
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {[
                  {
                    regra: isEn ? 'RULE #1: FORMAT & DURATION' : 'DIRETRIZ #1: DURAÇÃO E FORMATO',
                    detalhe: isEn
                      ? '16:9 Widescreen HD (1080p, 60 FPS). Prepare two cuts from this same script: the 30-Second Quick Demo Reel (for the Space Apps Project Submission form) and the Full 3-Minute (180s) Defense Video for Global Finalist Judging.'
                      : 'Formato 16:9 Horizontal Full HD (1080p, 60 FPS). Exportar 2 cortes deste roteiro: o Corte Oficial de 30 Segundos (Quick Demo exigido no formulário da página Space Apps) e o Vídeo Completo de Defesa de 3 Minutos (180s) para a Banca Global.'
                  },
                  {
                    regra: isEn ? 'RULE #2: MANDATORY ENGLISH (EN-US)' : 'DIRETRIZ #2: IDIOMA INGLÊS (EN-US)',
                    detalhe: isEn
                      ? 'For Global Judging validation, the video must either be narrated in North American English (EN-US) OR narrated in Portuguese with full English subtitles/captions. Activate our ON/OFF EN-US switch while recording the screen!'
                      : 'Para validação no Júri Global da NASA, o vídeo deve ser narrado em Inglês Norte-Americano (EN-US) OU em Português com Legendas (Closed Captions) completas em Inglês. Ative nosso botão Liga/Desliga em EN-US durante a captura da tela!'
                  },
                  {
                    regra: isEn ? 'RULE #3: PUBLIC / UNLISTED LINK (NO PASSWORD)' : 'DIRETRIZ #3: LINK PÚBLICO SEM SENHA',
                    detalhe: isEn
                      ? 'Host on YouTube, Vimeo, or Google Drive set to PUBLIC or UNLISTED. Never set to Private and never require login or password—any blocked link is automatically disqualified by NASA.'
                      : 'Hospedar no YouTube, Vimeo ou Google Drive como PÚBLICO (Public) ou NÃO LISTADO (Unlisted). Jamais usar modo Privado ou exigir senha/login — links bloqueados impedem a homologação pela banca.'
                  },
                  {
                    regra: isEn ? 'RULE #4: LIVE PRODUCT DEMO (> 50% OF VIDEO)' : 'DIRETRIZ #4: DEMONSTRAÇÃO REAL DA APLICAÇÃO',
                    detalhe: isEn
                      ? 'At least 50% of the video must show actual screen capture of the working product: the 06 Screens (50% Satellite Video / 50% p < 0.05 chart), the Weekly/Monthly filter, and the COCK-PIT session.'
                      : 'Mínimo de 50% do vídeo deve mostrar captura real da aplicação operando ao vivo: as 06 Telas (50% Vídeo do Satélite / 50% gráfico p < 0.05), o filtro Semanal/Mensal e a sessão COCK-PIT.'
                  },
                  {
                    regra: isEn ? 'RULE #5: ZERO COPYRIGHTED MUSIC / 17 U.S.C. § 105' : 'DIRETRIZ #5: ZERO COPYRIGHT DE TERCEIROS',
                    detalhe: isEn
                      ? 'Strictly no commercial music or copyrighted third-party clips. Use only original voice narration and our validated NASA Public Domain videos (17 U.S.C. § 105 & SPD-41a: SVS #12555, #5118, #5434, NISAR, #14990, #5690).'
                      : 'Proibido usar músicas comerciais ou vídeos com direitos autorais. Usar apenas a voz da equipe e os vídeos oficiais da NASA em Domínio Público já validados nas 06 Telas (17 U.S.C. § 105 & SPD-41a).'
                  },
                  {
                    regra: isEn ? 'RULE #6: NASA OPEN DATA & OSI LICENSE CITATION' : 'DIRETRIZ #6: CITAÇÃO DE DADOS NASA & OPEN SOURCE',
                    detalhe: isEn
                      ? 'Display in the video credits the explicit citation of the 6 NASA Earthdata APIs (MODIS, POWER, EMIT, NISAR, GRACE-FO/SWOT, PACE), Dr. James Acker’s reference video (Cd9Q48LhNbo), and Apache 2.0 Open Source license.'
                      : 'Exibir nos créditos finais a citação explícita das 6 APIs da NASA (MODIS, POWER, EMIT, NISAR, GRACE-FO/SWOT, PACE), o vídeo referência do Dr. James Acker (Cd9Q48LhNbo) e licença aberta Apache 2.0.'
                  }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 space-y-1.5"
                  >
                    <strong className="text-amber-300 font-mono text-xs block">{item.regra}</strong>
                    <p className="text-slate-200 leading-relaxed">{item.detalhe}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* BLOCO 2: CORTE RÁPIDO DE 30 SEGUNDOS (PARA O CAMPO DE VÍDEO CURTO DA PÁGINA SPACE APPS) */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-slate-950 to-cyan-500/15 border border-amber-400/50 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-black text-amber-300 uppercase">
                  ⚡ {isEn ? '30-SECOND EXPRESS CUT SCRIPT (FOR NASA SPACE APPS QUICK VIDEO FIELD)' : 'ROTEIRO EXPRESSO DE 30 SEGUNDOS (PARA O CAMPO DE VÍDEO CURTO DO PORTAL SPACE APPS)'}
                </span>
                <span className="text-[11px] font-mono text-cyan-300">00:00 – 00:30 (1080p)</span>
              </div>
              <p className="text-xs sm:text-sm text-white leading-relaxed">
                <strong>🇧🇷 PT-BR (0–30s):</strong> &ldquo;Como detectar tendências reais na Terra e separar ruído climático de significância científica <code className="text-emerald-300">p &lt; 0.05</code>? Apresentamos o <strong>PROD-002-01</strong>! Abaixo do título, nossas <strong>06 Telas Orbitais a 60 FPS</strong> unem 50% de vídeo oficial dos satélites da NASA (MODIS, POWER, EMIT, NISAR, GRACE-FO e PACE) e 50% de séries temporais auditadas com Mann-Kendall e p-valor em tempo real, governadas pelo nosso <strong>COCK-PIT</strong> a custo zero de API!&rdquo;
              </p>
              <p className="text-xs sm:text-sm text-amber-200 leading-relaxed">
                <strong>🇺🇸 EN-US (0–30s):</strong> &ldquo;How do we detect real Earth system trends and separate weather noise from <code className="text-emerald-300">p &lt; 0.05</code> scientific significance? Meet <strong>PROD-002-01</strong>! Right below our header, our <strong>06 Orbital Screens at 60 FPS</strong> combine 50% official NASA reference satellite video (MODIS, POWER, EMIT, NISAR, GRACE-FO, and PACE) with 50% real-time Mann-Kendall and p-value telemetry, all governed from our unified <strong>COCK-PIT</strong> at $0.00 API cost!&rdquo;
              </p>
            </div>

            {/* BLOCO 3: TABELA CENA A CENA DO ROTEIRO COMPLETO DE VÍDEO (00:00 A 03:00) */}
            <div className="space-y-2">
              <h3 className="text-sm sm:text-base font-black text-white">
                {isEn
                  ? '2. SCENE-BY-SCENE VIDEO RECORDING STORYBOARD (00:00 TO 03:00 — PT-BR & EN-US)'
                  : '2. ROTEIRO DE GRAVAÇÃO CENA A CENA (STORYBOARD 00:00 A 03:00 — PT-BR & EN-US)'}
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950 text-cyan-300 font-mono uppercase text-[11px]">
                      <th className="py-3 px-3 w-28">{isEn ? 'Scene / Time' : 'Cena / Tempo'}</th>
                      <th className="py-3 px-3 w-64">{isEn ? 'Screen & Camera Action' : 'Tela & Ação de Gravação'}</th>
                      <th className="py-3 px-3">{isEn ? 'Narration Script (PT-BR & EN-US)' : 'Locução / Áudio (PT-BR & EN-US)'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {ROTEIRO_CENAS_VIDEO_NASA.map((c, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/60">
                        <td className="py-3 px-3 align-top font-mono">
                          <span className="px-2 py-0.5 rounded bg-cyan-400 text-slate-950 font-black block w-fit">
                            {c.cena}
                          </span>
                          <span className="text-amber-300 font-bold block mt-1">{c.janelaTempo}</span>
                        </td>
                        <td className="py-3 px-3 align-top space-y-1">
                          <strong className="text-white block">{c.enquadramentoTela}</strong>
                          <p className="text-slate-300 leading-snug">{c.acaoVisualCamera}</p>
                        </td>
                        <td className="py-3 px-3 align-top space-y-1.5">
                          <p className="text-emerald-200 leading-relaxed">
                            <strong>🇧🇷 PT-BR:</strong> &ldquo;{c.locucaoPtBr}&rdquo;
                          </p>
                          <p className="text-amber-200 leading-relaxed">
                            <strong>🇺🇸 EN-US:</strong> &ldquo;{c.locucaoEnUs}&rdquo;
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
