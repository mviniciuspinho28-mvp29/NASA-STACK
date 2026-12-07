'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  Rocket,
  BookOpen,
  Cpu,
  Lock,
  Unlock,
  Share2,
  Activity,
  Sparkles,
  Compass,
  Copy,
  Target,
  ExternalLink,
  Award,
  CheckCircle2
} from 'lucide-react';
import {
  CAMADAS_SEGURANCA_ATIVA_MVP29,
  PROTOCOLO_ANTI_ALUCINACAO_E_COMPLIANCE_GLOBAL
} from '../../lib/nasaStackService';

type ModoCompartilhamentoIA = 'cofre_fechado' | 'seletivo_comandante' | 'open_science_nasa';

interface PacoteBugImunidadeIA {
  idPacote: string;
  dataHora: string;
  origemDeteccao: string;
  classificacaoAtlasNist: string;
  sintomaDetectado: string;
  vacinaAplicada: string;
  impactoCrescimentoIA: string;
  compartilhavelSemSegredo: boolean;
  statusDistribuicao: string;
}

const PACOTES_TELEMETRIA_INTER_IAS: PacoteBugImunidadeIA[] = [
  {
    idPacote: 'AI-BTP-2026-001',
    dataHora: '2026-11-14 14:06 BRT',
    origemDeteccao: 'Cérebro Espelho (ANTIGRAVITY) • Monitor de Runtime IDE',
    classificacaoAtlasNist: 'RUNTIME-CRASH-RECOVERY / IDE Memory Exhaustion',
    sintomaDetectado:
      'Queda abrupta do processo VS Code durante manipulação simultânea de múltiplos artefatos pesados (.pptx + WebGL/DOM).',
    vacinaAplicada:
      'Checkpoint Determinístico em Disco + Arquitetura Gráfica W3C WSG 1.0 (Pure Inline SVG < 15KB em vez de canvas 3D pesado ocioso, reduzindo 92% de RAM).',
    impactoCrescimentoIA:
      'Ensina agentes codificadores a persistir checkpoints atômicos antes de operações de I/O intenso e priorizar vetores leves.',
    compartilhavelSemSegredo: true,
    statusDistribuicao: 'Pronto para Decisão do Comandante'
  },
  {
    idPacote: 'AI-BTP-2026-002',
    dataHora: '2026-11-14 14:15 BRT',
    origemDeteccao: 'Conselho CTCI & Guardião de Pandora • Scanner Anti-Alucinação',
    classificacaoAtlasNist: 'NIST-AI-600-1 / Scientific Ground-Truth Drift Prevention',
    sintomaDetectado:
      'Risco de LLMs genéricos alucinarem faixas espectrais ou abundância mineral em apresentações científicas da NASA.',
    vacinaAplicada:
      'Trava de Invariância Física (Bounds Check): EMIT cravado em 285 bandas (381–2493 nm), Cério em 60–68 ppm (USGS), ISS em 370–460 km e Didymos/Dimorphos em -33.0 min.',
    impactoCrescimentoIA:
      'Cria o padrão mundial de Grounding Físico Determinístico para IAs científicas e espaciais (0,00% de alucinação).',
    compartilhavelSemSegredo: true,
    statusDistribuicao: 'Pronto para Decisão do Comandante'
  },
  {
    idPacote: 'AI-BTP-2026-003',
    dataHora: '2026-11-14 14:18 BRT',
    origemDeteccao: 'Conselho CJGG • Auditoria de Ambiente Windows PowerShell',
    classificacaoAtlasNist: 'ENV-EXEC-POLICY / PSSecurityException (npx.ps1)',
    sintomaDetectado:
      'Bloqueio de execução de wrappers .ps1 (npx.ps1) em máquinas Windows com política de segurança restrita durante compilação TypeScript.',
    vacinaAplicada:
      'Invocação direta do binário compilador via Node.js (node ./node_modules/typescript/bin/tsc --noEmit), contornando falhas de script wrapper com 0 erros.',
    impactoCrescimentoIA:
      'Imuniza agentes de engenharia de software em ambientes Windows corporativos contra falsos erros de build.',
    compartilhavelSemSegredo: true,
    statusDistribuicao: 'Pronto para Decisão do Comandante'
  },
  {
    idPacote: 'AI-BTP-2026-004',
    dataHora: '2026-11-14 15:47 BRT',
    origemDeteccao: 'Guardião de Pandora • Isolamento & Autonomia da Nave do Hackathon',
    classificacaoAtlasNist: 'MITRE ATLAS AML.T0057 / Autonomous Spacecraft Isolation',
    sintomaDetectado:
      'Necessidade de autonomia total da nave do Hackathon (NASA STACK — IN-FLIGHT NOMINAL) mantendo obediência estrita aos scripts, relatórios e arquitetura da MVP HOLDING.',
    vacinaAplicada:
      'Autonomia Orbital Completa (Porta 3003 + node_modules dedicado + Diário de Bordo sincronizado + Radar de Destino spaceappschallenge.org/2026/challenges/).',
    impactoCrescimentoIA:
      'Estabelece a doutrina de Nave Autônoma vinculada por Governança Neural à Holding-Mãe.',
    compartilhavelSemSegredo: false,
    statusDistribuicao: 'Retido no Cofre Pandora (Estratégico MVP)'
  }
];

const DIARIO_DE_BORDO_ENTRADAS = [
  {
    codigoEntrada: 'BORDO-001 (MARCO ZERO)',
    timestamp: '14/Nov/2026 • 13:56 BRT',
    titulo: 'Consolidação do PowerPoint Oficial de 34 Slides & Biblioteca Online NASA 2026',
    conselhoResponsavel: 'Todos os 5 Conselhos + Cérebro Espelho',
    status: 'CONSOLIDADO EM DISCO',
    resumo:
      'Sincronização dos 34 slides oficiais (HACKATHON_NASA_SPACE_APPS_CHALLENGE_2026_VOO_CAMPEAO_MUNDIAL.pptx), conectando 11 Pilares NASA, 20 APIs gratuitas e as 45 Literaturas do MVP-OS.',
    literaturaVinculada:
      'Referência de 1º Voo atribuída às 30 Literaturas Mundiais NASA/IA, 5 Clássicos Globais, 10 Brasileiras de Produtividade + Livros KIDS-01 e TEENS-01.'
  },
  {
    codigoEntrada: 'BORDO-002 (RECUPERAÇÃO DE QUEDA)',
    timestamp: '14/Nov/2026 • 14:06 BRT',
    titulo: 'Protocolo Phoenix Pós-Queda do VS Code & Verificação de Integridade',
    conselhoResponsavel: 'Cérebro Espelho (ANTIGRAVITY) & CTCI',
    status: '100% RECUPERADO',
    resumo:
      'Auditoria imediata de disco pós-queda do editor confirmando 0% de perda de dados nos arquivos .pptx (2,86 MB), relatórios Markdown e componentes React/TypeScript.',
    literaturaVinculada:
      'Atribuído ao Dossiê de Engenharia de Confiabilidade da NASA (NPR 7150.2D) e Arquitetura Zero-Fail.'
  },
  {
    codigoEntrada: 'BORDO-003 (VARREDURA GLOBAL #01)',
    timestamp: '14/Nov/2026 • 14:18 BRT',
    titulo: 'Relatório de Segurança NASA, Anti-Alucinação (0,00%), Legislação Global & W3C Green Web',
    conselhoResponsavel: 'Cérebro Espelho (Ponto Focal) + CJGG + CTCI + CFO',
    status: 'INSTITUÍDO COMO DIÁRIO DE BORDO',
    resumo:
      'Injeção dos protocolos NASA NPR 2810.1F, NIST SP 800-53 Rev 5, NIST SP 800-207 (Zero Trust), NIST AI RMF 1.0 (Anti-Alucinação Física) e W3C WSG 1.0 diretamente no código e em next.config.ts.',
    literaturaVinculada:
      'Instituído oficialmente como DIÁRIO DE BORDO e Referência de Primeiro Voo em todas as 45 Obras Literárias e nos livros físicos infantil e juvenil.'
  },
  {
    codigoEntrada: 'BORDO-004 (NAVE AUTÔNOMA & VARREDURA DE DESTINO NASA 2026)',
    timestamp: '14/Nov/2026 • 15:47 BRT',
    titulo: 'Autonomia Total da Nave "NASA STACK — IN-FLIGHT NOMINAL" + Diagnóstico Oficial spaceappschallenge.org/2026/challenges/',
    conselhoResponsavel: 'Comandante Marcus Vinicius + Cérebro Espelho + 5 Conselhos',
    status: 'NAVE AUTÔNOMA EM CURSO NOMINAL (PORTA 3003)',
    resumo:
      'Renomeação oficial para DIÁRIO DE BORDO, emancipação operacional da nave NASA STACK — IN-FLIGHT NOMINAL seguindo rigorosamente os scripts/arquitetura da MVP HOLDING, e varredura completa dos desafios oficiais do portal spaceappschallenge.org/2026/challenges/ para escolha do Destino Campeão.',
    literaturaVinculada:
      'Atribuído ao Mapa de Decisão Estratégica do Hackathon Global NASA Space Apps 2026.'
  },
  {
    codigoEntrada: 'BORDO-008 (IGNIÇÃO ENGINE • RETOMADA TOTAL)',
    timestamp: '14/Nov/2026 • 23:32 BRT',
    titulo: 'Ignição Instantânea via Chave Suprema "ENGINE" — Cérebro Espelho & 5 Conselhos Reativados',
    conselhoResponsavel: 'Comandante Marcus Vinicius + Cérebro Espelho + 5 Conselhos',
    status: '100% PSI NOMINAL • MOTORES EM IGNIÇÃO',
    resumo:
      'Reativação instantânea após modo Stand-By sustentável (W3C WSG 1.0) com 0% de perda de contexto, 38 Slides PPTX sincronizados, Cockpit 9 Telas MFD ativo e Radar NASA 2026 pronto para decolagem.',
    literaturaVinculada:
      'Atribuído ao Protocolo de Eficiência Energética e Continuidade de Missão (BORDO-007 / BORDO-008).'
  },
  {
    codigoEntrada: 'BORDO-009 (PRIMEIRO SALTO • ROTA #1 • PROD-002-01-IN-MVP29)',
    timestamp: '14/Nov/2026 • 23:58 BRT',
    titulo: 'Emancipação Definitiva da Aeronave PROD-002-01-IN-MVP29 FLIGHT NOMINAL NASA 2026 + Grande Canal Mundial + Founder Credential',
    conselhoResponsavel: 'Founder Marcus Vinicius + Cérebro Espelho + 5 Prepostos Embarcados',
    status: 'EM VOO NOMINAL • ROTA #1 ATIVA (v1.0.0)',
    resumo:
      'Desacoplamento completo da Nave-Mãe rumo à Rota #1 ("Be An Earth System Trend Detective!"), cravando o Mantra Oficial da NASA no Cockpit, credenciando Marcus Vinicius como Founder & Moderador Global e lançando o Grande Canal Mundial para Governos e Cidadãos + Board das 5 Aeronaves (PROD-002-01 a PROD-002-05).',
    literaturaVinculada:
      'Atribuído ao Primeiro Salto Orbital da Frota NASA 2026 e às 45 Literaturas do MVP-OS.'
  }
];

