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
