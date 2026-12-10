/**
 * MVP Core como tradutora dos cards (ordem do Comandante 10/12/2026).
 *
 * A faixa de IA de cada card manda os FATOS (as frases já ancoradas no dado real,
 * geradas por iaTicker.ts) para a MVP Core (Ollama local). A Core reescreve em uma
 * frase natural. Antes de ir para a tela, a frase passa pela trava D6 deste arquivo:
 * nenhum número fora dos fatos e nenhuma ressalva de "não é alerta oficial" perdida.
 * Se a Core estiver desligada ou reprovar na trava, a tela fica com as frases de regra.
 *
 * Arquivo autocontido (sem imports) para rodar direto no `node --test`.
 */

export const CORE_MAX_MENSAGENS = 6;
export const CORE_MAX_CHARS = 300;
const SAIDA_MIN = 12;
const SAIDA_MAX = 320;

const NUM_RE = /\d+(?:[.,]\d+)?/g;
const RESSALVA_RE = /não é (?:um )?alerta oficial|not an official alert/i;
const PREVISAO_RE = /previs|forecast|próxim|next \d/i;
// Sem \b antes de letra acentuada (em JS, "ú" não é caractere de palavra).
const PASSADO_RE = /(?:^|[\s(])(?:últim|passad|acumulou)|\blast \d|\bpast\b|\bprevious\b/i;

/** Valores numéricos de um texto; vírgula e ponto decimal valem o mesmo número. */
export function numerosDe(texto: string): number[] {
  return (texto.match(NUM_RE) ?? []).map((t) => Number.parseFloat(t.replace(',', '.')));
}

export interface ValidacaoCore {
  ok: boolean;
  motivo: string;
}

/** Trava D6: a frase da Core só passa se usar apenas números dos fatos e mantiver a ressalva de alerta. */
export function validarTraducaoCore(fatos: string[], saida: string): ValidacaoCore {
  const texto = saida.trim();
  if (texto.length < SAIDA_MIN) return { ok: false, motivo: 'saída vazia ou curta demais' };
  if (texto.length > SAIDA_MAX) return { ok: false, motivo: 'saída longa demais' };

  const permitidos = new Set(fatos.flatMap(numerosDe));
  const intrusos = numerosDe(texto).filter((n) => !permitidos.has(n));
  if (intrusos.length > 0) return { ok: false, motivo: `número fora dos fatos: ${intrusos.join(', ')}` };

  if (fatos.some((f) => RESSALVA_RE.test(f)) && !RESSALVA_RE.test(texto)) {
    return { ok: false, motivo: 'perdeu a ressalva "não é alerta oficial"' };
  }

  if (fatos.some((f) => PREVISAO_RE.test(f)) && PASSADO_RE.test(texto)) {
    return { ok: false, motivo: 'transformou previsão em passado' };
  }
  return { ok: true, motivo: 'ok' };
}

/** Limpa a resposta do modelo: aspas, markdown, rótulos e quebras de linha. */
export function limparSaidaCore(bruta: string): string {
  return bruta
    .replace(/\*\*|__|`/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
    .replace(/^(?:tradução|frase|resposta|translation|answer)\s*:\s*/i, '')
    .trim();
}

/** Mensagens de sistema e usuário para a Core: só os fatos, com a regra de não inventar. */
export function montarPedidoCore(fatos: string[], isEn: boolean): { system: string; user: string } {
  const system = isEn
    ? 'You are MVP Core, the AI of MVP HOLDING. Rewrite the facts below as ONE short sentence (max 30 words) in plain English for a non-expert. Use ONLY numbers that appear in the facts, written the same way. Do not add forecasts, causes, advice or any new number. If the facts say "not an official alert", keep that exact phrase. If the data is a model/forecast, say it is a forecast and never describe it as past. Answer with the sentence only.'
    : 'Você é a MVP Core, a IA da MVP HOLDING. Reescreva os fatos abaixo em UMA frase curta (no máximo 30 palavras) em português do Brasil, clara para quem não é especialista. Use SOMENTE números que aparecem nos fatos, escritos do mesmo jeito. Não acrescente previsão, causa, conselho nem número novo. Se os fatos disserem "não é alerta oficial", mantenha exatamente essa expressão. Se o dado for de modelo/previsão, diga que é previsão e nunca descreva como passado. Responda só com a frase.';
  const user = `${isEn ? 'Facts' : 'Fatos'}:\n${fatos.map((f) => `- ${f}`).join('\n')}`;
  return { system, user };
}

/** Valida o corpo do POST: só uma lista curta de textos curtos (camada 2 da defesa). */
export function normalizarEntradaCore(corpo: unknown): { mensagens: string[]; isEn: boolean } | null {
  if (!corpo || typeof corpo !== 'object') return null;
  const { mensagens, isEn } = corpo as { mensagens?: unknown; isEn?: unknown };
  if (!Array.isArray(mensagens)) return null;
  const limpas = mensagens
    .filter((m): m is string => typeof m === 'string')
    .map((m) => m.trim().slice(0, CORE_MAX_CHARS))
    .filter((m) => m.length > 0)
    .slice(0, CORE_MAX_MENSAGENS);
  if (limpas.length === 0) return null;
  return { mensagens: limpas, isEn: isEn === true };
}
