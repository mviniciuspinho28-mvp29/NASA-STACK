# 🛡️ LIVRO DE BUGS — `MVP29-PROD-002` (`NASA STACK BRASIL 2026 — v2.0`)

> **Produto:** `MVP29-PROD-002` (`Observatório Climático Municipal v2.0` — Tag `v1.0.0` em *Code Freeze* intocada)  
> **Padrão de Registro:** `BUG-PROD002-<AAAAMMDD>-<NN>` (Regra Corporativa `MVP HOLDING` de `09/12/2026`)  
> **Escopo:** Regressões visuais, quebras de contrato UI, riscos de colisão Multi-Agent e incidentes de produção, convertidos em memória técnica para escala industrial da Holding.

---

## 📋 REGISTRO DE BUGS E REGRESSÕES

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
