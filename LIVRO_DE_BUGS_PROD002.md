# 🛡️ LIVRO DE BUGS — `MVP29-PROD-002` (`NASA STACK BRASIL 2026 — v2.0`)

> **Produto:** `MVP29-PROD-002` (`Observatório Climático Municipal v2.0` — Tag `v1.0.0` em *Code Freeze* intocada)  
> **Padrão de Registro:** `BUG-PROD002-<AAAAMMDD>-<NN>` (Regra Corporativa `MVP HOLDING` de `09/12/2026`)  
> **Escopo:** Regressões visuais, quebras de contrato UI, riscos de colisão Multi-Agent e incidentes de produção, convertidos em memória técnica para escala industrial da Holding.

---

## 📋 REGISTRO DE BUGS E REGRESSÕES

### 🔴 `BUG-PROD002-20261209-02` — Remoção das 06 Telas Orbitais da Capa, Quebra de Links e Descaracterização do Carrossel de 2 Cards (PDF 9 Páginas)

| Campo de Governança | Registro Técnico |
| :--- | :--- |
| **ID Oficial** | **`BUG-PROD002-20261209-02`** |
| **Data / Hora** | `09/12/2026 • 20:27 BRT` |
| **Severidade** | **ALTA (Regressão de Produto — perda da seção `#grade-seis-telas` e alteração de layout fora do PDF aprovado)** |
| **Commits de Origem** | `e670901` (removeu `OrbitalRouletteShowcase` / `#grade-seis-telas` e alterou `abrirTelaCompleta`) e `263e589` (removeu o Hero Card `"Inteligência orbital que comanda a realidade."` e trocou 2 cards lado a lado por 1 carta central) |
| **Arquivos Afetados** | `src/components/citizen/CanalGlobalTrendDetectiveCapaView.tsx` e `src/components/visual/FutureHeroBanner.tsx` |
| **Status** | ✅ **RESTAURADO CONFORME PDF (9 PÁGINAS) E VALIDADO (`tsc 0` • `eslint 0` • `29/29` testes)** |

#### 📌 Sintoma Reportado pelo Comandante
1. A capa deixou de exibir **2 cards completos lado a lado** girando em sequência contínua (`Hero + Carta 1/7`, `Carta 1/7 + Carta 2/7`, ..., `Carta 7/7 + Hero`), conforme especificado nas **9 páginas do PDF de referência**.
2. A seção das **06 Telas Orbitais** (`#grade-seis-telas` / `OrbitalRouletteShowcase`) foi removida da tela principal, quebrando o destino dos botões `"Ver 06 Telas Ao Vivo"` e `"Ver tela completa"`.

#### 🔬 Causa-Raiz Técnica & Análise de Quebras / Colisão
1. **Remoção não autorizada de seção principal (`e670901`):** Sob o argumento de "remover roleta duplicada", o `OrbitalRouletteShowcase` (`#grade-seis-telas`) foi retirado de `CanalGlobalTrendDetectiveCapaView.tsx`, deixando o botão `Ver 06 Telas Ao Vivo` sem âncora na página e alterando `abrirTelaCompleta` para abrir modal em vez de focar a tela na grade.
2. **Substituição do layout de 2 cards (`263e589`):** O Hero Card esquerdo foi removido e o par lado a lado foi substituído por um palco de 1 carta central com miniaturas laterais.
3. **Análise de Quebras & Colisão:**
   - **Quebras após restauração:** Nenhuma (`0` erros de `tsc`, `eslint`, testes ou build).
   - **Colisão Multi-Agent:** Zero colisão (Mutex Lock exclusivo em `MVP29-PROD-002`, paralelo ao `Claude Code` em `PROD-001` e `PROD-015`).

#### 🛡️ Correção Aplicada & Proteção
- Restaurado em `FutureHeroBanner.tsx` o **carrossel exato de 2 cards completos lado a lado** (8 slides: `0` Hero Card + `1..7` Carta Comando e `TELA 01..06`, girando em par `[0,1] -> [1,2] -> ... -> [7,0]`) com controles `< | GIRAR BARALHO | > | Som` + `DeckHand` no rodapé e topo limpo.
- Restaurada em `CanalGlobalTrendDetectiveCapaView.tsx` a seção `#grade-seis-telas` (`OrbitalRouletteShowcase` com as 06 telas 50% vídeo / 50% telemetria e filtro de resolução) e o roteamento original de `abrirTelaCompleta` e `Ver 06 Telas Ao Vivo`.
- **Lição Industrial:** Nunca remover seções principais nem alterar layout aprovado em PDF sem comparação página a página com o material de referência.

