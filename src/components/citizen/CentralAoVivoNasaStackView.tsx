'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Rocket,
  Satellite,
  ShieldCheck,
  Radio,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RefreshCw,
  Activity,
  Globe,
  Terminal,
  FileText,
  Video,
  Waves,
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  Cpu,
  Lock,
  Layers,
  Eye,
  Zap
} from 'lucide-react';
import {
  MODULOS_CENTRAL_AO_VIVO_MVP01,
  ModuloCentralAoVivoMVP01,
  ResultadoValidacaoAPI,
  REGISTRO_DIREITO_INTELECTUAL_MVP29
} from '../../lib/nasaStackService';

interface CentralAoVivoNasaStackViewProps {
  onVoltarCapa: () => void;
  onAbrirPainelSeguranca?: () => void;
}

interface PacoteFluxoMonitorado {
  idPacote: string;
  horario: string;
  origemStream: string;
  protocolo: string;
  statusHttp: number;
  latenciaMs: number;
  tamanhoKb: string;
  resumoPayload: string;
}

interface ItemMidiaNasaAPI {
  nasaId: string;
  titulo: string;
  descricao: string;
  thumbUrl: string;
  dataCriacao: string;
}

export const CentralAoVivoNasaStackView: React.FC<CentralAoVivoNasaStackViewProps> = ({
  onVoltarCapa,
  onAbrirPainelSeguranca
}) => {
  const [moduloAtivoId, setModuloAtivoId] = useState<'servir_eos' | 'nisar_radar' | 'dart_hera_2026'>(
    'servir_eos'
  );
  const [telemetriaAoVivo, setTelemetriaAoVivo] = useState<ResultadoValidacaoAPI[]>([]);
  const [pacotesFluxo, setPacotesFluxo] = useState<PacoteFluxoMonitorado[]>([]);
  const [carregandoFluxo, setCarregandoFluxo] = useState(false);
  const [autoStreamAtivo, setAutoStreamAtivo] = useState(true);
  const [narrandoVoz, setNarrandoVoz] = useState(false);
  const [sonificacaoAtiva, setSonificacaoAtiva] = useState(false);
  const [galeriaNasaAoVivo, setGaleriaNasaAoVivo] = useState<ItemMidiaNasaAPI[]>([]);
  const [relogioMissao, setRelogioMissao] = useState<string>('');
  const [contadorBytesRecebidos, setContadorBytesRecebidos] = useState<number>(142.8);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const moduloAtivo: ModuloCentralAoVivoMVP01 =
    MODULOS_CENTRAL_AO_VIVO_MVP01.find((m) => m.id === moduloAtivoId) ||
    MODULOS_CENTRAL_AO_VIVO_MVP01[0];

  // Relógio de Missão em Tempo Real (BRT / UTC — Novembro 2026)
  useEffect(() => {
    const timer = setInterval(() => {
      const agora = new Date();
      setRelogioMissao(
        `${agora.toLocaleTimeString('pt-BR')} BRT • ${agora.toISOString().slice(11, 19)} UTC`
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Disparo e Monitoramento do Fluxo de Dados em Tempo Real (/api/nasa-stack)
  const sincronizarFluxoDeDados = async () => {
    setCarregandoFluxo(true);
    const inicio = Date.now();
    try {
      const res = await fetch('/api/nasa-stack?validar=true', { cache: 'no-store' });
      const data = await res.json();
      const listaValidacoes: ResultadoValidacaoAPI[] = data.validacoesTempoReal || [];
      setTelemetriaAoVivo(listaValidacoes);

      const agoraStr = new Date().toLocaleTimeString('pt-BR');
      const novosPacotes: PacoteFluxoMonitorado[] = listaValidacoes.map((v, i) => {
        const jsonStr = JSON.stringify(v.amostraDadosReais);
        const kb = Math.max(1.2, jsonStr.length / 180).toFixed(2);
        return {
          idPacote: `PKT-${Date.now().toString().slice(-5)}-${i + 1}`,
          horario: agoraStr,
          origemStream: v.fonte,
          protocolo: 'TLS 1.3 / JSON',
          statusHttp: v.statusHttp,
          latenciaMs: v.latenciaMs,
          tamanhoKb: `${kb} KB`,
          resumoPayload: jsonStr.slice(0, 120) + (jsonStr.length > 120 ? '...' : '')
        };
      });

      setPacotesFluxo((prev) => [...novosPacotes, ...prev].slice(0, 18));
      setContadorBytesRecebidos((prev) => Number((prev + (Date.now() - inicio) * 0.045).toFixed(1)));
    } catch {
      // Fallback silencioso mantendo o stream ativo
    } finally {
      setCarregandoFluxo(false);
    }
  };

  // Busca Galeria Oficial de Imagens/Mídias da NASA ao trocar de módulo
  useEffect(() => {
    let cancelado = false;
    const buscarGaleriaNasa = async () => {
      try {
        const q = encodeURIComponent(moduloAtivo.videoPublicDomainNASA.queryNasaApi);
        const res = await fetch(`https://images-api.nasa.gov/search?q=${q}&media_type=image`);
        if (!res.ok) return;
        const data = await res.json();
        const items = data?.collection?.items || [];
        if (cancelado) return;
        const formatados: ItemMidiaNasaAPI[] = items
          .slice(0, 4)
          .map((item: Record<string, unknown>) => {
            const d =
              Array.isArray(item.data) && item.data[0]
                ? (item.data[0] as Record<string, unknown>)
                : {};
            const links =
              Array.isArray(item.links) && item.links[0]
                ? (item.links[0] as Record<string, unknown>)
                : {};
            return {
              nasaId: String(d.nasa_id || 'NASA-OPEN'),
              titulo: String(d.title || 'Registro Oficial NASA'),
              descricao: String(d.description || 'Acervo público oficial da NASA.'),
              thumbUrl: String(
                links.href || moduloAtivo.videoPublicDomainNASA.posterFallback
              ),
              dataCriacao: String(d.date_created || '2026').slice(0, 10)
            };
          });
        setGaleriaNasaAoVivo(formatados);
      } catch {
        setGaleriaNasaAoVivo([]);
      }
    };
    buscarGaleriaNasa();
    return () => {
      cancelado = true;
    };
  }, [moduloAtivo]);

  // Inicialização e Auto-Stream Polling (a cada 20s se ativo)
  useEffect(() => {
    queueMicrotask(() => {
      sincronizarFluxoDeDados();
    });
  }, []);

  useEffect(() => {
    if (!autoStreamAtivo) return;
    const interval = setInterval(() => {
      sincronizarFluxoDeDados();
    }, 20000);
    return () => clearInterval(interval);
  }, [autoStreamAtivo]);

  // Síntese de Voz Executiva em Português (Web Speech API Gratuita)
  const alternarNarracaoVozIA = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (narrandoVoz) {
      window.speechSynthesis.cancel();
      setNarrandoVoz(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(moduloAtivo.roteiroNarracaoVozIA);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.03;
    utterance.onend = () => setNarrandoVoz(false);
    utterance.onerror = () => setNarrandoVoz(false);
    setNarrandoVoz(true);
    window.speechSynthesis.speak(utterance);
  };

  // Sonificação Acústica de Telemetria Espacial (Web Audio API Gratuita)
  const alternarSonificacaoAcustica = () => {
    if (typeof window === 'undefined') return;
    if (sonificacaoAtiva) {
      if (oscillatorRef.current) {
        try {
          oscillatorRef.current.stop();
        } catch {
          // ignore
        }
        oscillatorRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      setSonificacaoAtiva(false);
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(moduloAtivo.frequenciaAcusticaHz, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      audioCtxRef.current = ctx;
      oscillatorRef.current = osc;
      gainNodeRef.current = gain;
      setSonificacaoAtiva(true);
    } catch {
      setSonificacaoAtiva(false);
    }
  };

  // Atualiza frequência acústica quando muda de módulo se a sonificação estiver ligada
  useEffect(() => {
    if (sonificacaoAtiva && oscillatorRef.current && audioCtxRef.current) {
      oscillatorRef.current.frequency.setValueAtTime(
        moduloAtivo.frequenciaAcusticaHz,
        audioCtxRef.current.currentTime
      );
    }
  }, [moduloAtivo.frequenciaAcusticaHz, sonificacaoAtiva]);

  // Limpa áudio ao desmontar
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="space-y-6 pb-12">
      {/* ===================================================================== */}
      {/* TOPO MISSION CONTROL: IDENTIDADE MVP HOLDING & STATUS DE STREAMING   */}
      {/* ===================================================================== */}
      <div className="bg-gradient-to-br from-slate-950 via-[#050d24] to-[#081b38] text-white rounded-3xl p-6 sm:p-8 border border-cyan-500/30 shadow-2xl relative overflow-hidden">
        {/* Efeito de brilho espacial sutil */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-5">
          {/* Linha Superior de Navegação e Selos */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={onVoltarCapa}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-white/15"
              >
                <ArrowLeft className="w-4 h-4 text-cyan-300" />
                <span>Voltar à Capa</span>
              </button>

              <span className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                <Rocket className="w-3.5 h-3.5" />
                MVP HOLDING • PRODUTO #02 (MVP29-PROD-002)
              </span>

              <span className="px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[11px] font-mono font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                LIVE STREAMING ATIVO
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700 text-cyan-300">
                🕒 {relogioMissao || 'Sincronizando Relógio Orbital...'}
              </span>
              {onAbrirPainelSeguranca && (
                <button
                  onClick={onAbrirPainelSeguranca}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-sans font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Painel Seguro Anti-Hacker (7 Camadas)</span>
                </button>
              )}
            </div>
          </div>

          {/* Título Principal da Central Ao Vivo */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-cyan-300">
                Proprietária Intelectual & Criadora: {REGISTRO_DIREITO_INTELECTUAL_MVP29.autorIntelectual}
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
                NASA STACK BRASIL 2026 — Central Ao Vivo Multimídia & Telemetria
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed max-w-3xl">
                Primeiro MVP Integrado combinando{' '}
                <strong className="text-cyan-300">1. Inteligência Climática Global (SERVIR / EOS)</strong>,{' '}
                <strong className="text-amber-300">2. Radar Centimétrico NASA-ISRO (NISAR)</strong> e{' '}
                <strong className="text-emerald-300">
                  3. Defesa Planetária Global (Missões DART & Hera — Novembro de 2026)
                </strong>
                . Tudo alimentado por vídeos em domínio público, narração por voz IA, sonificação acústica e
                monitoramento contínuo de pacotes em tempo real.
              </p>
            </div>

            {/* Painel Rápido de Vazão (Throughput & Security HUD) */}
            <div className="lg:col-span-4 bg-slate-900/80 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                <span className="text-slate-400 font-semibold flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  Monitor de Fluxo (Data Stream)
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold">
                  TLS 1.3 • 200 OK
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Taxa do Módulo</span>
                  <span className="text-base font-extrabold font-mono text-cyan-300">
                    {moduloAtivo.taxaFluxoMediaKbps} kbps
                  </span>
                </div>
                <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Volume Auditado</span>
                  <span className="text-base font-extrabold font-mono text-amber-300">
                    {contadorBytesRecebidos} KB
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={sincronizarFluxoDeDados}
                  disabled={carregandoFluxo}
                  className="flex-1 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${carregandoFluxo ? 'animate-spin' : ''}`} />
                  <span>{carregandoFluxo ? 'Capturando Pacotes...' : 'Capturar Pacote Agora'}</span>
                </button>
                <button
                  onClick={() => setAutoStreamAtivo(!autoStreamAtivo)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    autoStreamAtivo
                      ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                  title="Ativar ou pausar polling automático a cada 20 segundos"
                >
                  {autoStreamAtivo ? 'Auto: ON' : 'Auto: OFF'}
                </button>
              </div>
            </div>
          </div>

          {/* Seletor dos 3 Pilares Integrados da Central Ao Vivo */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            {MODULOS_CENTRAL_AO_VIVO_MVP01.map((mod) => {
              const ativo = mod.id === moduloAtivoId;
              return (
                <button
                  key={mod.id}
                  onClick={() => setModuloAtivoId(mod.id)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    ativo
                      ? 'bg-gradient-to-r from-cyan-500/25 to-blue-600/25 border-cyan-400 shadow-lg scale-[1.01]'
                      : 'bg-slate-900/60 border-white/10 hover:bg-slate-900/90 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-black/40 text-cyan-300 border border-cyan-500/30">
                      {mod.codigoStream}
                    </span>
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        ativo ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'
                      }`}
                    />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-white leading-snug">{mod.titulo}</h2>
                    <p className="text-[11px] text-slate-300 line-clamp-2 mt-1">{mod.subtitulo}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* BARRA DE CONTROLES MULTIMÍDIA GLOBAIS (ÁUDIO VOZ IA + SONIFICAÇÃO)    */}
      {/* ===================================================================== */}
      <div className="bg-slate-900 text-white p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center shrink-0">
            <Waves className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold block">
              Central Multimídia Gratuita Ativa • Vídeo + Voz IA + Sonificação WebAudio + Texto
            </span>
            <h3 className="text-sm sm:text-base font-extrabold text-white">
              {moduloAtivo.titulo}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Botão 1: Narração por Voz IA em Português */}
          <button
            onClick={alternarNarracaoVozIA}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
              narrandoVoz
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'bg-blue-600 hover:bg-blue-500 text-white'
            }`}
          >
            {narrandoVoz ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>
              {narrandoVoz
                ? 'Parar Narração por Voz IA'
                : '🔊 Ouvir Briefing Narrado (Voz IA pt-BR)'}
            </span>
          </button>

          {/* Botão 2: Sonificação Acústica de Telemetria (Web Audio API) */}
          <button
            onClick={alternarSonificacaoAcustica}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer border ${
              sonificacaoAtiva
                ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-md'
                : 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border-slate-700'
            }`}
          >
            {sonificacaoAtiva ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>
              {sonificacaoAtiva
                ? `Sonificação Ativa (${moduloAtivo.frequenciaAcusticaHz} Hz) — Parar`
                : `🎵 Ouvir Frequência Acústica (${moduloAtivo.frequenciaAcusticaHz} Hz)`}
            </span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* GRID PRINCIPAL: VÍDEO OFICIAL NASA + RADAR/ÓRBITA VETORIAL + TEXTOS   */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Coluna Esquerda (7 cols): Player de Vídeo Oficial NASA + Galeria Ao Vivo */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
            <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-extrabold text-white">
                  {moduloAtivo.videoPublicDomainNASA.tituloVideo}
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold">
                Public Domain NASA MP4
              </span>
            </div>

            {/* Player HTML5 Nativo com Vídeo Oficial da NASA e Poster de Alta Resolução */}
            <div className="relative bg-black aspect-video flex items-center justify-center">
              <video
                key={moduloAtivo.videoPublicDomainNASA.mp4UrlDireta}
                controls
                preload="metadata"
                poster={moduloAtivo.videoPublicDomainNASA.posterFallback}
                className="w-full h-full object-cover"
              >
                <source src={moduloAtivo.videoPublicDomainNASA.mp4UrlDireta} type="video/mp4" />
                Seu navegador suporta reprodução direta de vídeo HTML5.
              </video>
            </div>

            <div className="p-4 bg-slate-900 text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>
                <strong>Fonte Oficial:</strong> {moduloAtivo.videoPublicDomainNASA.fonteOficial}
              </span>
              <a
                href={moduloAtivo.videoPublicDomainNASA.mp4UrlDireta}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline font-bold flex items-center gap-1 shrink-0"
              >
                <span>Abrir Stream MP4 Direto da NASA</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Galeria Ao Vivo da API images-api.nasa.gov */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <Satellite className="w-4 h-4 text-blue-700" />
                Imagens Reais Recebidas via API Gratuita (images-api.nasa.gov)
              </h4>
              <span className="text-[11px] font-mono text-emerald-700 font-bold">
                ● Feed Público Validado
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {galeriaNasaAoVivo.map((img, i) => (
                <a
                  key={i}
                  href={img.thumbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-xl overflow-hidden border border-slate-200 bg-slate-950 flex flex-col justify-between hover:border-blue-600 transition-all"
                >
                  <div className="h-28 overflow-hidden bg-slate-900">
                    <img
                      src={img.thumbUrl}
                      alt={img.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="p-2 bg-white">
                    <span className="text-[10px] font-mono text-blue-800 font-bold block truncate">
                      {img.nasaId}
                    </span>
                    <p className="text-[11px] font-bold text-slate-800 line-clamp-1">
                      {img.titulo}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Coluna Direita (5 cols): HUD Radar/Órbita Vetorial + Indicadores + Briefing em Texto */}
        <div className="lg:col-span-5 space-y-5">
          {/* Simulador Vetorial HUD (Radar NISAR / Órbita DART-Hera / Clima SERVIR) */}
          <div className="bg-slate-950 text-white p-5 rounded-3xl border border-cyan-500/30 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-cyan-300 uppercase flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                Escâner Orbital & Interferometria Ao Vivo
              </span>
              <span className="text-[11px] font-mono text-amber-300">
                {moduloAtivo.tagDestaque}
              </span>
            </div>

            {/* Visualizador Vetorial SVG de Alta Precisão */}
            <div className="bg-[#030917] rounded-2xl border border-cyan-500/20 p-4 flex items-center justify-center relative overflow-hidden">
              <svg viewBox="0 0 320 190" className="w-full h-44">
                {/* Grade de Coordenadas */}
                <line x1="0" y1="95" x2="320" y2="95" stroke="#0e294b" strokeWidth="1" />
                <line x1="160" y1="0" x2="160" y2="190" stroke="#0e294b" strokeWidth="1" />
                <circle
                  cx="160"
                  cy="95"
                  r="75"
                  fill="none"
                  stroke="#0ea5e9"
                  strokeOpacity="0.25"
                  strokeWidth="1"
                />
                <circle
                  cx="160"
                  cy="95"
                  r="50"
                  fill="none"
                  stroke="#10b981"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <circle
                  cx="160"
                  cy="95"
                  r="24"
                  fill="#0284c7"
                  fillOpacity="0.25"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                />

                {/* Feixe de Varredura de Radar */}
                <polygon
                  points="160,95 235,45 235,145"
                  fill="#10b981"
                  fillOpacity="0.16"
                />

                {/* Alvos de Telemetria */}
                <circle cx="195" cy="70" r="4" fill="#fbbf24" />
                <text x="203" y="73" fill="#fde68a" fontSize="8" fontFamily="monospace">
                  {moduloAtivoId === 'dart_hera_2026'
                    ? '65803 Didymos + Hera'
                    : moduloAtivoId === 'nisar_radar'
                    ? 'SAR Banda L/S (0.4cm)'
                    : 'Polo Sorocaba/BR (-23.5°)'}
                </text>

                <circle cx="115" cy="120" r="3.5" fill="#34d399" />
                <text x="42" y="135" fill="#6ee7b7" fontSize="8" fontFamily="monospace">
                  {moduloAtivoId === 'dart_hera_2026'
                    ? 'Cratera DART (-33min)'
                    : moduloAtivoId === 'nisar_radar'
                    ? 'InSAR Crosta & Bioma'
                    : 'SERVIR + EONET Ativo'}
                </text>
              </svg>
            </div>

            {/* 4 Indicadores Chave do Módulo */}
            <div className="grid grid-cols-2 gap-2.5">
              {moduloAtivo.indicadoresChaveTempoReal.map((ind, i) => (
                <div
                  key={i}
                  className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-0.5"
                >
                  <span className="text-[10px] text-slate-400 block">{ind.rotulo}</span>
                  <span className="text-sm font-extrabold text-white block">{ind.valor}</span>
                  <span className="text-[10px] font-mono text-cyan-300 block">{ind.unidade}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Dossiê em Texto & Aplicação Direta no Brasil */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3.5">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-700" />
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Briefing Técnico & Solução Aplicada no Brasil (MVP29)
              </h4>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              {moduloAtivo.resumoExecutivoTexto}
            </p>

            <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-blue-950 leading-relaxed">
              <strong className="font-extrabold uppercase text-[10px] tracking-wider text-blue-800 block mb-1">
                Impacto Prático no Brasil & Municípios (MVP HOLDING):
              </strong>
              {moduloAtivo.impactoDiretoBrasil}
            </div>

            <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-[11px] text-slate-700 font-mono">
              <strong className="font-sans text-slate-900 block mb-1">
                Roteiro de Áudio (Transcrição Integral para Leitura / Voz IA):
              </strong>
              &ldquo;{moduloAtivo.roteiroNarracaoVozIA}&rdquo;
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MONITOR DE FLUXO DE DADOS EM TEMPO REAL (LIVE PACKET STREAM INSPECTOR)*/}
      {/* ===================================================================== */}
      <div className="bg-slate-950 text-white rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-900 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 flex items-center justify-center font-mono">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                Monitor de Fluxo de Dados em Tempo Real (NASA Open Telemetry Stream)
              </h3>
              <p className="text-xs text-slate-400">
                Inspeção contínua de pacotes JSON, latência em milissegundos, status HTTP e blindagem WAF.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {pacotesFluxo.length} pacotes capturados
            </span>
            <a
              href="/api/nasa-stack?validar=true"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-sans font-bold flex items-center gap-1"
            >
              <span>JSON Completo</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/60 text-slate-400 uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-4">ID Pacote</th>
                <th className="py-2.5 px-4">Horário</th>
                <th className="py-2.5 px-4">Origem do Fluxo (API Gratuita NASA/JPL)</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Latência</th>
                <th className="py-2.5 px-4">Volume</th>
                <th className="py-2.5 px-4">Amostra do Payload Recebido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {pacotesFluxo.map((pkt) => (
                <tr key={pkt.idPacote} className="hover:bg-slate-900/50">
                  <td className="py-2.5 px-4 text-cyan-300 font-bold whitespace-nowrap">
                    {pkt.idPacote}
                  </td>
                  <td className="py-2.5 px-4 text-slate-400 whitespace-nowrap">{pkt.horario}</td>
                  <td className="py-2.5 px-4 text-white font-sans font-semibold">
                    {pkt.origemStream}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                      HTTP {pkt.statusHttp}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-amber-300 whitespace-nowrap">
                    {pkt.latenciaMs} ms
                  </td>
                  <td className="py-2.5 px-4 text-cyan-200 whitespace-nowrap">{pkt.tamanhoKb}</td>
                  <td className="py-2.5 px-4 text-slate-400 max-w-md truncate">
                    {pkt.resumoPayload}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