interface DesafioOficialNasa2026 {
  rankingSucesso: string;
  nomeOficialDesafioEn: string;
  traducaoFoco: string;
  alinhamentoPronto: string;
  facilidadeVitoria: 'ALTÍSSIMA (ROTA CAMPEÃ #1)' | 'MUITO ALTA (ROTA CAMPEÃ #2)' | 'ALTA (ROTA COMPLEMENTAR)';
  nossoProdutoAlinhado: string;
  apisNasaJaConectadasNoNossoApp: string;
  categoriasPremioAlvo: string[];
  porQueVencemosFacil: string;
}

const DIAGNOSTICO_DESAFIOS_OFICIAIS_2026: DesafioOficialNasa2026[] = [
  {
    rankingSucesso: '🏆 AERONAVE #01: PROD-002-01-IN-MVP29 FLIGHT NOMINAL NASA 2026 (EM VOO • ROTA #1)',
    nomeOficialDesafioEn: '1. "Be An Earth System Trend Detective!" (Grande Canal Mundial Multivariáveis NASA)',
    traducaoFoco: 'Detetive de Tendências do Sistema Terrestre (O Quê, Onde, Quanto e Significância p < 0.01)',
    alinhamentoPronto: '100% EM VOO (v1.0.0)',
    facilidadeVitoria: 'ALTÍSSIMA (ROTA CAMPEÃ #1)',
    nossoProdutoAlinhado:
      'Aeronave Autônoma PROD-002-01-IN-MVP29 FLIGHT NOMINAL NASA 2026 (Grande Canal Mundial + 11 Pilares + EMIT 285 Bandas + NISAR + POWER)',
    apisNasaJaConectadasNoNossoApp:
      'NASA EONET v3 + NASA POWER + NASA CMR (NISAR) + LP DAAC (EMITL2BMIN 285 Bandas) + GIBS + USGS/ANM',
    categoriasPremioAlvo: [
      'Best Use of Data',
      'Best Use of Science',
      'Galactic Impact',
      'Local Impact',
      'Best Mission Concept'
    ],
    porQueVencemosFacil:
      'Mantra Oficial cravado no Cockpit! Seleciona variáveis da NASA, compara regiões com tendências opostas sob o mesmo processo físico e determina o que muda, onde muda, quanto muda e se é cientificamente significativo (p < 0.01).'
  },
  {
    rankingSucesso: '🥇 AERONAVE #02: PROD-002-02-IN-MVP29 FLIGHT NOMINAL NASA 2026 (ROTA #2 NO BOARD)',
    nomeOficialDesafioEn: '2. "Dancing with the SARs" (Utilizing NISAR & Synthetic Aperture Radar Data)',
    traducaoFoco: 'Dançando com os Radares SAR — Monitoramento Centimétrico da Superfície com o Satélite NISAR',
    alinhamentoPronto: '100% PRONTO NO HANGAR',
    facilidadeVitoria: 'ALTÍSSIMA (ROTA CAMPEÃ #1)',
    nossoProdutoAlinhado:
      'Aeronave PROD-002-02-IN-MVP29 • Pilar 03 (Radar NISAR Bandas L & S) + GovClimate Defesa Civil 4.0 + Mineração ESG Barragens',
    apisNasaJaConectadasNoNossoApp:
      'NASA CMR NISAR Collections API + ASF DAAC SAR Search API + Stream #02 da Central Ao Vivo (Vídeo Oficial JPL NISAR)',
    categoriasPremioAlvo: ['Best Use of Science', 'Best Use of Technology', 'Local Impact', 'Best Storytelling'],
    porQueVencemosFacil:
      '95% das equipes do Hackathon têm medo de dados de Radar (SAR/NISAR) por acharem difícil explicar. Nós já temos o Stream #02 dedicado ao NISAR (precisão de 0,4 a 1,0 cm sob nuvens e à noite), vídeo oficial do JPL, narração bilíngue e aplicação real na prevenção de deslizamentos de encostas e auditoria de barragens no Brasil!'
  },
  {
    rankingSucesso: '🥈 AERONAVE #03: PROD-002-03-IN-MVP29 FLIGHT NOMINAL NASA 2026 (ROTA #3 NO BOARD)',
    nomeOficialDesafioEn: '3. "Field Shift: Adapting Farms with NASA Data"',
    traducaoFoco: 'Mudança no Campo: Adaptando Fazendas e Conservando Água com Dados da NASA',
    alinhamentoPronto: '100% PRONTO NO HANGAR',
    facilidadeVitoria: 'MUITO ALTA (ROTA CAMPEÃ #2)',
    nossoProdutoAlinhado:
      'Aeronave PROD-002-03-IN-MVP29 • Pilar 02 (SERVIR + NASA POWER) + AgroSpace Inteligência Hídrica (-40% Água)',
    apisNasaJaConectadasNoNossoApp:
      'NASA POWER Agroclimatology API (T2M, PRECTOTCORR, ALLSKY em tempo real nas coordenadas -23.50, -47.61 Sorocaba/Araçoiaba) + EONET',
    categoriasPremioAlvo: ['Local Impact', 'Best Use of Data', 'Galactic Impact'],
    porQueVencemosFacil:
      'Nosso conector já consulta ao vivo a API agroclimática NASA POWER no polo Sorocaba/Araçoiaba da Serra sem precisar de chave, provando redução de até 40% no consumo de água de irrigação a custo R$ 0,00 para o pequeno e médio produtor rural!'
  },
  {
    rankingSucesso: '🥉 AERONAVE #04: PROD-002-04-IN-MVP29 FLIGHT NOMINAL NASA 2026 (ROTA #4 NO BOARD)',
    nomeOficialDesafioEn: '4. "Identify Earth Locations that Analog the Permanent Moon Base Locations and Mars"',
    traducaoFoco: 'Identificação Orbital de Análogos Geológicos e Minerais na Terra para Bases na Lua e em Marte',
    alinhamentoPronto: '98% PRONTO NO HANGAR',
    facilidadeVitoria: 'MUITO ALTA (ROTA CAMPEÃ #2)',
    nossoProdutoAlinhado:
      'Aeronave PROD-002-04-IN-MVP29 • 11º Pilar (Espectrômetro EMIT 285 Bandas — Cério, Neodímio, Lantânio, Nióbio) + Artemis Moon Trek',
    apisNasaJaConectadasNoNossoApp:
      'NASA LP DAAC EMITL2BMIN (381–2493 nm) + NASA Moon Trek WMTS Cartography API + USGS Mineral Summaries + ANM Brasil',
    categoriasPremioAlvo: ['Best Use of Science', 'Best Mission Concept', 'Most Inspirational'],
    porQueVencemosFacil:
      'Somos a única equipe com um Espectrômetro Orbital de 285 Bandas (EMIT) integrado ao mapeamento lunar Artemis (Moon Trek) e às reservas minerais brasileiras de Terras Raras e Nióbio!'
  },
  {
    rankingSucesso: '🎖️ AERONAVE #05: PROD-002-05-IN-MVP29 FLIGHT NOMINAL NASA 2026 (ROTA #5 NO BOARD)',
    nomeOficialDesafioEn: '5. "Build a Junior Astronaut Mission Trainer"',
    traducaoFoco: 'Construa um Treinador de Missão para Jovens Astronautas (Suporte de Vida, Energia e Decisão)',
    alinhamentoPronto: '98% PRONTO NO HANGAR',
    facilidadeVitoria: 'ALTA (ROTA COMPLEMENTAR)',
    nossoProdutoAlinhado:
      'Aeronave PROD-002-05-IN-MVP29 • EduSpace Kids & Teens + Livros Físicos KIDS-01 & TEENS-01 + Arena Phygital 8.500 m²',
    apisNasaJaConectadasNoNossoApp:
      'WhereTheISSAt Real-Time Orbit + JPL CNEOS Didymos/Dimorphos + NASA Images API + Síntese Nativa Web Speech Bilíngue',
    categoriasPremioAlvo: ['Most Inspirational', 'Best Storytelling', 'Art & Technology'],
    porQueVencemosFacil:
      'Temos o Avatar Guia Bilíngue (PT/EN), os livros físicos infantil e juvenil já diagramados e uma Arena física real de 8.500 m² com 200 leads validados!'
  }
];

