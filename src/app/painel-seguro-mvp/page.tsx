'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PainelSegurancaNasaStackView } from '../../components/admin/PainelSegurancaNasaStackView';
import { ArrowLeft } from 'lucide-react';

export default function PainelSeguroMvpPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <Link
            href="/"
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 text-xs font-extrabold flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-amber-300" />
            <span>Voltar para a Central Ao Vivo (MVP29-PROD-002 — NASA STACK 2026)</span>
          </Link>
        </div>

        <PainelSegurancaNasaStackView
          perfilAtivo="Vereador"
          operadorNome="Marcus Vinicius Mattos de Pinho (MVP HOLDING)"
          onAbrirCentralAoVivo={() => {
            router.push('/');
          }}
        />
      </div>
    </div>
  );
}

