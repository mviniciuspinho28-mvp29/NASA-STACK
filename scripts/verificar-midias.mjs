// Fase C do Radar 11 (09/12/2026): verificador diário de links de mídia do PROD-002.
// Uso: npm run midias:verificar   (opcional: -- --json caminho.json)
// Confere cada vídeo/imagem citado em src/ (HEAD; GET parcial se o host recusar HEAD).
// Sai com código 1 se algum link estiver quebrado, para servir de alarme diário.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extrairUrlsMidia, licencaPorHost } from '../src/lib/media/catalogoMidias.ts';
import { MANN_KENDALL_VIDEO } from '../src/lib/visual/mannKendallCard.ts';
import { SENTINEL_VIDEO } from '../src/lib/visual/sentinelCard.ts';

const RAIZ = fileURLToPath(new URL('../src/', import.meta.url));
const EXT = new Set(['.ts', '.tsx', '.js', '.mjs']);

function arquivos(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivos(p) : EXT.has(extname(n)) ? [p] : [];
  });
}

const urls = new Set();
for (const f of arquivos(RAIZ)) for (const u of extrairUrlsMidia(readFileSync(f, 'utf8'))) urls.add(u);
for (const v of [MANN_KENDALL_VIDEO, SENTINEL_VIDEO]) [v.mp4, v.imagem, v.pagina].forEach((u) => urls.add(u));

async function conferir(url) {
  const tentar = async (method, headers = {}) =>
    fetch(url, { method, headers, redirect: 'follow', signal: AbortSignal.timeout(20_000) });
  try {
    let r = await tentar('HEAD');
    if (r.status === 403 || r.status === 405) r = await tentar('GET', { Range: 'bytes=0-0' });
    const mb = Number(r.headers.get('content-length') ?? 0) / 1048576;
    return { url, ok: r.ok, status: r.status, mb: Math.round(mb * 10) / 10, licenca: licencaPorHost(url) };
  } catch (e) {
    return { url, ok: false, status: 0, erro: String(e?.message ?? e).slice(0, 80), licenca: licencaPorHost(url) };
  }
}

const lista = [...urls];
const resultado = [];
for (let i = 0; i < lista.length; i += 6) resultado.push(...(await Promise.all(lista.slice(i, i + 6).map(conferir))));

const quebrados = resultado.filter((r) => !r.ok);
const pesados = resultado.filter((r) => r.ok && r.mb > 60);
for (const r of resultado) console.log(`${r.ok ? 'OK ' : 'XX '} ${String(r.status).padEnd(3)} ${String(r.mb ?? '').padStart(6)} MB  ${r.licenca.slice(0, 22).padEnd(22)}  ${r.url}`);
console.log(`\n${resultado.length} mídias • ${quebrados.length} quebradas • ${pesados.length} acima de 60 MB • licença a verificar: ${resultado.filter((r) => r.licenca === 'VERIFICAR').length}`);

const iJson = process.argv.indexOf('--json');
if (iJson > 0 && process.argv[iJson + 1]) {
  writeFileSync(process.argv[iJson + 1], JSON.stringify({ verificadoEm: new Date().toISOString(), resultado }, null, 2));
}
process.exit(quebrados.length ? 1 : 0);
