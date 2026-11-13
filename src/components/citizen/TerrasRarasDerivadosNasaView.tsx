'use client';

import React, { useState } from 'react';
import {
  Gem,
  Satellite,
  Database,
  HeartPulse,
  Cpu,
  Award,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  ShieldAlert,
  Globe2,
  Layers
} from 'lucide-react';

export function TerrasRarasDerivadosNasaView() {
  const [subAba, setSubAba] = useState<'minerais' | 'apis_mcp' | 'derivados_humanos' | 'mvp_os_linux'>('minerais');
  const [respostaIa, setRespostaIa] = useState<string>(
    '🛰️ IA Orbital MVP29 Neural Core (Modo Espectroscopia NASA EMIT + USGS + ANM): Selecione uma consulta rápida abaixo para simular a síntese Multi-Agente ao vivo para os jurados da NASA.'
  );

  const simularConsultaIa = (id: number) => {
    const mapa: Record<number, string> = {
      1: '🛰️ [DETECÇÃO ORBITAL NASA EMIT — ISS]: O espectrômetro EMIT da NASA a bordo da Estação Espacial Internacional captura 285 bandas hiperespectrais (381 a 2493 nm, resolução de 60m) via API aberta EMITL2BMIN. Ele identifica do espaço a assinatura espectral de carbonatitos (Bastnasita), fosfatos (Monazita) e argilas iônicas associadas a Cério (Ce), Neodímio (Nd) e Lantânio (La) sem impacto ambiental!',
      2: '🇧🇷 [SOBERANIA MINERAL BRASILEIRA — ANM + USGS]: Segundo o Portal de Minerais Críticos da ANM, as autorizações de pesquisa para Terras Raras no Brasil cresceram +485,4% entre 2021 e 2025. O Brasil detém ~90% do Nióbio (Nb) mundial e a 2ª/3ª maior reserva planetária de Terras Raras (Araxá/MG, Poços de Caldas/MG, Catalão/GO, Minaçu/GO e Pitinga/AM).',
      3: '🧬 [IMPACTO NO DESENVOLVIMENTO HUMANO]: • Cério (Ce, 60–68 ppm — mais comum que o cobre!): Catalisadores antipoluição urbana e polimento óptico de telescópios e lentes médicas. • Neodímio (Nd): Superímãs NdFeB essenciais para aparelhos hospitalares de Ressonância Magnética, turbinas eólicas, veículos elétricos e satélites. • Lantânio (La): Lentes orbitais de alta refração, baterias e purificação de água.',
      4: '🛡️ [MINERAÇÃO VERDE FISCALIZADA POR SATÉLITE — RADAR NISAR]: Nosso sistema cruza as poligonais da ANM e USGS com o radar de abertura sintética NASA-ISRO NISAR (precisão de centímetros) e dados hídricos NASA POWER para auditar barragens, proteger mananciais e garantir extração 100% sustentável (ESG).'
    };
    setRespostaIa(mapa[id]);
  };

  return (
    <div className="space-y-6">
      {/* HERO BANNER NIOBIUM & GOLD */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#071124] via-[#102347] to-[#261E0A] border border-amber-400/40 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase bg-amber-400 text-slate-950">
                💎 PILAR 11 &amp; DERIVADO #05 DO NASA STACK
              </span>
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                NASA EMIT (285 Bandas ISS) + USGS + ANM (+485,4%) + RMIS UE + Lanthanides.io
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Monitoramento Global de Terras Raras, Nióbio &amp; Desenvolvimento Humano
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Plataforma inédita no mundo que une espectroscopia orbital da NASA (<strong>EMITL2BMIN</strong> e radar{' '}
              <strong>NISAR</strong>) às 5 maiores bases públicas de minerais críticos a <strong>custo R$ 0,00</strong>,
              orquestrada pela IA Multi-Agente <strong>MVP29 Neural Core</strong> e pelo{' '}
              <strong>Sistema Operacional MVP (MVP-OS)</strong>.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 min-w-[260px]">
            <div className="bg-slate-950/80 border border-amber-400/40 rounded-2xl p-3.5">
              <div className="text-[10px] uppercase font-bold text-slate-400">Líder na Crosta</div>
              <div className="text-lg font-extrabold text-amber-300">Cério (60–68 ppm)</div>
              <div className="text-[11px] text-emerald-400">+Abundante que o Cobre</div>
            </div>
            <div className="bg-slate-950/80 border border-cyan-400/40 rounded-2xl p-3.5">
              <div className="text-[10px] uppercase font-bold text-slate-400">Salto Pesquisa Brasil</div>
              <div className="text-lg font-extrabold text-cyan-300">+485,4% (ANM)</div>
              <div className="text-[11px] text-amber-300">+90% do Nióbio Mundial</div>
            </div>
          </div>
        </div>

        {/* SUB-NAVEGAÇÃO */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-700/60">
          <button
            onClick={() => setSubAba('minerais')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
              subAba === 'minerais'
                ? 'bg-amber-400 text-slate-950 shadow-lg'
                : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 border border-slate-700'
            }`}
          >
            <Gem className="w-4 h-4" />
            1. Química &amp; Mapa Global (Ce, Nd, La, Nb, Bastnasita &amp; Monazita)
          </button>

          <button
            onClick={() => setSubAba('apis_mcp')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
              subAba === 'apis_mcp'
                ? 'bg-cyan-400 text-slate-950 shadow-lg'
                : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 border border-slate-700'
            }`}
          >
            <Database className="w-4 h-4" />
            2. APIs &amp; MCPs 100% Gratuitos (NASA EMIT + USGS + ANM + RMIS)
          </button>

          <button
            onClick={() => setSubAba('derivados_humanos')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
              subAba === 'derivados_humanos'
                ? 'bg-emerald-400 text-slate-950 shadow-lg'
                : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 border border-slate-700'
            }`}
          >
            <HeartPulse className="w-4 h-4" />
            3. Os 5 Produtos Derivados p/ o Desenvolvimento Humano
          </button>

          <button
            onClick={() => setSubAba('mvp_os_linux')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
              subAba === 'mvp_os_linux'
                ? 'bg-purple-400 text-slate-950 shadow-lg'
                : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 border border-slate-700'
            }`}
          >
            <Cpu className="w-4 h-4" />
            4. Arquitetura MVP-OS Global (Linux Kernel vs. Windows + 30 Literaturas)
          </button>
        </div>
      </div>

      {/* CONSOLE INTERATIVO DE IA */}
      <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/30 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Simulador Ao Vivo p/ Banca da NASA — IA Multi-Agente (MVP29 Neural Core)
          </span>
          <span className="text-[11px] font-mono text-emerald-400">Latência &lt; 31s • Zero Fake News</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-950 border-l-4 border-amber-400 text-sm text-slate-200 leading-relaxed mb-3">
          {respostaIa}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => simularConsultaIa(1)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-400/15 hover:bg-amber-400/30 text-amber-300 border border-amber-400/40 cursor-pointer"
          >
            🛰️ Como a NASA detecta Terras Raras do Espaço (EMIT)?
          </button>
          <button
            onClick={() => simularConsultaIa(2)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-400/15 hover:bg-cyan-400/30 text-cyan-300 border border-cyan-400/40 cursor-pointer"
          >
            🇧🇷 Reservas do Brasil (ANM +485,4% &amp; Nióbio)
          </button>
          <button
            onClick={() => simularConsultaIa(3)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-400/15 hover:bg-emerald-400/30 text-emerald-300 border border-emerald-400/40 cursor-pointer"
          >
            🏥 Função na Humanidade (Cério, Neodímio e Lantânio)
          </button>
          <button
            onClick={() => simularConsultaIa(4)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-purple-400/15 hover:bg-purple-400/30 text-purple-300 border border-purple-400/40 cursor-pointer"
          >
            🛡️ Fiscalização Ambiental ESG via Radar NISAR
          </button>
        </div>
      </div>

      {/* SUB-ABA 1: MINERAIS E MAPA */}
      {subAba === 'minerais' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-slate-900/90 border border-amber-400/40 p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-black text-amber-300">Ce • Cério (Nº 58)</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-400/20 text-amber-300">
                  60–68 ppm (#1)
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                <strong>25º elemento mais abundante da crosta terrestre</strong> (mais comum que o cobre!). Compõe até
                metade das terras raras nos depósitos. Vital para <strong>catalisadores automotivos</strong> (ar limpo),
                polimento de lentes espaciais/médicas e ligas de alta temperatura.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/40 p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-black text-cyan-300">Nd • Neodímio (Nº 60)</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-cyan-400/20 text-cyan-300">
                  ~38–41 ppm (#2)
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Concentração próxima ao zinco e chumbo. Cria os <strong>superímãs permanentes (NdFeB)</strong> que
                movem <strong>turbinas eólicas, veículos elétricos, aparelhos de Ressonância Magnética</strong> em
                hospitais, robôs e satélites da NASA.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/90 border border-emerald-400/40 p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-black text-emerald-300">La • Lantânio (Nº 57)</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-400/20 text-emerald-300">
                  ~34–39 ppm (#3)
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Essencial para <strong>lentes ópticas de satélites e telescópios</strong>, baterias recarregáveis de
                alta durabilidade, estocagem de hidrogênio verde e sistemas de filtragem avançada de água potável.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/90 border border-purple-400/40 p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-black text-purple-300">Bastnasita, Monazita &amp; Nb</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-purple-400/20 text-purple-300">
                  250+ Minerais
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                A <strong>Bastnasita</strong> (fluorocarbonato) e a <strong>Monazita</strong> (fosfato), junto às
                argilas iônicas, são os portadores comerciais líderes. E o <strong>Brasil</strong> soma a isso{' '}
                <strong>~90% das reservas mundiais de Nióbio (Nb)</strong>!
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 overflow-x-auto">
            <h3 className="text-sm font-extrabold text-amber-300 uppercase mb-3">
              🗺️ Mapa Global de Polos Monitorados Gratuitamente (NASA EMIT + USGS + ANM + RMIS)
            </h3>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-700 text-amber-300 uppercase">
                  <th className="py-2.5 px-3">Polo / País</th>
                  <th className="py-2.5 px-3">Minerais Portadores</th>
                  <th className="py-2.5 px-3">Elementos Principais</th>
                  <th className="py-2.5 px-3">Sensor Orbital NASA</th>
                  <th className="py-2.5 px-3">Relevância p/ Humanidade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                <tr>
                  <td className="py-2.5 px-3 font-bold text-white">🇧🇷 Araxá (MG) &amp; Catalão (GO) — Brasil</td>
                  <td className="py-2.5 px-3">Pirocloro, Monazita &amp; Bastnasita</td>
                  <td className="py-2.5 px-3 font-mono text-amber-300">Nb, Ce, La, Nd, Pr</td>
                  <td className="py-2.5 px-3 font-mono text-cyan-300">EMITL2BMIN + NISAR</td>
                  <td className="py-2.5 px-3">Liderança mundial em superligas aeroespaciais e transição verde.</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-white">🇧🇷 Serra Verde / Minaçu (GO) &amp; Poços de Caldas (MG)</td>
                  <td className="py-2.5 px-3">Argilas Iônicas Adsorvidas</td>
                  <td className="py-2.5 px-3 font-mono text-amber-300">Nd, Pr, Dy, Tb</td>
                  <td className="py-2.5 px-3 font-mono text-cyan-300">NASA POWER + Landsat 9</td>
                  <td className="py-2.5 px-3">Terras raras pesadas e magnéticas fora do eixo asiático.</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-white">🇺🇸 Mountain Pass (Califórnia — EUA)</td>
                  <td className="py-2.5 px-3">Bastnasita (Fluorocarbonato)</td>
                  <td className="py-2.5 px-3 font-mono text-amber-300">Ce (49%), La (33%), Nd (12%)</td>
                  <td className="py-2.5 px-3 font-mono text-cyan-300">NASA EMIT + USGS GEMx</td>
                  <td className="py-2.5 px-3">Sítio oficial de calibração hiperespectral NASA JPL &amp; USGS.</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-white">🇨🇳 Bayan Obo &amp; Jiangxi (China)</td>
                  <td className="py-2.5 px-3">Bastnasita, Monazita &amp; Argilas</td>
                  <td className="py-2.5 px-3 font-mono text-amber-300">Todos os 17 ETR</td>
                  <td className="py-2.5 px-3 font-mono text-cyan-300">TERRA ASTER + CMR</td>
                  <td className="py-2.5 px-3">Principal centro produtivo e de refino global atual.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-ABA 2: APIS E MCPS */}
      {subAba === 'apis_mcp' && (
        <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/30 p-5 overflow-x-auto">
          <h3 className="text-sm font-extrabold text-cyan-300 uppercase mb-3">
            🔌 As 6 Fontes de Dados Abertos e Gratuitos Integradas via REST &amp; MCP no NASA STACK
          </h3>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-700 text-cyan-300 uppercase">
                <th className="py-2.5 px-3">Órgão / Repositório</th>
                <th className="py-2.5 px-3">Endpoint / Portal Público (R$ 0,00)</th>
                <th className="py-2.5 px-3">Conector MCP (MVP-OS)</th>
                <th className="py-2.5 px-3">Dado Auditado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              <tr>
                <td className="py-2.5 px-3 font-bold text-white">1. NASA EMIT (ISS)</td>
                <td className="py-2.5 px-3 font-mono text-cyan-300">cmr.earthdata.nasa.gov/search/granules.json?short_name=EMITL2BMIN</td>
                <td className="py-2.5 px-3 font-mono text-amber-300">mcp_nasa_emit_minerals</td>
                <td className="py-2.5 px-3">285 bandas espectrais identificando minerais da superfície da Terra.</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-white">2. USGS (EUA)</td>
                <td className="py-2.5 px-3 font-mono text-cyan-300">usgs.gov/data/global-rare-earth-element-occurrence-database</td>
                <td className="py-2.5 px-3 font-mono text-amber-300">mcp_usgs_ree_global</td>
                <td className="py-2.5 px-3">Base GIS global de ocorrências, mineralogia e estatísticas anuais.</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-white">3. ANM (Brasil)</td>
                <td className="py-2.5 px-3 font-mono text-cyan-300">gov.br/anm — Portal de Minerais Críticos e Estratégicos</td>
                <td className="py-2.5 px-3 font-mono text-amber-300">mcp_anm_minerais_criticos</td>
                <td className="py-2.5 px-3">Processos minerários no Brasil (+485,4% entre 2021 e 2025) e reservas.</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-white">4. Comissão Europeia (RMIS)</td>
                <td className="py-2.5 px-3 font-mono text-cyan-300">rmis.jrc.ec.europa.eu/rmp/Rare%20Earth%20Elements</td>
                <td className="py-2.5 px-3 font-mono text-amber-300">mcp_eu_rmis_criticality</td>
                <td className="py-2.5 px-3">Cadeia de suprimento global, refino e reciclagem de terras raras.</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-white">5. Lanthanides.io &amp; MDPI</td>
                <td className="py-2.5 px-3 font-mono text-cyan-300">lanthanides.io/data/ (CSV/JSON) + ScienceBase + MDPI</td>
                <td className="py-2.5 px-3 font-mono text-amber-300">mcp_lanthanides_market</td>
                <td className="py-2.5 px-3">Preços históricos de óxidos, avisos regulatórios e amostras geoquímicas.</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* SUB-ABA 3: OS 5 PRODUTOS DERIVADOS */}
      {subAba === 'derivados_humanos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-slate-900/90 border border-amber-400/50 p-5">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-400 text-slate-950">
              DERIVADO #01 (NOVO DESTAQUE!)
            </span>
            <h4 className="text-base font-extrabold text-white mt-2">
              💎 NASA Rare Earths &amp; Niobium Shield (`PROD-002-REE`)
            </h4>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Mapeamento orbital e governança ESG de Cério, Neodímio, Lantânio e Nióbio para transição energética,
              equipamentos hospitalares de Ressonância Magnética e soberania mineral.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/40 p-5">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-400 text-slate-950">
              DERIVADO #02
            </span>
            <h4 className="text-base font-extrabold text-white mt-2">
              🌧️ GovClimate Defesa Civil 4.0 (`PROD-005`)
            </h4>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Cruza radar centimétrico de encostas (`NISAR`) com previsão de chuvas extremas (`SERVIR / NASA POWER`)
              para salvar famílias antes de deslizamentos e enchentes.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-emerald-400/40 p-5">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-400 text-slate-950">
              DERIVADO #03
            </span>
            <h4 className="text-base font-extrabold text-white mt-2">
              🌱 AgroSpace ESG &amp; Segurança Alimentar (`PROD-007`)
            </h4>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Umidade do solo, balanço hídrico e radiação solar por satélite para pequenos e médios agricultores,
              economizando até 40% de água na irrigação.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-purple-400/40 p-5">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-purple-400 text-slate-950">
              DERIVADO #04
            </span>
            <h4 className="text-base font-extrabold text-white mt-2">
              🚀 NASA Space &amp; AI Arena 8.500 m² (`PROD-004`)
            </h4>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Experiência imersiva Phygital para excursões escolares nos 8.500 m² de Sorocaba, unindo ciência espacial,
              Globo 3D e educação climática.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-pink-400/40 p-5">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-pink-400 text-slate-950">
              DERIVADO #05
            </span>
            <h4 className="text-base font-extrabold text-white mt-2">
              🧬 BioSpace Human Performance (`ISS + PROD-003 SSEH`)
            </h4>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Conecta os estudos médicos de microgravidade da Estação Espacial Internacional (`ISS GeneLab`) com a
              Biometria 3D de jovens atletas (`Smart Sports Hub`).
            </p>
          </div>
        </div>
      )}

      {/* SUB-ABA 4: MVP-OS LINUX VS WINDOWS */}
      {subAba === 'mvp_os_linux' && (
        <div className="rounded-2xl bg-slate-900/90 border border-purple-500/30 p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-purple-300 uppercase">
            💻 Arquitetura Global `O Sistema Operacional MVP (MVP-OS)`: Da Camada Cloud à Distribuição Linux Soberana
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="font-extrabold text-amber-300 mb-1">1. Camada Cognitiva Web/Cloud (Hoje)</div>
              Roda sobre Windows, Linux, macOS e Mobile. Orquestra os 5 Conselhos Executivos, os produtos B2B/B2G e as
              Chaminés Multi-Agentes com <strong>87,4% de economia de tokens</strong> e resposta em <strong>~31s</strong>.
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="font-extrabold text-cyan-300 mb-1">2. Híbrido Windows + Linux WSL2 / Containers</div>
              Conforto executivo do Windows na ponta + segurança militar do Kernel Linux nos nossos servidores Cloud e
              bancos PostgreSQL com isolamento Row-Level Security (RLS).
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="font-extrabold text-emerald-300 mb-1">3. `MVP-OS Linux Distro` (Escala Global)</div>
              Seguindo a estratégia do Google (Android/ChromeOS) e da SpaceX/NASA: usamos o Kernel Linux aberto +
              Escudo de 10 Camadas + IA Local `MVP29 Neural Core` para criar o nosso próprio Sistema Operacional!
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
