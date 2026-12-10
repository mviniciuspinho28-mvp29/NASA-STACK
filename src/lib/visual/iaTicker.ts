/**
 * Faixa de IA por card (ordem do Comandante 10/12/2026): "a IA é a tradutora dos dados".
 *
 * Camada pura (D3): recebe o dado real que o card já mostra e devolve frases curtas,
 * em PT ou EN, para a faixa rolante da tela. É uma tradução determinística, ancorada
 * no dado (grounding): nenhuma frase traz número que não veio da fonte (D6). Sem dado,
 * a IA diz "não sei". Alerta nunca é apresentado como oficial.
 *
 * Arquivo autocontido (sem imports) para rodar direto no `node --test`.
 */

export type IaTickerTone = 'info' | 'ok' | 'warn' | 'danger' | 'muted';

export interface IaTickerMessage {
  text: string;
  tone: IaTickerTone;
}

export interface IaTickerInput {
  status: 'live' | 'partial' | 'none' | 'loading';
  region?: string | null;
  variable?: string | null;
  headline?: string | null;
  detail?: string | null;
  alertTone?: 'ok' | 'warn' | 'danger' | 'muted' | null;
  alertLabel?: string | null;
  serie?: number[] | null;
  unit?: string | null;
  source?: string | null;
  window?: string | null;
  updatedAt?: string | null;
}

export interface TendenciaSerie {
  dir: 'up' | 'down' | 'flat';
  first: number;
  last: number;
  min: number;
  max: number;
  n: number;
}

const MODELO_RE = /open-meteo|cams|ecmwf|gfs|previs|forecast|model/i;

function fmt(n: number, isEn: boolean): string {
  return n.toLocaleString(isEn ? 'en-US' : 'pt-BR', { maximumFractionDigits: 2 });
}

function vazio(s: string | null | undefined): boolean {
  return !s || !s.trim() || s.trim() === '—';
}

/** Tendência da série real: compara o primeiro e o último ponto (≥ 4 pontos válidos). */
export function tendenciaSerie(serie: number[] | null | undefined): TendenciaSerie | null {
  if (!serie || serie.length < 4 || serie.some((v) => !Number.isFinite(v))) return null;
  const first = serie[0];
  const last = serie[serie.length - 1];
  const escala = Math.max(Math.abs(first), Math.abs(last)) || 1;
  const delta = last - first;
  const dir = Math.abs(delta) < 0.05 * escala ? 'flat' : delta > 0 ? 'up' : 'down';
  return { dir, first, last, min: Math.min(...serie), max: Math.max(...serie), n: serie.length };
}

function naoSei(isEn: boolean, region?: string | null): IaTickerMessage[] {
  const onde = !vazio(region) ? (isEn ? ` for ${region}` : ` sobre ${region}`) : '';
  return [
    {
      text: isEn
        ? `AI: I don't know right now${onde} — the source did not answer.`
        : `IA: não sei informar agora${onde} — a fonte não respondeu.`,
      tone: 'muted',
    },
    {
      text: isEn
        ? 'Nothing is made up: no data, no figure (rule D6).'
        : 'Nada é inventado: sem dado, sem número (regra D6).',
      tone: 'muted',
    },
  ];
}