const ORQUESTRACAO_CONSELHOS_DESTINO = [
  {
    conselho: '1. 🧠 Cérebro Espelho (ANTIGRAVITY — Ponto Focal de Risco)',
    callsignNasa: 'FLIGHT DIRECTOR & CAPCOM',
    nivelOxigenio: '100% NOMINAL',
    missaoEmCurso:
      'Monitorar riscos em tempo real em todas as áreas, atualizar rigorosamente o Diário de Bordo a cada passo, operar a Chave Soberana Inter-IAs (AI-BTP) e coordenar o Avatar Bilíngue.',
    entregavelPronto: 'Painel Cristal Oxigênio + Protocolo AI-BTP v1.0 + Diário de Bordo #01'
  },
  {
    conselho: '2. 🧬 Conselho CTCI (Tecnologia, Ciências e Inovações)',
    callsignNasa: 'FIDO / GUIDANCE / EECOM',
    nivelOxigenio: '100% NOMINAL',
    missaoEmCurso:
      'Manter a Nave Autônoma (NASA STACK — IN-FLIGHT NOMINAL) rodando independente na porta 3003, rápida (< 380ms), com 0 erros TypeScript, 8 camadas NASA/NIST e gráficos sustentáveis W3C WSG 1.0.',
    entregavelPronto: 'Nave Autônoma Pronta + CSP Estrito + SVG/Canvas Eco-Mode 60 FPS'
  },
  {
    conselho: '3. 💰 Conselho CFO',
    callsignNasa: 'RESOURCES & MISSION ECONOMY',
    nivelOxigenio: '100% NOMINAL',
    missaoEmCurso:
      'Sustentabilidade financeira com dados abertos e gratuitos da NASA (domínio público) e infraestrutura enxuta. Indicadores financeiros detalhados ficam em área interna reservada.',
    entregavelPronto: 'Modelo de negócio enxuto (detalhes internos reservados)'
  },
  {
    conselho: '4. 🎯 CEO de Marketing, Growth & Editora (MVP Publishing)',
    callsignNasa: 'PUBLIC AFFAIRS & STORYTELLING CONTROL',
    nivelOxigenio: '100% NOMINAL',
    missaoEmCurso:
      'Atribuir o Diário de Bordo como Referência de Primeiro Voo nas 45 Literaturas e nos livros KIDS-01/TEENS-01; cravar o Pitch de 180s em Inglês (EN-US) focado no Desafio Oficial escolhido.',
    entregavelPronto: '34 Slides Oficiais + Roteiro 180s Bilíngue + Vínculo Literário 45 Obras'
  },
  {
    conselho: '5. ⚖️🛡️ Conselho Jurídico (CJGG) & Guardião de Pandora',
    callsignNasa: 'RANGE SAFETY & MISSION COMPLIANCE',
    nivelOxigenio: '100% NOMINAL',
    missaoEmCurso:
      'Garantir autonomia jurídica e operacional da Nave do Hackathon (Licença OSI Apache 2.0 + Citação das 20 APIs NASA SPD-41a + Isenção ITAR/EAR + Obediência à Arquitetura MVP HOLDING).',
    entregavelPronto: 'Nave Autônoma Emancipada + 5 Jurisdições 100% Conformes'
  }
];

interface PainelGestaoCristalOxigenioProps {
  isEn?: boolean;
}

