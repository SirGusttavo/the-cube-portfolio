# 01 — Identidade, Propósito e Evolução Histórica do The Cube

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md)

---

## 1. Identidade e Conceito Original

- **Nome oficial:** **The Cube** (assinatura de marca não traduzida: `EXPLORE. DISCOVER. BUILD.`).
- **Autor / Proprietário:** **Gustavo Morais** — Mogi das Cruzes, SP (`github.com/SirGusttavo`).
- **Formação verificada (`src/data/experience.ts`):**
  - Técnico em Automação Industrial — ETEC Presidente Vargas, SP (`2022 – 2024`).
  - Tecnologia em Ciência de Dados — Universidade Cruzeiro do Sul (`2026 – Jun/2028`, conclusão prevista em Junho/2028).
- **Experiência profissional verificada (`src/data/experience.ts` e `src/data/resume.ts`):**
  - **Suzano S.A.** — Aprendiz de Engenharia de Processos (Controle de Produção, Mogi das Cruzes – SP, `Junho/2025 – Setembro/2026`).
- **Posicionamento profissional (`src/components/panels/AboutApp.tsx` e `pt-BR.json`):**
  - _"Transformo rotinas operacionais repetitivas e gargalos de dados em ferramentas de software confiáveis — unindo base em Automação Industrial com formação em Ciência de Dados."_
  - **Áreas-alvo:** Desenvolvimento Back-end · Automação de Processos · Integração de Sistemas · Banco de Dados · DevOps & Cloud.

### Por que um Cubo 3D + Ambiente Desktop?

O cubo modular `4×4×4` (56 blocos externos metálicos envolvendo um miolo oco `2×2×2` com núcleo âmbar energético) traduz visualmente o perfil de Gustavo:

1. **Modularidade de engenharia:** cada bloco e cada face representa um subsistema isolado que compõe um sistema coeso.
2. **Estética industrial + software moderno:** metal escovado escuro (`#050505` / `#14171D` / `#414854` no PBR) com energia laranja (`#FF7900`) remete tanto à automação industrial quanto a ferramentas técnicas de alta precisão.
3. **Dualidade de uso ("Paradoxo dos 30 segundos"):** encanta visitantes curiosos pela navegação 3D, Terminal e Mapa de Conexões, mas garante caminhos imediatos para recrutadores via **Modo Recrutador**, **Visualizador de Currículo (`CV`)**, **Info Cards** e **CubeCompass**.

---

## 2. Público-Alvo e Experiência Pretendida

| Público                                      | Necessidade Principal                                                                            | Caminho Principal no The Cube                                                                                 |
| :------------------------------------------- | :----------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| **Recrutadores e Gestores Técnicos**         | Validar em < 30 s quem é Gustavo, experiência na Suzano, projetos reais, currículo PDF e contato | Botão `Recrutador` no Header, botão `CV` (`ResumeModal` PT-BR/EN), Info Cards (`DISCOVER`)                    |
| **Engenheiros e Desenvolvedores**            | Inspecionar profundidade técnica, arquitetura, repositórios GitHub e rigor de engenharia         | `Project Explorer` (`Arquitetura` + `Live Demo` + `Código-Fonte`), `Terminal`, `Tecnologias → Mapa`           |
| **Visitantes Curiosos / LinkedIn**           | Vivenciar um produto interativo memorável que se diferencie de portfólios genéricos              | Abertura cinematográfica 3D (5,2 s), manipulação livre do Cubo 3D, trilha _Quiet Worlds (V2)_                 |
| **Usuários em Mobile / Teclado / Sem WebGL** | Navegar sem perda de conteúdo nem travamentos                                                    | `CubeCompass`, fallback acessível `CubeWebGLFallback`, janelas full-height mobile, setas + `1–6` + `Ctrl/⌘+K` |

---

## 3. Princípios de Experiência do Usuário (UX)

1. **Quatro pilares com papéis exclusivos** (zero duplicação integral entre telas):
   - **CUBO (`EXPLORE`)**: navegação espacial pelas 6 áreas.
   - **INFO CARDS (`DISCOVER`)**: indicadores resumidos, conquistas e atalhos para aprofundamento.
   - **TERMINAL (`BUILD`)**: consultas CLI rápidas, busca (`find`) e comparações (`compare`).
   - **TASKBAR (`MANAGE`)**: janelas ativas, Command Palette, áudio, guia interativo, idioma e relógio.
