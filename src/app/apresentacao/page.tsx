import React from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText, Globe, Layers } from 'lucide-react';

export default function ApresentacaoInstitucionalPage() {
  return (
    <div className="min-h-screen bg-[#020611] text-white px-4 sm:px-8 py-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <Globe className="w-6 h-6 text-cyan-400" />
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300 block">
                MVP HOLDING • DOCUMENTAÇÃO INSTITUCIONAL
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-white">
                Acervo de Apresentação & Materiais Históricos (PROD-002)
              </h1>
            </div>
          </div>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar à Plataforma</span>
          </Link>
        </div>

        <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-6 space-y-4">
          <div className="flex items-center gap-2 text-amber-300 font-mono text-xs font-bold">
            <FileText className="w-4 h-4" />
            <span>SEPARAÇÃO ENTRE CAPA COMERCIAL E ACERVO DE APRESENTAÇÃO</span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Para manter a página inicial da plataforma 100% focada no público geral, clientes comerciais e
            análise de dados orbitais em tempo real, os roteiros de pitch e materiais de apresentação de banca
            foram movidos para esta subpágina e arquivados em formato <code className="text-cyan-300">.txt</code> no
            Sistema Operacional da MVP HOLDING.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <a
              href="/apresentacao-bilingue.html"
              className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center gap-3"
            >
              <Layers className="w-5 h-5 text-cyan-400 shrink-0" />
              <div>
                <strong className="block text-sm text-white">Deck Bilíngue (PT-BR / EN-US)</strong>
                <span className="text-xs text-slate-400">Versão HTML histórica preservada</span>
              </div>
            </a>
            <a
              href="/ppt-oficial.html"
              className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center gap-3"
            >
              <Layers className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <strong className="block text-sm text-white">Apresentação Oficial</strong>
                <span className="text-xs text-slate-400">Documento institucional completo</span>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
