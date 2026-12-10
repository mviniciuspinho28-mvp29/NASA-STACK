import { NextResponse } from 'next/server';
import {
  limparSaidaCore,
  montarPedidoCore,
  normalizarEntradaCore,
  validarTraducaoCore,
} from '@/lib/visual/mvpCoreTraducao';

/**
 * POST /api/mvp-core-traduz — a MVP Core (Ollama local) traduz os fatos de um card em uma frase.
 * Corpo: { mensagens: string[], isEn: boolean }.
 * Resposta: { motor: 'MVP_CORE_OLLAMA_LOCAL', texto } quando a Core respondeu e passou na trava D6;
 *           { motor: 'REGRAS_DETERMINISTICAS', motivo } quando não (a tela mantém as frases de regra).
 */

const OLLAMA_URL = 'http://127.0.0.1:11434/api/chat';
const MODELO = 'mvp-core';
const TIMEOUT_MS = 45_000;
const CACHE_TTL_MS = 15 * 60_000;
const FALHA_TTL_MS = 2 * 60_000;
const CACHE_MAX = 200;

type Resposta =
  | { motor: 'MVP_CORE_OLLAMA_LOCAL'; texto: string; modelo: string }
  | { motor: 'REGRAS_DETERMINISTICAS'; motivo: string };

const cache = new Map<string, { em: number; resp: Resposta }>();
// Fila única: o Ollama roda com 1 modelo carregado; pedidos em paralelo só pioram a latência.
let fila: Promise<unknown> = Promise.resolve();

function emFila<T>(tarefa: () => Promise<T>): Promise<T> {
  const proxima = fila.then(tarefa, tarefa);
  fila = proxima.catch(() => undefined);
  return proxima;
}

async function perguntarCore(fatos: string[], isEn: boolean): Promise<Resposta> {
  const { system, user } = montarPedidoCore(fatos, isEn);
  try {
    const res = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        model: MODELO,
        stream: false,
        options: { temperature: 0.1, num_predict: 90 },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    });
    if (!res.ok) return { motor: 'REGRAS_DETERMINISTICAS', motivo: `ollama HTTP ${res.status}` };
    const json = (await res.json()) as { message?: { content?: string } };
    const texto = limparSaidaCore(json?.message?.content ?? '');
    const trava = validarTraducaoCore(fatos, texto);
    if (!trava.ok) return { motor: 'REGRAS_DETERMINISTICAS', motivo: `trava D6: ${trava.motivo}` };
    return { motor: 'MVP_CORE_OLLAMA_LOCAL', texto, modelo: MODELO };
  } catch (e) {
    const nome = e instanceof Error ? e.name : 'erro';
    return {
      motor: 'REGRAS_DETERMINISTICAS',
      motivo: nome === 'TimeoutError' ? 'MVP Core demorou demais' : 'MVP Core desligada',
    };
  }
}

export async function POST(req: Request) {
  let corpo: unknown = null;
  try {
    corpo = await req.json();
  } catch {
    // corpo inválido cai no 400 abaixo
  }
  const entrada = normalizarEntradaCore(corpo);
  if (!entrada) {
    return NextResponse.json({ motor: 'REGRAS_DETERMINISTICAS', motivo: 'entrada inválida' }, { status: 400 });
  }

  const chave = `${entrada.isEn ? 'en' : 'pt'}|${entrada.mensagens.join('\n')}`;
  const guardado = cache.get(chave);
  const ttl = guardado?.resp.motor === 'MVP_CORE_OLLAMA_LOCAL' ? CACHE_TTL_MS : FALHA_TTL_MS;
  if (guardado && Date.now() - guardado.em < ttl) return NextResponse.json(guardado.resp);

  const resp = await emFila(() => perguntarCore(entrada.mensagens, entrada.isEn));
  // Sucesso fica 15 min; falha fica 2 min (não martela a Core desligada ou travada).
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string);
  cache.set(chave, { em: Date.now(), resp });
  return NextResponse.json(resp);
}