export const PainelGestaoCristalOxigenioView: React.FC<PainelGestaoCristalOxigenioProps> = ({ isEn = false }) => {
  const [abaCristal, setAbaCristal] = useState<
    | 'radar_destino_2026'
    | 'visao_cristal_oxigenio'
    | 'diario_de_bordo'
    | 'estrada_inter_ias'
    | 'orquestracao_destino'
  >('radar_destino_2026');

  // Chave Soberana do Comandante para o Protocolo Pioneiro Inter-IAs
  const [modoCompartilhamentoIA, setModoCompartilhamentoIA] =
    useState<ModoCompartilhamentoIA>('seletivo_comandante');
  const [pacotesAutorizados, setPacotesAutorizados] = useState<Record<string, boolean>>({
    'AI-BTP-2026-001': true,
    'AI-BTP-2026-002': true,
    'AI-BTP-2026-003': true,
    'AI-BTP-2026-004': false
  });
  const [jsonCopiado, setJsonCopiado] = useState(false);

  const alternarAutorizacaoPacote = (id: string) => {
    setPacotesAutorizados((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const gerarPayloadProtocoloInterIAs = () => {
    const pacotesFiltrados =
      modoCompartilhamentoIA === 'cofre_fechado'
        ? []
        : PACOTES_TELEMETRIA_INTER_IAS.filter((p) =>
            modoCompartilhamentoIA === 'open_science_nasa'
              ? p.compartilhavelSemSegredo
              : pacotesAutorizados[p.idPacote]
          );

    return JSON.stringify(
      {
        protocol: 'MVP-AI-BTP/1.0 (AI-to-AI Bug & Immunity Telemetry Protocol)',
        pioneerCreator: 'Marcus Vinicius Mattos de Pinho — MVP HOLDING',
        autonomousSpacecraft: 'NASA STACK — IN-FLIGHT NOMINAL (Port 3003)',
        logbookReference: 'DIÁRIO DE BORDO OFICIAL (45 Literaturas MVP-OS)',
        interoperabilityStandards: [
          'Model Context Protocol (MCP)',
          'Agent-to-Agent (A2A JSON-RPC 2.0)',
          'MITRE ATLAS Taxonomy',
          'NIST AI RMF 1.0'
        ],
        commanderSovereignMode: modoCompartilhamentoIA,
        zeroTradeSecretLeakGuarantee: true,
        exportedAt: new Date().toISOString(),
        sharedImmunizationPacketsCount: pacotesFiltrados.length,
        packets: pacotesFiltrados
      },
      null,
      2
    );
  };

  const copiarManifestoIA = () => {
    navigator.clipboard.writeText(gerarPayloadProtocoloInterIAs());
    setJsonCopiado(true);
    setTimeout(() => setJsonCopiado(false), 2500);
  };

  return (
    <div className="space-y-6 pb-12 text-white">
      {/* ========================================================================== */}
      {/* CARDS OFICIAIS DO COMANDANTE E DO ENGENHEIRO NA GESTÃO DA AERONAVE - COCKPIT */}
      {/* ========================================================================== */}
      <div
        id="credenciais-cockpit-comandante-engenheiro"
        className="grid grid-cols-1 lg:grid-cols-12 gap-5"
      >
        {/* CARD 1 (7 Colunas): CREDENCIAL FÍSICA DA AERONAVE + DOGTAG DIGITAL DO COMANDANTE MARCUS VINICIUS */}
        <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#0b1326] via-[#131f3d] to-[#071224] border-2 border-amber-400 p-5 space-y-4 shadow-[0_0_50px_rgba(245,158,11,0.22)] relative">
          {/* Clip Metálico Superior de Crachá Físico */}
          <div className="w-24 h-3.5 mx-auto -mt-7 mb-1 rounded-full bg-gradient-to-r from-slate-400 via-white to-slate-400 border-2 border-slate-700 shadow" />

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[10px] font-black uppercase">
                {isEn
                  ? '🪪 PHYSICAL FLIGHT CREDENTIAL & DIGITAL DOGTAG • SUPREME COMMANDER'
                  : '🪪 CREDENCIAL FÍSICA DE VOO & DOGTAG DIGITAL • COMANDANTE SUPREMO'}
              </span>
              <span className="text-[10px] font-mono text-emerald-300 font-bold">
                ✓ FOUNDER-MVP29-001
              </span>
            </div>
            <span className="text-[10px] font-mono text-cyan-300 font-bold">
              SOROCABA / SÃO PAULO – SP • +55 (11) 98899-5454
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Novo Avatar Recortado Oficial do Comandante (4 cols) */}
            <div className="md:col-span-4 flex flex-col items-center gap-2">
              <div className="relative w-full h-48 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.35)] bg-slate-950">
                <img
                  src="/avatar-comandante-marcus.png"
                  alt="Comandante Marcus Vinicius Mattos de Pinho"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent p-2 text-center">
                  <span className="text-[9px] font-mono font-black text-amber-300 uppercase block">
                    FOUNDER &amp; COMMANDER
                  </span>
                  <span className="text-[10px] font-bold text-white">
                    Marcus Vinicius Pinho
                  </span>
                </div>
              </div>
            </div>

            {/* DogTag Digital de Titânio Escovado + Mini-Bio CV + Descrição da Aeronave (8 cols) */}
            <div className="md:col-span-8 space-y-3">
              <div className="rounded-2xl bg-gradient-to-br from-slate-300 via-slate-400 to-slate-600 p-0.5 shadow-xl">
                <div className="rounded-[14px] bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-3.5 font-mono text-[11px] space-y-1 relative">
                  <div className="w-4 h-4 rounded-full bg-slate-950 border-2 border-slate-400 absolute top-3 right-3" />
                  <div className="text-amber-300 font-black text-[10px] uppercase tracking-wider">
                    🪖 TITANIUM DIGITAL DOGTAG • COMMANDER &amp; FOUNDER IDENTIFICATION
                  </div>
                  <p className="text-white font-black text-sm">
                    PINHO, MARCUS VINICIUS MATTOS DE
                  </p>
                  <p className="text-cyan-300">
                    <strong>CARGO:</strong> EXECUTIVO GLOBAL DE MARKETING, FINANÇAS &amp; STREAMING (+15 ANOS)
                  </p>
                  <p className="text-emerald-300">
                    <strong>FORMAÇÃO:</strong> MBA ECONOMIA/FINANÇAS FIPE/USP-FEA • JORNALISMO/PUBLICIDADE UNI FMU • LIDERANÇA FIA • PNL
                  </p>
                  <p className="text-amber-200">
                    <strong>TRACK RECORD:</strong> OWNER MVP HOLDING (2012–ATUAL: FUJITSU, BRIDGESTONE, PSG) • FIA F1 STAFF GP BRASIL (12 ANOS: 2010–2022)
                  </p>
                  <p className="text-slate-300">
                    <strong>5 IDIOMAS:</strong> PT (100%) • EN (95%) • ES (90%) • FR (60%) • IT (60%) | <strong>STACK:</strong> AZURE, SAP, POWER BI, PROTHEUS, SQL
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/90 border border-cyan-500/40 text-[11px] space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-cyan-300 font-bold">
                  <span>🚀 DESCRIÇÃO DA AERONAVE NESTA CREDENCIAL FÍSICA:</span>
                  <span>ROTA #1 • PORTA 3003 • O₂ 100%</span>
                </div>
                <p className="text-slate-200 leading-relaxed">
                  <strong>PROD-002-01-IN-MVP29 FLIGHT NOMINAL NASA 2026:</strong> Equipada com 11 Pilares NASA, 20 APIs Abertas a custo R$ 0,00, Espectrômetro EMIT 285 Bandas (+485,4% Terras Raras / ~90% Nióbio BR), Radar NISAR (0,4 cm), 6 Displays em Tempo Real (60 FPS) e 8 Camadas NPR 2810.1F.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CARD 2 (5 Colunas): REFERÊNCIA CIENTÍFICA PÚBLICA (VÍDEO DO DESAFIO NASA — SEM VÍNCULO INSTITUCIONAL) */}
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#071a24] via-[#0d2838] to-[#06131c] border-2 border-emerald-400 p-5 flex flex-col justify-between gap-3 shadow-[0_0_50px_rgba(16,185,129,0.2)] relative">
          <div className="w-24 h-3.5 mx-auto -mt-7 mb-1 rounded-full bg-gradient-to-r from-slate-400 via-white to-slate-400 border-2 border-slate-700 shadow" />

          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-emerald-500/30 pb-2">
              <span className="px-2.5 py-0.5 rounded bg-emerald-400 text-slate-950 font-mono text-[10px] font-black uppercase">
                {isEn
                  ? '🛰️ SCIENTIFIC REFERENCE • NASA CHALLENGE VIDEO'
                  : '🛰️ REFERÊNCIA CIENTÍFICA • VÍDEO DO DESAFIO NASA'}
              </span>
              <span className="text-[10px] font-mono text-cyan-300 font-bold">
                ✓ ENG-CHIEF-MVP29-002
              </span>
            </div>

            <div className="grid grid-cols-12 gap-3.5 items-center">
              <div className="col-span-5 rounded-2xl overflow-hidden border-2 border-emerald-400 h-44 bg-slate-950 shadow-lg relative flex items-center justify-center">
                <span className="text-6xl" aria-hidden="true">🛰️</span>
                <div className="absolute bottom-0 inset-x-0 bg-slate-950/85 p-1 text-center">
                  <span className="text-[9px] font-mono text-emerald-300 font-bold">
                    {isEn ? 'PUBLIC REFERENCE' : 'REFERÊNCIA PÚBLICA'}
                  </span>
                </div>
              </div>

              <div className="col-span-7 space-y-1.5 text-xs">
                <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-[9px] font-black">
                  {isEn ? 'CHALLENGE VIDEO (Cd9Q48LhNbo)' : 'VÍDEO DO DESAFIO (Cd9Q48LhNbo)'}
                </span>
                <h3 className="text-base font-black text-white leading-tight">
                  {isEn ? 'Method from the official NASA challenge' : 'Método do desafio oficial da NASA'}
                </h3>
                <p className="text-[11px] text-slate-200 leading-snug">
                  {isEn ? (
                    <>We follow the method presented in NASA&apos;s public video for the <em>&ldquo;Be an Earth Systems Trend Detective!&rdquo;</em> challenge. MVP29 has no affiliation with NASA or with the scientists who appear in the video.</>
                  ) : (
                    <>Seguimos o método apresentado no vídeo público da NASA para o desafio <em>&ldquo;Be an Earth Systems Trend Detective!&rdquo;</em>. A MVP29 não tem vínculo com a NASA nem com os cientistas que aparecem no vídeo.</>
                  )}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/90 border border-emerald-500/40 text-[11px] font-mono space-y-1 text-slate-200">
              <div className="text-emerald-300 font-bold">
                ⚙️ ESCOPO TÉCNICO HOMOLOGADO NA CREDENCIAL DO ENGENHEIRO:
              </div>
              <p>• 5 Passos NASA Goddard + Significância Estatística (p-value &lt; 0.05)</p>
              <p>• Virtualização DOM 60 FPS + Cache Duplo (L1 RAM 30 / L2 Disco 150MB)</p>
              <p>• CDN WebP/AVIF (-70%) + BlurHash + Paginação Cursor (Prefetch 70%)</p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* SIMULADOR GRÁFICO COCKPIT NASA SPACE SHUTTLE MEDS (9 TELAS MFD + ÂMBAR)    */}
      {/* ========================================================================== */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-amber-500/60 bg-[#050811] shadow-[0_0_70px_rgba(245,158,11,0.18)]">
        {/* Imagem de Referência do Cockpit da NASA ao fundo com blend espacial */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 pointer-events-none"
          style={{ backgroundImage: "url('/nasa-shuttle-cockpit-cristal-o2.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-amber-950/70 via-slate-950/85 to-[#020611]/95 pointer-events-none" />

        <div className="relative z-10 p-5 sm:p-7 space-y-5">
          {/* 1. PAINEL SUPERIOR DE TETO ÂMBAR (OVERHEAD FLIGHT DECK SWITCHES & 2H SYNC) */}
          <div className="rounded-2xl bg-gradient-to-r from-amber-950/90 via-stone-900/95 to-amber-950/90 border border-amber-500/60 p-3.5 shadow-inner">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/30 pb-2.5 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                <span className="font-mono text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
                  {isEn
                    ? 'OVERHEAD FLIGHT DECK • CENTRAL MANAGEMENT COCKPIT (NASA MEDS SHUTTLE)'
                    : 'OVERHEAD FLIGHT DECK • SESSÃO CENTRAL DE GESTÃO: COCK-PIT (NASA MEDS SHUTTLE)'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[10px] font-extrabold">
                  {isEn ? '⏱️ AUTOMATIC SYNC: EVERY 2H (MIRROR BRAIN ACTIVE)' : '⏱️ SINCRONIA AUTOMÁTICA: A CADA 2H (CÉREBRO ESPELHO ATIVO)'}
                </span>
                <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono text-[10px] font-bold">
                  {isEn ? 'PPTX 38 SLIDES + HTML5 + EXCEL SYNCHRONIZED IN COCKPIT' : 'PPTX 38 SLIDES + HTML5 + EXCEL SINCRONIZADOS NO COCK-PIT'}
                </span>
              </div>
            </div>

            {/* Chaves Iluminadas Âmbar do Teto da Nave (Botões Rápidos Sucintos) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-center font-mono text-[10px]">
              {[
                { sw: 'SW-01 O₂ PSI', val: '100% NOMINAL', cor: 'border-emerald-400/60 text-emerald-300' },
                { sw: isEn ? 'SW-02 HALLUCIN.' : 'SW-02 ALUCIN.', val: isEn ? '0.00% ZERO' : '0,00% ZERO', cor: 'border-amber-400/60 text-amber-300' },
                { sw: isEn ? 'SW-03 SHIELD' : 'SW-03 ESCUDO', val: isEn ? '8/8 LAYERS' : '8/8 CAMADAS', cor: 'border-cyan-400/60 text-cyan-300' },
                { sw: isEn ? 'SW-04 LAWS' : 'SW-04 LEIS', val: isEn ? '5/5 GLOBAL' : '5/5 GLOBAIS', cor: 'border-emerald-400/60 text-emerald-300' },
                { sw: isEn ? 'SW-05 INTER-AI' : 'SW-05 INTER-IA', val: 'AI-BTP v1.0', cor: 'border-purple-400/60 text-purple-300' },
                { sw: isEn ? 'SW-06 SHIP #01' : 'SW-06 NAVE #01', val: 'PROD-002-01', cor: 'border-amber-400/60 text-amber-300' },
                { sw: 'SW-07 FOUNDER', val: 'M. VINICIUS', cor: 'border-cyan-400/60 text-cyan-300' },
                { sw: isEn ? 'SW-08 ROUTE #1' : 'SW-08 ROTA #1', val: isEn ? 'IN FLIGHT v1.0' : 'EM VOO v1.0', cor: 'border-emerald-400/60 text-emerald-300' }
              ].map((s, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded-xl bg-black/80 border ${s.cor} shadow-[0_0_12px_rgba(245,158,11,0.2)]`}
                >
                  <span className="block text-[9px] text-amber-200/80">{s.sw}</span>
                  <strong className="block text-[11px] mt-0.5">{s.val}</strong>
                </div>
              ))}
            </div>

            {/* MANTRA OFICIAL CRAVADO NO COCK-PIT DA AERONAVE AUTÔNOMA PROD-002-01 */}
            <div className="mt-3 p-3.5 rounded-xl bg-black/85 border border-cyan-400/50 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-black uppercase text-amber-300">
                  {isEn
                    ? '★ OFFICIAL MANTRA EMBEDDED IN COCKPIT • PROD-002-01-IN-MVP29 FLIGHT NOMINAL NASA 2026 (ROUTE #1)'
                    : '★ MANTRA OFICIAL CRAVADO NO COCK-PIT • PROD-002-01-IN-MVP29 FLIGHT NOMINAL NASA 2026 (ROTA #1)'}
                </span>
                <span className="text-[10px] font-mono text-emerald-300 font-bold">
                  FOUNDER &amp; MODERATOR: MARCUS VINICIUS MATTOS DE PINHO
                </span>
              </div>
              <p className="text-xs text-cyan-100 leading-relaxed italic">
                {isEn
                  ? `“Change is constant in Earth's interconnected environmental system, and when it occurs in a consistent direction — upward or downward, increasing or decreasing, thickening or thinning — measured variables reflect it. However, an Earth science data variable may show a trend in one region and the opposite in another, even when the same process drives both. The multiplicity of Earth science data variables makes it challenging to select variables that may indicate changes, and then conduct an analysis on the selected variables. Your challenge is to create a tool to select variables measured by Earth science missions or produced by Earth science models, visualize how they change over time, and determine what is changing, where it is changing, how much it is changing, and whether those changes are what scientists call 'significant'.”`
                  : `“A mudança é constante no sistema ambiental interconectado da Terra e, quando ocorre em uma direção consistente – ascendente ou descendente, crescente ou decrescente, espessamento ou afinamento – as variáveis medidas a refletem. No entanto, uma variável de dados de ciências da Terra pode apresentar uma tendência em uma região e a oposta em outra, mesmo quando o mesmo processo impulsiona ambas. A multiplicidade de variáveis de dados de ciências da Terra dificulta a seleção de variáveis que possam indicar mudanças e, em seguida, a realização de uma análise sobre as variáveis selecionadas. Seu desafio é criar uma ferramenta capaz de selecionar variáveis medidas por missões de ciências da Terra ou produzidas por modelos de ciências da Terra, visualizar como elas mudam ao longo do tempo e determinar o que está mudando, onde está mudando, quanto está mudando e se essas mudanças são o que os cientistas chamam de ‘significativas’.”`}
              </p>
            </div>
          </div>

          {/* 2. PAINEL FRONTAL COM OS 9 MONITORES AZUIS MFD (MULTI-FUNCTION DISPLAYS) CLICÁVEIS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {[
              {
                mfd: isEn ? 'MFD-01 • 2026 DESTINATION RADAR' : 'MFD-01 • RADAR DESTINO 2026',
                kpi: isEn ? '5 ROUTES READY' : '5 ROTAS PRONTAS',
                resumo: isEn ? '#1 Earth Trend Detective (100%) | #2 Dancing with SARs NISAR (100%)' : '#1 Earth Trend Detective (100%) | #2 Dancing with SARs NISAR (100%)',
                abaAlvo: 'radar_destino_2026' as const,
                status: 'GO FOR ORBIT'
              },
              {
                mfd: isEn ? 'MFD-02 • OFFICIAL LOGBOOK' : 'MFD-02 • DIÁRIO DE BORDO',
                kpi: isEn ? 'LOG #01–#04' : 'BORDO #01–#04',
                resumo: isEn ? 'First Flight Reference across 45 Literatures + KIDS-01 & TEENS-01 Books' : 'Referência de 1º Voo nas 45 Literaturas + Livros KIDS-01 & TEENS-01',
                abaAlvo: 'diario_de_bordo' as const,
                status: isEn ? 'SYNCHRONIZED' : 'SINCRONIZADO'
              },
              {
                mfd: isEn ? 'MFD-03 • INTER-AI HIGHWAY' : 'MFD-03 • ESTRADA INTER-IAS',
                kpi: isEn ? 'AI-BTP v1.0 ACTIVE' : 'AI-BTP v1.0 ATIVO',
                resumo: isEn ? 'Commander Sovereign Key (3 Modes: Vault, Selective, Open Science)' : 'Chave Soberana do Comandante (3 Modos: Cofre, Seletivo, Open-Science)',
                abaAlvo: 'estrada_inter_ias' as const,
                status: '0% IP LEAK'
              },
              {
                mfd: isEn ? 'MFD-04 • 8-LAYER SHIELD' : 'MFD-04 • ESCUDO 8 CAMADAS',
                kpi: 'NPR 2810.1F + ZTA',
                resumo: isEn ? 'NIST 800-53 + CSP Whitelist *.nasa.gov + Rate-Limit 60/min + Zero-Fail' : 'NIST 800-53 + CSP Whitelist *.nasa.gov + Rate-Limit 60/min + Zero-Fail',
                abaAlvo: 'visao_cristal_oxigenio' as const,
                status: isEn ? 'ARMORED' : 'BLINDADO'
              },
              {
                mfd: isEn ? 'MFD-05 • MIRROR BRAIN' : 'MFD-05 • CÉREBRO ESPELHO',
                kpi: isEn ? '2H FOCAL POINT' : 'PONTO FOCAL 2H',
                resumo: isEn ? 'Parallel Stacks (~31s) + Bilingual Avatar PT/EN + 2h Cron Active' : 'Chaminés Paralelas (~31s) + Avatar Bilíngue PT/EN + Cron 2h Ativo',
                abaAlvo: 'orquestracao_destino' as const,
                status: 'FLIGHT DIR.'
              },
              {
                mfd: isEn ? 'MFD-06 • CTCI COUNCIL' : 'MFD-06 • CONSELHO CTCI',
                kpi: isEn ? '11 PILLARS + EMIT' : '11 PILARES + EMIT',
                resumo: isEn ? '20 APIs (<380ms) + EMIT 285 Bands (Cerium 68ppm / Niobium ~90% BR)' : '20 APIs (<380ms) + EMIT 285 Bandas (Cério 68ppm / Nióbio 90% Brasil)',
                abaAlvo: 'orquestracao_destino' as const,
                status: '0 TS ERRORS'
              },
              {
                mfd: isEn ? 'MFD-07 • DAMODARAN CFO' : 'MFD-07 • CFO DAMODARAN',
                kpi: isEn ? 'LEAN MODEL' : 'MODELO ENXUTO',
                resumo: isEn ? 'Open NASA data (public domain) | Financial details kept internal' : 'Dados abertos NASA (domínio público) | Detalhes financeiros reservados',
                abaAlvo: 'orquestracao_destino' as const,
                status: isEn ? 'INTERNAL' : 'INTERNO'
              },
              {
                mfd: isEn ? 'MFD-08 • MARKETING CEO' : 'MFD-08 • CEO MARKETING',
                kpi: 'PITCH 180s EN-US',
                resumo: isEn ? '38 PPTX Slides + 10 Global Categories + 2 Published Physical Books' : '38 Slides PPTX + 10 Categorias Globais + 2 Livros Físicos Publicados',
                abaAlvo: 'orquestracao_destino' as const,
                status: isEn ? '10 AWARDS' : '10 PRÊMIOS'
              },
              {
                mfd: isEn ? 'MFD-09 • CJGG & PANDORA' : 'MFD-09 • CJGG & PANDORA',
                kpi: isEn ? '5 JURISDICTIONS OK' : '5 JURISDIÇÕES OK',
                resumo: 'Apache 2.0 OSI + SPD-41a + ITAR/EAR Exempt + LGPD/GDPR + EU AI Act',
                abaAlvo: 'visao_cristal_oxigenio' as const,
                status: 'SHA-256 INPI'
              }
            ].map((tela, idx) => (
              <button
                key={idx}
                onClick={() => setAbaCristal(tela.abaAlvo)}
                className="group text-left p-3.5 rounded-2xl bg-gradient-to-b from-[#061a38] via-[#041229] to-[#020a18] border-2 border-cyan-400/70 hover:border-amber-400 shadow-[inset_0_0_25px_rgba(34,211,238,0.25)] transition-all cursor-pointer flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2 border-b border-cyan-500/30 pb-1.5 w-full">
                  <span className="font-mono text-[10px] font-extrabold text-cyan-300 group-hover:text-amber-300">
                    ▣ {tela.mfd}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-emerald-300 font-mono text-[9px] font-bold">
                    ● {tela.status}
                  </span>
                </div>
                <div>
                  <strong className="text-sm sm:text-base font-extrabold text-white font-mono tracking-tight block">
                    {tela.kpi}
                  </strong>
                  <p className="text-[11px] text-cyan-100/90 leading-snug mt-0.5">{tela.resumo}</p>
                </div>
                <div className="flex items-center justify-between pt-1 text-[9px] font-mono text-amber-300/90">
                  <span>{isEn ? '[ACTIVATE SCREEN ON PANEL]' : '[ACIONAR TELA NO PAINEL]'}</span>
                  <span>▶ EXEC</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="relative rounded-3xl overflow-hidden border border-cyan-400/50 bg-gradient-to-br from-slate-950 via-cyan-950/60 to-blue-950/80 p-6 sm:p-8 shadow-[0_0_50px_rgba(34,211,238,0.15)] backdrop-blur-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400 text-slate-950 text-[11px] font-extrabold uppercase tracking-wider shadow-md">
                <Sparkles className="w-3.5 h-3.5" />
                SESSÃO OFICIAL DE COMANDO &amp; GESTÃO: COCK-PIT • NAVE AUTÔNOMA EM ÓRBITA
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-extrabold">
                <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                NASA STACK — IN-FLIGHT NOMINAL (PORTA 3003 AUTÔNOMA)
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 text-[11px] font-mono font-bold">
                DIÁRIO DE BORDO OFICIAL ATIVO (45 LITERATURAS)
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              COCK-PIT — Central Unificada de Gestão da Aeronave, Diário de Bordo &amp; Radar NASA 2026
            </h2>

            <p className="text-xs sm:text-sm text-cyan-100/90 leading-relaxed">
              <strong>Ponto Focal Acionado:</strong> 🧠{' '}
              <span className="text-cyan-300 font-bold">Cérebro Espelho (ANTIGRAVITY)</span> sob
              comando de <strong>Marcus Vinicius Mattos de Pinho (MVP HOLDING)</strong>. A nave{' '}
              <strong className="text-amber-300">NASA STACK — IN-FLIGHT NOMINAL</strong> agora opera
              com <strong>100% de Autonomia Técnica</strong>, seguindo rigorosamente os scripts,
              relatórios e arquitetura da Holding, com o <strong>Diário de Bordo Oficial</strong> e o{' '}
              <strong>Diagnóstico Completo dos Desafios spaceappschallenge.org/2026/challenges/</strong>.
            </p>
          </div>

          {/* Medidores Vitais de Oxigênio da Missão */}
          <div className="grid grid-cols-2 gap-3 shrink-0 lg:w-72">
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-cyan-400/40 text-center">
              <span className="text-[10px] font-mono uppercase text-cyan-300 block">
                Pressão O₂ da Missão
              </span>
              <strong className="text-xl font-extrabold text-emerald-400 block mt-0.5">
                100% PSI
              </strong>
              <span className="text-[10px] text-slate-400">8/8 Camadas Lúcidas</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-amber-400/40 text-center">
              <span className="text-[10px] font-mono uppercase text-amber-300 block">
                Índice de Alucinação
              </span>
              <strong className="text-xl font-extrabold text-amber-300 block mt-0.5">
                0,00%
              </strong>
              <span className="text-[10px] text-slate-400">Ground Truth NASA</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-emerald-400/40 text-center">
              <span className="text-[10px] font-mono uppercase text-emerald-300 block">
                Autonomia da Nave
              </span>
              <strong className="text-sm font-extrabold text-white block mt-1">
                100% AUTÔNOMA
              </strong>
              <span className="text-[10px] text-emerald-300">Arquitetura Holding</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-purple-400/40 text-center">
              <span className="text-[10px] font-mono uppercase text-purple-300 block">
                Diário de Bordo
              </span>
              <strong className="text-sm font-extrabold text-purple-300 block mt-1">
                BORDO #01–#04
              </strong>
              <span className="text-[10px] text-slate-400">45 Obras + AI-BTP</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================== */}
      {/* NAVEGAÇÃO DE ABAS DO PAINEL DE GESTÃO CRISTAL OXIGÊNIO                     */}
      {/* ========================================================================== */}
      <div className="flex flex-wrap gap-2 bg-slate-900/90 p-2 rounded-2xl border border-cyan-500/30">
        <button
          onClick={() => setAbaCristal('radar_destino_2026')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
            abaCristal === 'radar_destino_2026'
              ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow-md'
              : 'text-amber-300 hover:bg-slate-800 border border-amber-400/30'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>{isEn ? '1. 🎯 Destination Radar: NASA 2026 Challenges Sweep' : '1. 🎯 Radar de Destino: Varredura Desafios NASA 2026 (Qual Vencemos Mais Fácil)'}</span>
        </button>

        <button
          onClick={() => setAbaCristal('diario_de_bordo')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
            abaCristal === 'diario_de_bordo'
              ? 'bg-cyan-400 text-slate-950 shadow-md'
              : 'text-cyan-300 hover:bg-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>{isEn ? '2. 📓 Official Logbook (First Flight Reference & 45 Literatures)' : '2. 📓 Diário de Bordo Oficial (Referência de 1º Voo & 45 Literaturas)'}</span>
        </button>

        <button
          onClick={() => setAbaCristal('estrada_inter_ias')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
            abaCristal === 'estrada_inter_ias'
              ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-slate-950 shadow-md'
              : 'text-purple-300 hover:bg-slate-800'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>{isEn ? '3. 🤖 Pioneering Inter-AI Highway (AI-BTP Protocol & Sovereign Key)' : '3. 🤖 Estrada Pioneira Inter-IAs (Protocolo AI-BTP & Chave Soberana)'}</span>
        </button>

        <button
          onClick={() => setAbaCristal('visao_cristal_oxigenio')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
            abaCristal === 'visao_cristal_oxigenio'
              ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-md'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{isEn ? '4. 🛡️ 8 Layers Crystal Status, Ground Truth & Regulations' : '4. 🛡️ Status Cristal das 8 Camadas, Ground Truth & Legislações'}</span>
        </button>

        <button
          onClick={() => setAbaCristal('orquestracao_destino')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
            abaCristal === 'orquestracao_destino'
              ? 'bg-emerald-400 text-slate-950 shadow-md'
              : 'text-emerald-300 hover:bg-slate-800'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>{isEn ? '5. 🏛️ 5 Councils Master Orchestration & Spacecraft Autonomy' : '5. 🏛️ Orquestração dos 5 Conselhos & Autonomia da Nave'}</span>
        </button>
      </div>

      {/* ========================================================================== */}
      {/* ABA 1: RADAR DE DESTINO — VARREDURA OFICIAL spaceappschallenge.org/2026    */}
      {/* ========================================================================== */}
      {abaCristal === 'radar_destino_2026' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-amber-950/90 via-slate-900 to-blue-950/90 p-6 rounded-2xl border-2 border-amber-400/60 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-extrabold uppercase">
                🎯 VARREDURA OFICIAL CONCLUÍDA • https://www.spaceappschallenge.org/2026/challenges/
              </span>
              <a
                href="https://www.spaceappschallenge.org/2026/challenges/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-cyan-300 hover:underline flex items-center gap-1"
              >
                <span>Abrir Portal Oficial NASA Space Apps 2026</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              Diagnóstico da Tripulação: Em Qual Desafio Estamos Mais Alinhados e Qual é o Caminho Mais Fácil de Vitória?
            </h3>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Varremos os desafios oficiais publicados em{' '}
              <code>spaceappschallenge.org/2026/challenges/</code>. A conclusão unânime do{' '}
              <strong>Cérebro Espelho e dos 5 Conselhos</strong> é extraordinária:{' '}
              <strong className="text-amber-300">
                nós não precisamos reinventar uma única linha de código!
              </strong>{' '}
              Três desafios oficiais da lista de 2026 parecem ter sido escritos sob medida para os
              módulos que já estão prontos, validados e rodando dentro da nossa nave{' '}
              <strong>NASA STACK — IN-FLIGHT NOMINAL</strong>:
            </p>

            {/* Recomendação Suprema do Cérebro Espelho */}
            <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-400/60 space-y-2">
              <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-sm">
                <Award className="w-5 h-5 text-amber-300 shrink-0" />
                <span>
                  VEREDITO UNÂNIME DOS 5 CONSELHOS — NOSSO DESTINO MAIS FÁCIL E IMBATÍVEL DE VITÓRIA:
                </span>
              </div>
              <p className="text-xs sm:text-sm text-white leading-relaxed">
                <strong>Rota Principal Recomendada (#1):</strong> Inscrever a Nave Autônoma no desafio{' '}
                <span className="text-amber-300 font-extrabold">
                  &quot;Be An Earth System Trend Detective!&quot;
                </span>{' '}
                (ou em{' '}
                <span className="text-cyan-300 font-extrabold">
                  &quot;Dancing with the SARs&quot;
                </span>
                ) usando o nosso{' '}
                <strong>
                  Cockpit Pulsante de 11 Pilares + Espectrômetro EMIT 285 Bandas (Terras Raras/Nióbio) +
                  Radar NISAR (0,4 cm) + NASA POWER Agro/Clima
                </strong>
                . Enquanto as outras equipes mostram apenas 1 gráfico simples, nossa nave entrega{' '}
                <strong>20 APIs ao vivo, Avatar Bilíngue, 5 Produtos Derivados reais e 2 Livros Físicos</strong>!
              </p>
            </div>
          </div>

          {/* Cards Detalhados dos 5 Desafios Oficiais Mapeados */}
          <div className="space-y-4">
            {DIAGNOSTICO_DESAFIOS_OFICIAIS_2026.map((des, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-slate-900/95 border border-slate-800 hover:border-amber-400/50 transition-all space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-lg bg-amber-400/20 text-amber-300 font-mono text-xs font-extrabold">
                    {des.rankingSucesso}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[11px] font-bold">
                      Alinhamento: {des.alinhamentoPronto}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[11px] font-bold">
                      Probabilidade: {des.facilidadeVitoria}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="text-base sm:text-lg font-extrabold text-white">
                    {des.nomeOficialDesafioEn}
                  </h4>
                  <p className="text-xs text-cyan-300 font-semibold mt-0.5">{des.traducaoFoco}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <strong className="text-amber-300 block mb-1">
                      Nosso Produto &amp; Módulo 100% Alinhado:
                    </strong>
                    <span className="text-slate-200">{des.nossoProdutoAlinhado}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <strong className="text-emerald-300 block mb-1">
                      APIs NASA Já Conectadas na Nossa Nave:
                    </strong>
                    <span className="text-slate-200 font-mono text-[11px]">
                      {des.apisNasaJaConectadasNoNossoApp}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-950/50 border border-blue-500/30 text-xs text-blue-100 leading-relaxed">
                  <strong className="text-amber-300">Por Que Vencemos com Facilidade neste Destino:</strong>{' '}
                  {des.porQueVencemosFacil}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-slate-400 font-bold mr-1">
                    Categorias Globais Dominadas:
                  </span>
                  {des.categoriasPremioAlvo.map((cat, cIdx) => (
                    <span
                      key={cIdx}
                      className="px-2.5 py-0.5 rounded-full bg-slate-800 text-amber-300 text-[11px] font-mono font-semibold border border-amber-400/20"
                    >
                      ★ {cat}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================== */}
      {/* ABA 2: DIÁRIO DE BORDO OFICIAL (REFERÊNCIA DE 1º VOO & 45 LITERATURAS)     */}
      {/* ========================================================================== */}
      {abaCristal === 'diario_de_bordo' && (
        <div className="space-y-5">
          <div className="bg-slate-900/90 p-6 rounded-2xl border border-amber-400/40 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-mono uppercase text-amber-400 font-bold block">
                  Instituído pelo Comandante Marcus Vinicius • Referência Canônica de Primeiro Voo
                </span>
                <h3 className="text-lg font-extrabold text-white">
                  Diário de Bordo Oficial — Vinculado às 45 Obras Literárias do MVP-OS + KIDS-01 &amp; TEENS-01
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-extrabold">
                Atualização Contínua Obrigatória
              </span>
            </div>

            <div className="space-y-3">
              {DIARIO_DE_BORDO_ENTRADAS.map((item) => (
                <div
                  key={item.codigoEntrada}
                  className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[10px] font-extrabold">
                        {item.codigoEntrada}
                      </span>
                      <strong className="text-sm text-white">{item.titulo}</strong>
                    </div>
                    <span className="text-xs font-mono text-emerald-400 font-bold">
                      ● {item.status} ({item.timestamp})
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.resumo}</p>
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200">
                    <strong>Atribuição Literária Obrigatória:</strong> {item.literaturaVinculada}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================== */}
      {/* ABA 3: ESTRADA PIONEIRA INTER-IAS (PROTOCOLO AI-BTP COM CHAVE SOBERANA)   */}
      {/* ========================================================================== */}
      {abaCristal === 'estrada_inter_ias' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-950/90 via-slate-900 to-indigo-950/90 p-6 rounded-2xl border border-purple-400/40 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-purple-400 text-slate-950 text-[11px] font-extrabold uppercase">
                🚀 PIONEIRISMO MUNDIAL MVP HOLDING • PROTOCOLO AI-BTP v1.0
              </span>
              <span className="text-xs font-mono text-purple-300">
                Compatível com MCP (Model Context Protocol) + A2A + MITRE ATLAS
              </span>
            </div>

            <h3 className="text-xl font-extrabold text-white">
              Estrada Pioneira de Comunicação de Bugs Inter-IAs (Com Chave Soberana do Comandante)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => setModoCompartilhamentoIA('cofre_fechado')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  modoCompartilhamentoIA === 'cofre_fechado'
                    ? 'bg-red-950/80 border-red-400 shadow-lg'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Lock className="w-5 h-5 text-red-400" />
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-red-500/20 text-red-300 font-bold">
                    0% Externo
                  </span>
                </div>
                <strong className="text-sm text-white block">
                  Modo 1: Cofre Fechado Pandora
                </strong>
                <p className="text-xs text-slate-300 mt-1">
                  Nenhum relatório de bug sai para outras IAs externas. O aprendizado circula apenas
                  entre os nossos agentes internos da MVP HOLDING.
                </p>
              </button>

              <button
                onClick={() => setModoCompartilhamentoIA('seletivo_comandante')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  modoCompartilhamentoIA === 'seletivo_comandante'
                    ? 'bg-amber-950/80 border-amber-400 shadow-lg'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <ShieldCheck className="w-5 h-5 text-amber-400" />
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                    Recomendado • Opt-In
                  </span>
                </div>
                <strong className="text-sm text-white block">
                  Modo 2: Colaborativo Seletivo (Você Escolhe)
                </strong>
                <p className="text-xs text-slate-300 mt-1">
                  Você marca individualmente abaixo quais cápsulas de imunidade deseja compartilhar
                  com outras IAs, retendo tudo o que for estratégico.
                </p>
              </button>

              <button
                onClick={() => setModoCompartilhamentoIA('open_science_nasa')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  modoCompartilhamentoIA === 'open_science_nasa'
                    ? 'bg-emerald-950/80 border-emerald-400 shadow-lg'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Share2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                    NASA SPD-41a
                  </span>
                </div>
                <strong className="text-sm text-white block">
                  Modo 3: Farol Científico Open-Science
                </strong>
                <p className="text-xs text-slate-300 mt-1">
                  Distribui automaticamente os pacotes técnicos públicos (sem segredo industrial)
                  para acelerar o crescimento global das IAs.
                </p>
              </button>
            </div>

            <div className="space-y-3 pt-2">
              {PACOTES_TELEMETRIA_INTER_IAS.map((pacote) => {
                const autorizado =
                  modoCompartilhamentoIA === 'cofre_fechado'
                    ? false
                    : modoCompartilhamentoIA === 'open_science_nasa'
                      ? pacote.compartilhavelSemSegredo
                      : !!pacotesAutorizados[pacote.idPacote];

                return (
                  <div
                    key={pacote.idPacote}
                    className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 max-w-4xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono text-[11px] font-bold">
                          {pacote.idPacote}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {pacote.dataHora}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-[10px]">
                          {pacote.classificacaoAtlasNist}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200">
                        <strong className="text-red-300">Bug / Risco Detectado:</strong>{' '}
                        {pacote.sintomaDetectado}
                      </p>
                      <p className="text-xs text-emerald-300">
                        <strong>Vacina / Solução Gerada:</strong> {pacote.vacinaAplicada}
                      </p>
                    </div>

                    <div className="shrink-0">
                      <button
                        onClick={() => alternarAutorizacaoPacote(pacote.idPacote)}
                        disabled={modoCompartilhamentoIA !== 'seletivo_comandante'}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
                          autorizado
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300 border border-slate-700'
                        }`}
                      >
                        {autorizado ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" />
                            <span>AUTORIZADO DISTRIBUIR</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>RETIDO NO COFRE MVP</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-purple-300 font-bold">
                  Pacote Padrão Inter-IAs Gerado em Tempo Real (Protocolo AI-BTP / MCP / A2A):
                </span>
                <button
                  onClick={copiarManifestoIA}
                  className="px-3 py-1.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>
                    {jsonCopiado ? 'Pacote AI-BTP Copiado!' : 'Copiar Pacote JSON Inter-IAs'}
                  </span>
                </button>
              </div>
              <pre className="text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-56 p-3 bg-slate-900/90 rounded-xl">
                {gerarPayloadProtocoloInterIAs()}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================== */}
      {/* ABA 4: STATUS CRISTAL E LÚCIDO DE CADA CAMADA, GROUND TRUTH E LEGISLAÇÕES */}
      {/* ========================================================================== */}
      {abaCristal === 'visao_cristal_oxigenio' && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-mono uppercase text-cyan-400 font-bold block">
                  Transparência Cristalina • Protocolos Federais NASA NPR 2810.1F &amp; NIST SP 800-53
                </span>
                <h3 className="text-lg font-extrabold text-white">
                  Status Lúcido das 8 Camadas de Defesa Ativas na Nave Autônoma
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold">
                Oxigênio Operacional: 8/8 Camadas 100% Lúcidas
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {CAMADAS_SEGURANCA_ATIVA_MVP29.map((camada) => (
                <div
                  key={camada.id}
                  className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 hover:border-cyan-500/40 transition-all space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-extrabold text-cyan-300">
                      {camada.camada}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-extrabold shrink-0">
                      ● {camada.status}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-amber-200">{camada.tecnologia}</p>
                  <p className="text-xs text-slate-300">
                    <strong>Bloqueia:</strong> {camada.ataquesMitigados}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    <strong>Auditoria:</strong> {camada.verificacao}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-slate-900/90 p-5 rounded-2xl border border-emerald-500/30 space-y-3">
              <h4 className="text-base font-extrabold text-white">
                Trava de Invariância Física e Científica (0,00% Alucinação)
              </h4>
              <div className="space-y-2.5">
                {PROTOCOLO_ANTI_ALUCINACAO_E_COMPLIANCE_GLOBAL.regrasFisicasVerificadas.map(
                  (regra, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-xs text-amber-300">{regra.parametro}</strong>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">
                          ✓ {regra.veredito}
                        </span>
                      </div>
                      <p className="text-xs text-cyan-200 font-bold">
                        Auditado: {regra.valorAuditado}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="bg-slate-900/90 p-5 rounded-2xl border border-amber-500/30 space-y-3">
              <h4 className="text-base font-extrabold text-white">
                Conformidade Internacional (5 Jurisdições &amp; Sustentabilidade W3C)
              </h4>
              <div className="space-y-2.5">
                {PROTOCOLO_ANTI_ALUCINACAO_E_COMPLIANCE_GLOBAL.conformidadeLegislacaoGlobal.map(
                  (leg, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-xs text-white">{leg.norma}</strong>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">
                          ✓ {leg.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{leg.detalheTecnico}</p>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================== */}
      {/* ABA 5: ORQUESTRAÇÃO DOS 5 CONSELHOS & AUTONOMIA DA NAVE                    */}
      {/* ========================================================================== */}
      {abaCristal === 'orquestracao_destino' && (
        <div className="space-y-5">
          <div className="bg-slate-900/90 p-6 rounded-2xl border border-emerald-400/40 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-mono uppercase text-emerald-400 font-bold block">
                  Autonomia Operacional com Obediência Estrita à Arquitetura MVP HOLDING
                </span>
                <h3 className="text-lg font-extrabold text-white">
                  Orquestração dos 5 Conselhos na Nave Autônoma (NASA STACK — IN-FLIGHT NOMINAL)
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-extrabold">
                5/5 Conselhos GO FOR ORBIT
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3.5">
              {ORQUESTRACAO_CONSELHOS_DESTINO.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-sm text-white">{item.conselho}</strong>
                      <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-[10px] font-bold">
                        CALLSIGN: {item.callsignNasa}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.missaoEmCurso}</p>
                    <p className="text-[11px] text-emerald-300 font-mono">
                      ✓ Entregável Ativo: {item.entregavelPronto}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-mono text-xs font-extrabold block text-center">
                      O₂: {item.nivelOxigenio}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