---

### 🟡 `BUG-PROD002-20261209-01` — Regressão Visual na Capa (Botão do Globo 3D removido para fora do Card nº 1 e rótulo alterado)

| Campo de Governança | Registro Técnico |
| :--- | :--- |
| **ID Oficial** | **`BUG-PROD002-20261209-01`** |
| **Data / Hora** | `09/12/2026 • 19:23 BRT` |
| **Severidade** | **MÉDIA (Regressão de UX / Identidade da Primeira Dobra — sem quebra de API ou build)** |
| **Commit de Origem** | `263e589` (`feat(prod-002): primeira dobra em Palco Carrossel 3D de 7 cartas no hover sem leque inferior`) |
| **Arquivo Afetado** | `src/components/visual/FutureHeroBanner.tsx` |
| **Status** | ✅ **CORRIGIDO E VALIDADO (`tsc 0` • `eslint 0` • `29/29` testes)** |

#### 📌 Sintoma Reportado pelo Comandante
Ao reorganizar a primeira dobra em Palco Carrossel 3D (`263e589`), o botão do **Globo 3D** foi retirado do interior do **Card nº 1** (Carta de Comando) e duplicado/movido para a barra superior de controles do baralho, enquanto dentro do Card nº 1 o botão principal teve o rótulo alterado para `"Abrir Gêmeo 3D"` sem o ícone `<Globe />`.

#### 🔬 Causa-Raiz Técnica & Análise de Quebras / Colisão
1. **Deslocamento de CTA na Refatoração:** Durante a remoção da coluna esquerda da dobra (`263e589`), o botão `"Globo 3D"` foi movido para o cabeçalho de controles do carrossel em vez de permanecer consolidado dentro do **Card nº 1 (`CommandCardBody`)** junto às informações completas da carta.
2. **Análise de Quebras:**
   - **Quebra funcional de backend/dados:** Nenhuma (`0` quebras em rotas `/api/*`, `tsc`, `eslint` ou testes unitários).
   - **Quebra visual/UX:** Quebra de coesão do Card nº 1 (botão externo solto na barra superior + perda do ícone `<Globe />` e do rótulo `"Abrir Globo 3D"` dentro do card).
3. **Análise de Colisão Multi-Agent (Trabalho em Paralelo):**
   - **Zero colisão:** No momento da correção (`09/12/2026 19:23 BRT`), o `Claude Code` operava exclusivamente em `PROD-001` e `PROD-015` (para `git push` autorizado), enquanto o `Antigravity` adquiriu Mutex Lock exclusivo em `MVP29-PROD-002` antes da edição.

#### 🛡️ Correção Aplicada & Proteção
- Removido o botão externo `"Globo 3D"` da barra de controles do baralho em `src/components/visual/FutureHeroBanner.tsx`.
- Restaurado o botão oficial **`Abrir Globo 3D`** (`Launch 3D Globe`) com ícone `<Globe />` diretamente dentro do **Card nº 1 (`CommandCardBody`)**, preservando todas as informações completas do card (Telemetria Ao Vivo, Defesa 7 Camadas, Painel ao Vivo, Chuva prevista, 4 métricas e chips).
- **Lição Industrial:** Ao refatorar layouts de capa com cards completos, nunca extrair CTAs primários de dentro do card para barras de controle externas; validar contra o layout/PPT de referência antes do commit.

---

### Rodada do Claude Code (09/12/2026, noite — inversão de papéis, lock `claude-code`)