/** Frases da faixa de IA para um card, a partir do dado real que ele exibe. */
export function buildIaTicker(input: IaTickerInput, isEn: boolean): IaTickerMessage[] {
  if (input.status === 'loading') {
    return [
      {
        text: isEn ? 'AI is querying the official source…' : 'IA consultando a fonte oficial…',
        tone: 'info',
      },
    ];
  }
  if (input.status === 'none' || vazio(input.headline)) return naoSei(isEn, input.region);

  const msgs: IaTickerMessage[] = [];

  // 1. A leitura, com as palavras e números exatos da fonte.
  const oque = !vazio(input.variable) ? `${input.variable}: ` : '';
  const onde = !vazio(input.region) ? (isEn ? ` in ${input.region}` : ` em ${input.region}`) : '';
  const extra = !vazio(input.detail) ? ` • ${input.detail}` : '';
  msgs.push({
    text: isEn
      ? `AI reads now${onde} — ${oque}${input.headline}${extra}.`
      : `IA lê agora${onde} — ${oque}${input.headline}${extra}.`,
    tone: 'info',
  });

  // 2. O que o status quer dizer (nunca como alerta oficial).
  if (input.alertTone === 'danger' || input.alertTone === 'warn') {
    const rotulo = !vazio(input.alertLabel) ? input.alertLabel : isEn ? 'Attention' : 'Atenção';
    msgs.push({
      text: isEn
        ? `${rotulo}: this is not an official alert — follow Civil Defense (Defesa Civil) channels.`
        : `${rotulo}: isto não é alerta oficial — acompanhe os canais da Defesa Civil.`,
      tone: input.alertTone,
    });
  } else if (!vazio(input.alertLabel)) {
    msgs.push({
      text: isEn ? `Data status: ${input.alertLabel}.` : `Status do dado: ${input.alertLabel}.`,
      tone: input.alertTone === 'ok' ? 'ok' : 'muted',
    });
  }

  // 3. A tendência da série real, quando há série.
  const t = tendenciaSerie(input.serie);
  if (t) {
    const u = !vazio(input.unit) ? ` ${input.unit}` : '';
    const de = fmt(t.first, isEn);
    const para = fmt(t.last, isEn);
    const faixa = isEn
      ? `(min ${fmt(t.min, isEn)}, max ${fmt(t.max, isEn)})`
      : `(mín. ${fmt(t.min, isEn)}, máx. ${fmt(t.max, isEn)})`;
    const verbo =
      t.dir === 'up'
        ? isEn
          ? `went up from ${de} to ${para}${u}`
          : `subiu de ${de} para ${para}${u}`
        : t.dir === 'down'
          ? isEn
            ? `went down from ${de} to ${para}${u}`
            : `caiu de ${de} para ${para}${u}`
          : isEn
            ? `stayed stable around ${para}${u}`
            : `ficou estável perto de ${para}${u}`;
    msgs.push({
      text: isEn
        ? `Real series of ${t.n} points ${verbo} ${faixa}.`
        : `Série real de ${t.n} pontos ${verbo} ${faixa}.`,
      tone: 'info',
    });
  }

  // 4. De onde vem o número (modelo/previsão x medição) e quando.
  if (!vazio(input.source)) {
    const modelo = MODELO_RE.test(input.source as string);
    const janela = !vazio(input.window) ? ` • ${input.window}` : '';
    msgs.push({
      text: modelo
        ? isEn
          ? `Origin: model/forecast data (${input.source}), not a direct satellite measurement${janela}.`
          : `Origem: dado de modelo/previsão (${input.source}), não medição direta de satélite${janela}.`
        : isEn
          ? `Origin: ${input.source}${janela}.`
          : `Origem: ${input.source}${janela}.`,
      tone: 'muted',
    });
  }
  if (!vazio(input.updatedAt)) {
    msgs.push({
      text: isEn ? `Updated at ${input.updatedAt}.` : `Atualizado em ${input.updatedAt}.`,
      tone: 'muted',
    });
  }
  return msgs;
}

// ---------------------------------------------------------------------------
// Adaptadores: carta do baralho, telemetria da roleta, capa e carta de comando
// ---------------------------------------------------------------------------

export interface IaDeckCardLike {
  region: string;
  variable: string;
  unit: string;
  reading: { status: 'live' | 'partial' | 'none'; headline: string; detail: string | null };
  alert: { label: string; tone: 'ok' | 'warn' | 'danger' | 'muted' };
  source: string | null;
  window: string | null;
  updatedAt: string | null;
  serie?: number[] | null;
}

export function iaTickerFromDeckCard(card: IaDeckCardLike, isEn: boolean, loading: boolean): IaTickerMessage[] {
  if (loading && card.reading.status === 'none') return buildIaTicker({ status: 'loading' }, isEn);
  return buildIaTicker(
    {
      status: card.reading.status,
      region: card.region,
      variable: card.variable,
      headline: card.reading.headline,
      detail: card.reading.detail,
      alertTone: card.alert.tone,
      alertLabel: card.alert.label,
      serie: card.serie,
      unit: card.unit,
      source: card.source,
      window: card.window,
      updatedAt: card.updatedAt,
    },
    isEn,
  );
}

export interface IaLiveLike {
  statusLeitura: string;
  valorPrincipal: string;
  fonteReal: string;
  janelaPrevisao: string;
  nivelAlerta: string;
  atualizadoEmBrt: string;
  serieReal?: number[];
}

export interface IaSatMetaLike {
  regiaoMonitorada: string;
  variavelMedida: string;
  unidade: string;
}