2. **Menos elementos simultaneamente visíveis, mais profundidade sob demanda:** palco central limpo (sem faixa permanente de atalhos abaixo do cubo), conteúdo denso aparece apenas ao expandir cards ou abrir janelas/modais.
3. **Honestidade técnica absoluta:** sem métricas inventadas, sem barras de domínio percentuais, sem fingir deploys online ou execução real de SAP/shell.
4. **Respeito ao usuário:** abertura roda uma vez por sessão (`sessionStorage`), sempre ignorável (`Esc`/`Espaço`/`Pular`); áudio em volume discreto (`10%`) com respeito a `prefers-reduced-motion` e políticas de autoplay.

---

## 4. Evolução Histórica Verificada no Git (`git log`)

Todos os marcos abaixo foram verificados diretamente no histórico Git do repositório (`origin/main`):

```mermaid
flowchart LR
  C1["2026-11-10<br/>f5fb9ee · Fase 1<br/>Base Next.js + R3F"] --> C2["2026-11-10<br/>f452194 · Fase 2<br/>Cubo 56 blocos + testes"]
  C2 --> C3["2026-11-12<br/>3f0bc11<br/>Física manual + inércia"]
  C3 --> C4["2026-11-13<br/>c18fef3<br/>Desktop, i18n, Terminal,<br/>GitHub API e PDFs"]
  C4 --> C5["2026-11-18<br/>7744e15<br/>Fix pointer capture<br/>(windowLayout estável)"]
  C5 --> C6["2026-11-29<br/>ed153a2<br/>Intro 3D, Demos Tkinter,<br/>Quiet Worlds V2, Recruiter"]
  C6 --> C7["2026-12-02<br/>dca1fe9<br/>Crédito João Pedro Gama<br/>+ autoplay hardening"]
  C7 --> C8["2026-12-02<br/>0c2f875 (HEAD)<br/>Mobile polish + marca<br/>padronizada 'The Cube'"]
```

| Commit                |      Data       | Marco Verificado                                                                                                                                                                                  | Impacto Arquitetural                                                                           |
| :-------------------- | :-------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------- |
| `f5fb9ee`             |   2026-11-10    | Fase 1 — arquitetura base (Next.js, R3F, dados reais, interface inicial)                                                                                                                          | Estabelece App Router, dados em `src/data/` e paleta escura + laranja                          |
| `17cda95`             |   2026-11-10    | Documentação inicial de decisões técnicas                                                                                                                                                         | Introduz cultura de registro de decisões (`docs/`)                                             |
| `f452194`             |   2026-11-10    | Fase 2 — cubo 3D modular (56 blocos), iluminação, base, testes                                                                                                                                    | Geometria determinística (`LAYOUT_SEED = 0xc0be`) e testes Vitest em Node                      |
| `3f0bc11`             |   2026-11-12    | Controle manual do cubo (arraste, inércia, toque, roda, teclado), auto-rotação `0,22 rad/s`                                                                                                       | Física pura em `src/lib/cube/rotation.ts` sem dependência de React/Three                       |
| `c18fef3`             |   2026-11-13    | Checkpoint: ambiente desktop, i18n, terminal, Command Palette, GitHub e currículo                                                                                                                 | Consolida os 4 pilares, Route Handler `/api/github/repos` e PDFs PT-BR/EN                      |
| `7744e15`             |   2026-11-18    | `fix(windows): prevent pointer capture loss on focus reorder`                                                                                                                                     | Introduz `windowLayout()` com ordem estável no DOM (regra crítica até hoje)                    |
| `33c1c3a` / `c9f7339` | 2026-11-18 / 21 | Sincronização inicial com `origin/main`                                                                                                                                                           | Unifica branch local e remoto GitHub                                                           |
| `ed153a2`             |   2026-11-29    | Grande evolução: abertura 3D integrada (5,2 s), Digital Observatory, Architecture Explorer, simuladores Tkinter do FLOW, Mapa de Conexões, Modo Recrutador, ResumeModal, trilha _Quiet Worlds V2_ | Eleva o produto ao nível atual, remove áudio industrial sintetizado e desativa `devIndicators` |
| `dca1fe9`             |   2026-12-02    | Crédito clicável para João Pedro Gama no VISCONF + robustez de autoplay                                                                                                                           | Reconhecimento explícito de colaboração (PT-BR/EN) e desbloqueio de áudio na 1ª interação      |
| `0c2f875`             |   2026-12-02    | **HEAD atual:** Responsividade mobile completa + padronização da marca para **The Cube**                                                                                                          | Corrige overflows horizontais em viewports estreitos (360–430 px) e unifica capitalização      |

> **Nota sobre o histórico:** Detalhes específicos de discussões anteriores não registradas em commits ou em `docs/` não são reconstruídos especulativamente; toda afirmação aqui tem lastro no código-fonte ou no `git log`.
