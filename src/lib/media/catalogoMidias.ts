/**
 * Fase C do Radar 11 (09/12/2026): base do catálogo de mídias e do verificador diário de links.
 * Funções puras (D3), autocontidas para o `node --test` e para scripts/verificar-midias.mjs.
 */

const RE_URL = /https:\/\/[^\s'"`<>)]+/g;
const RE_MIDIA = /\.(mp4|webm|jpe?g|png|gif|webp)(\?|$)|^https:\/\/images\.nasa\.gov\/details\//i;

/** URLs de mídia citadas literalmente no texto (template `${}` fica de fora), em ordem, sem repetição. */
export function extrairUrlsMidia(texto: string): string[] {
  const vistos = new Set<string>();
  for (const bruto of texto.match(RE_URL) ?? []) {
    if (bruto.includes('${')) continue;
    const url = bruto.replace(/[,;.]+$/, '');
    if (RE_MIDIA.test(url)) vistos.add(url);
  }
  return [...vistos];
}

const LICENCAS: [RegExp, string][] = [
  [/(^|\.)nasa\.gov$/, 'NASA • domínio público (sem endosso da NASA)'],
  [/^sentinel-cogs\.s3\.us-west-2\.amazonaws\.com$/, 'Copernicus Sentinel • aberto com atribuição'],
  [/(^|\.)ytimg\.com$/, 'YouTube • só miniatura, direitos do canal'],
];

export function licencaPorHost(url: string): string {
  let host = '';
  try {
    host = new URL(url).hostname;
  } catch {
    return 'VERIFICAR';
  }
  return LICENCAS.find(([re]) => re.test(host))?.[1] ?? 'VERIFICAR';
}