const ALERTA_LIVE: Record<string, { pt: string; en: string; tone: 'ok' | 'warn' | 'danger' }> = {
  CHUVA_FORTE_PREVISTA: { pt: 'Chuva forte prevista', en: 'Heavy rain forecast', tone: 'danger' },
  ATENCAO_HIDRICA: { pt: 'Atenção hídrica', en: 'Water alert', tone: 'warn' },
  MONITORAMENTO_NOMINAL: { pt: 'Nominal', en: 'Nominal', tone: 'ok' },
};

export function iaTickerFromLive(
  live: IaLiveLike | undefined,
  meta: IaSatMetaLike,
  isEn: boolean,
  loading: boolean,
): IaTickerMessage[] {
  if (!live) {
    return loading ? buildIaTicker({ status: 'loading' }, isEn) : naoSei(isEn, meta.regiaoMonitorada);
  }
  if (live.statusLeitura !== 'LIVE_REAL' || vazio(live.valorPrincipal)) return naoSei(isEn, meta.regiaoMonitorada);
  const [headline, ...resto] = live.valorPrincipal.split(' | ');
  const alerta = ALERTA_LIVE[live.nivelAlerta];
  return buildIaTicker(
    {
      status: 'live',
      region: meta.regiaoMonitorada,
      headline: headline.trim(),
      detail: resto.join(' | ').trim() || null,
      alertTone: alerta?.tone ?? null,
      alertLabel: alerta ? (isEn ? alerta.en : alerta.pt) : null,
      serie: live.serieReal,
      unit: meta.unidade,
      source: live.fonteReal,
      window: live.janelaPrevisao,
      updatedAt: live.atualizadoEmBrt,
    },
    isEn,
  );
}

/** Faixa da carta Hero: quantas cartas têm dado ao vivo agora (contagem real). */
export function iaTickerResumoDeck(
  cards: ReadonlyArray<{ reading: { status: 'live' | 'partial' | 'none' } }>,
  isEn: boolean,
  loading: boolean,
): IaTickerMessage[] {
  if (loading) return buildIaTicker({ status: 'loading' }, isEn);
  const total = cards.length;
  const vivas = cards.filter((c) => c.reading.status === 'live').length;
  const sem = cards.filter((c) => c.reading.status === 'none').length;
  const msgs: IaTickerMessage[] = [
    {
      text: isEn
        ? `MVP translator AI: ${vivas} of ${total} cards with live data right now.`
        : `IA tradutora MVP: ${vivas} de ${total} cartas com dado ao vivo agora.`,
      tone: vivas > 0 ? 'ok' : 'muted',
    },
    {
      text: isEn
        ? 'Each card carries its own AI strip translating the real reading.'
        : 'Cada carta traz a sua faixa de IA traduzindo a leitura real.',
      tone: 'info',
    },
  ];
  if (sem > 0) {
    msgs.push({
      text: isEn
        ? `${sem} ${sem === 1 ? 'card' : 'cards'} without reading: the AI says "I don't know" instead of making it up.`
        : `${sem} ${sem === 1 ? 'carta' : 'cartas'} sem leitura: a IA diz "não sei" em vez de inventar.`,
      tone: 'muted',
    });
  }
  return msgs;
}

/** Faixa da carta de Comando: métricas ao vivo + chuva prevista (série real). */
export function iaTickerComando(
  metrics: ReadonlyArray<{ label: string; headline: string; detail: string | null; live: boolean }>,
  chuva: { total: number; days: number; peak: number } | null,
  isEn: boolean,
  loading: boolean,
): IaTickerMessage[] {
  if (loading) return buildIaTicker({ status: 'loading' }, isEn);
  const msgs: IaTickerMessage[] = [];
  if (chuva) {
    msgs.push({
      text: isEn
        ? `Forecast rain in Sorocaba: ${fmt(chuva.total, isEn)} mm over ${chuva.days} days, peak ${fmt(chuva.peak, isEn)} mm (model/forecast).`
        : `Chuva prevista em Sorocaba: ${fmt(chuva.total, isEn)} mm em ${chuva.days} dias, pico de ${fmt(chuva.peak, isEn)} mm (modelo/previsão).`,
      tone: 'info',
    });
  }
  for (const m of metrics) {
    if (!m.live || vazio(m.headline)) continue;
    msgs.push({
      text: `${m.label}: ${m.headline}${!vazio(m.detail) ? ` • ${m.detail}` : ''}.`,
      tone: 'info',
    });
  }
  return msgs.length > 0 ? msgs : naoSei(isEn);
}