| ID | Sintoma | Causa | Gravidade | Correção | Proteção |
|---|---|---|---|---|---|
| `BUG-PROD002-20261209-03` | Card "NASA SVS" da galeria mostrava uma tela do próprio sistema (com o nome do Comandante) creditada ao GSFC. | Mídia de reserva com imagem local própria e crédito da NASA. | CRÍTICA (D6/KPI-31) | `0ff8b10`: mídias de reserva em fonte única `src/lib/media/nasaMediaFallback.ts`, só com imagem NASA de origem registrada. | `tests/nasaMediaFallback.test.mjs` |
| `BUG-PROD002-20261209-04` | APOD de reserva com título de Terra/atmosfera e foto de cabine de ônibus espacial (origem não registrada), repetida em 3 cards. | Mesmo arquivo de reserva usado para itens diferentes; dados duplicados na rota e no componente. | CRÍTICA (D6) | `0ff8b10`: APOD de reserva vira "Terra à noite • Black Marble (APOD não respondeu)"; rota e componente usam a mesma fonte. | `tests/nasaMediaFallback.test.mjs` |
| `BUG-PROD002-20261209-05` | Selo `LIVE_REAL`, "Leitura real" e "Leituras diretas NASA POWER, MODIS, EMIT e NISAR" em dados de modelo/previsão Open-Meteo. | Selo único para qualquer dado ao vivo, sem distinguir satélite de modelo. | CRÍTICA (D6) | `0ff8b10`: campo `tipoFonte` (SATELITE / MODELO_PREVISAO / INDISPONIVEL) em `/api/nasa-live-cards`; textos corrigidos. | `tests/fonteDado.test.mjs` |
| `BUG-PROD002-20261209-06` | Comparador espectral com os dois painéis pretos. | Camada `VIIRS_SNPP_*` sem imagem recente no GIBS (devolve JPEG preto de 3,3 KB). | ALTA | `19ef5b6` e `5e48169`: VIIRS NOAA-20 TrueColor × falsa-cor M3-I3-M11 (mesma passagem), legenda corrigida. | Smoke: imagem do GIBS > 100 KB (manual). |
| `BUG-PROD002-20261209-07` | Barra "BARALHO GIRANDO" com setas e som abaixo dos cards. | Pedido do Comandante: sem rótulo nem controle, as cartas só andam. | MÉDIA (UX) | `e673139`. | — |
| `BUG-PROD002-20261209-08` | Console: erro de hidratação do React (#418, texto do servidor diferente do navegador). | **Aberto.** Origem exata a localizar com `next dev`. | MÉDIA | — | — |

**Falso positivo registrado:** o "estouro no celular" do relatório 10 era falha do teste (o Edge automático tem largura mínima de janela). Na emulação real de 390 px a página tem 390 px de largura e o menu compacto aparece.
| `BUG-PROD002-20261209-09` | Links de "vídeo oficial" errados: SAT-01 (MODIS) abria um vídeo do TESS sobre exoplanetas, SAT-02 (POWER) abria metano, SAT-04 (NISAR) abria a página inicial sem vídeo; o MP4 do SAT-03 tinha 590 MB (live de 1 h). | Links escolhidos sem conferir o conteúdo. | ALTA (D6) | Vídeos oficiais conferidos na NASA Image & Video Library (MODIS m12302, GPM "Too Much Too Little", EMIT Mission Overview, NISAR Mission Video); MP4 do EMIT de 49 MB. | Teste de clique no navegador (CDP): MP4 carregado (readyState 4), sem erro. |

| `BUG-PROD002-20261209-10` | Matriz "20 tecnologias" marcava como ATIVO o INPE (só link) e "Hugging Face Transformers" (não instalado); NLLB listado como candidato sem aviso de licença não comercial; LibreTranslate sem aviso AGPL. | Status declarado sem conferência do que roda. | ALTA (D6) | `a1f72a8` (Fase A): INPE roadmap, Ollama ativo/Transformers não instalado, NLLB "só pesquisa (CC-BY-NC)", LibreTranslate "AGPL, só serviço isolado". `12bd643`: STAC passa a ativo de verdade (carta Sentinel-2). | `tests/globalStackMatrix.test.mjs` (lista exata dos ativos) |
| `BUG-PROD002-20261209-11` | Carta Sentinel-2 exibia "Imagem: NASA • domínio público" sobre imagem Copernicus. | Crédito fixo no componente da carta. | MÉDIA (D6/licença) | `12bd643`: campo `imageCredit` na carta; Sentinel usa "contém dados Copernicus Sentinel modificados (ano)". | `tests/stacSentinel.test.mjs` |
| `BUG-PROD002-20261209-12` | 8 mídias com ID NASA inexistente (404 no acervo): 5 fotos do Cockpit (ISS, JSC, KSC) e 3 MP4 da Central Ao Vivo (EarthFleet, NISAR Overview, DART). | IDs fabricados em rodada anterior. | CRÍTICA (D6) | `c0dd2de` (Fase C): trocados por mídias reais conferidas no acervo NASA. | `npm run midias:verificar` (36 mídias, 0 quebradas em 09/12) — rodar diariamente. |

**Nota 09/12 (Fase A):** a chave NASA própria está em `.env.local` (fora do git). O APOD segue no reserva porque o serviço `api.nasa.gov/planetary/apod` devolveu **503** (fora do ar do lado da NASA), não por falta de chave.
---

### Rodada do Claude Code (10/12/2026, madrugada — Faixa de IA por card, lock `claude-code`)

| ID | Sintoma | Causa | Gravidade | Correção | Proteção |
|---|---|---|---|---|---|
| `BUG-PROD002-20261210-01` | (Processo, evitado antes do commit) Ao incluir o teste novo no `package.json` via PowerShell (`Get-Content`/`Set-Content`), a descrição com acentos foi gravada em dupla codificação e com BOM. | PowerShell 5.1 lê UTF-8 sem BOM como ANSI e grava com BOM. | MÉDIA (processo) | Arquivo restaurado com `git checkout`; edição refeita com a ferramenta de edição. | Regra: nunca editar `package.json`/`.ts` por `Set-Content` no Windows PowerShell 5.1; usar o editor ou `[IO.File]` com `UTF8Encoding($false)`. |
| `BUG-PROD002-20261210-02` | Na captura do Edge headless, os 2 cards menores da Roleta não aparecem (espaço vazio), embora estejam no HTML. | Provável animação de entrada (`motion`, `opacity 0`) que não termina no tempo virtual do headless. | BAIXA (verificar) | **Aberto:** conferir a olho humano no navegador real. | — |

**Entrega 10/12 (ordem do Comandante):** faixa rolante "IA traduz" em todas as cartas da capa (Hero, Comando, 6 órbitas, Mann-Kendall, Sentinel-2) e nas 6 órbitas da Roleta (destaque + 2 menores). Frases geradas por `src/lib/visual/iaTicker.ts` a partir do dado real do card (D6: sem dado = "não sei"; alerta sempre "não é alerta oficial"). Teste: `tests/iaTicker.test.mjs` (13 casos).
| ID | Sintoma | Causa | Gravidade | Correção | Proteção |
|---|---|---|---|---|---|
| `BUG-PROD002-20261210-03` | A rota `/api/nasa-ask-earth` aceitava qualquer texto da MVP Core com mais de 20 caracteres, sem conferir os números. | Falta de trava pós-modelo. | ALTA (D6) | A frase passa por `validarTraducaoCore` (só números do resultado NASA); senão fica a resposta determinística. | `tests/mvpCoreTraducao.test.mjs` |
| `BUG-PROD002-20261210-04` | Teste real: a Core escreveu "chuva acumulada nos **últimos** 14 dias" para um dado que é **previsão** dos próximos 14 dias. Em outro card, tirou a ressalva "não é alerta oficial". | Modelo de 8B reescreve o tempo verbal e encurta ressalvas. | ALTA (D6) | A Core passa a receber origem e janela. A trava rejeita "últimos/passado/past" quando o fato é previsão e rejeita frase sem a ressalva. Card reprovado fica nas regras. | `tests/mvpCoreTraducao.test.mjs` + teste real (6 satélites, PT/EN) |

**Entrega 10/12 (Fase 2):** a **MVP Core é a tradutora** dos cards. Rota `POST /api/mvp-core-traduz` (Ollama local `mvp-core`, fila única, cache de 15 min, falha guardada por 2 min, entrada limitada). Selo verde "MVP Core responde" só quando a Core respondeu e passou na trava; "MVP Core • regras" quando não. Teste real: 4 de 4 cards com dado traduzidos em 1,8–3 s (PT e EN); SAT-05 barrado pela trava (ressalva), como deve ser.