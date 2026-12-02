<div align="center">

# ◈ The Cube

### EXPLORE. DISCOVER. BUILD.

**An interactive 3D portfolio and digital workspace.**

Um ambiente interativo que reúne projetos, experiências e tecnologias em uma interface inspirada em sistemas desktop, combinando desenvolvimento web, exploração espacial e interação 3D.

<br />

[**🌐 Acessar The Cube**](https://the-cube-portfolio.vercel.app) · [**💻 Código-fonte**](https://github.com/SirGusttavo/the-cube-portfolio)

<br />

`Next.js` `React` `TypeScript` `Three.js` `React Three Fiber` `Tailwind CSS`

</div>

---

## ◈ Beyond a Portfolio

The Cube nasceu da ideia de transformar um portfólio convencional em uma experiência de exploração.

No centro da interface está um cubo modular 4×4×4, composto por 56 blocos e um núcleo oco. Cada uma de suas seis faces representa uma área de navegação, conectando projetos, trajetória, tecnologias e outras informações.

A experiência é organizada em quatro pilares:

### 01 — EXPLORE
**Spatial Navigation**

O cubo é o ponto central da experiência. Suas seis faces funcionam como áreas independentes de navegação, acompanhadas por um mapa acessível (`CubeCompass`) e alternativas para dispositivos sem suporte a WebGL.

### 02 — DISCOVER
**Contextual Insights**

Os Info Cards apresentam informações relevantes sobre trajetória, projetos, conquistas e resultados, com conteúdo expansível e links contextuais.

- `CURRENTLY`
- `FEATURED`
- `ACHIEVEMENTS`
- `IMPACT`

### 03 — BUILD
**Interactive Terminal**

Uma interface de linha de comando que permite explorar o conteúdo do portfólio sem depender exclusivamente da navegação visual.

Entre os recursos estão consultas de projetos, pesquisas, métricas, currículos e comparações, como:

```bash
compare flow synapse
find python
```

### 04 — MANAGE
**Desktop Experience**

A Taskbar concentra os controles do ambiente:

- Gerenciamento de janelas.
- Foco, minimização e restauração.
- Central de Comandos (`Ctrl/⌘ + K`).
- Controles de áudio.
- Alternância entre português e inglês.
- Tutorial interativo e relógio.

---

## ◈ Technology Stack

| Tecnologia | Aplicação |
|---|---|
| Next.js | Framework e estrutura da aplicação |
| React | Construção da interface |
| TypeScript | Tipagem e segurança |
| Three.js | Renderização 3D |
| React Three Fiber | Integração entre React e Three.js |
| Drei | Componentes e recursos auxiliares para 3D |
| Tailwind CSS | Estilização e responsividade |

---

## ◈ Getting Started

### Requirements

- Node.js 22+
- npm

### Installation

```bash
git clone https://github.com/SirGusttavo/the-cube-portfolio.git
cd the-cube-portfolio
npm ci
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Inicia o ambiente de desenvolvimento |
| `npm run build` | Gera o build de produção com Next.js Turbopack |
| `npm run typecheck` | Verifica os tipos com TypeScript |
| `npm run lint` | Executa o ESLint |
| `npm run format:check` | Verifica a formatação com Prettier |
| `npm test` | Executa os testes com Vitest |
| `npm run resume` | Gera os currículos em PDF |

> **Resume Generator:** requer Google Chrome ou Microsoft Edge instalado. Também aceita o caminho do navegador pela variável `CHROME_PATH`.

Os currículos são gerados em:

```text
public/resume/
├── gustavo-morais-pt-BR.pdf
└── gustavo-morais-en.pdf
```

---

## ◈ Documentation

A documentação técnica e as decisões de implementação estão disponíveis em `docs/`.

| Document | Content |
|---|---|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Arquitetura, camadas da aplicação e integração R3F/DOM |
| [INTERACTIONS.md](docs/INTERACTIONS.md) | Navegação, interações, Terminal, Taskbar e áudio |
| [PROJECTS.md](docs/PROJECTS.md) | Catálogo de projetos e inclusão de novas iniciativas |
| [RESUME.md](docs/RESUME.md) | Geração e atualização dos currículos |
| [DECISIONS.md](docs/DECISIONS.md) | Decisões técnicas e evolução da arquitetura |

---

## ◈ Data Integrity

A consistência das informações é parte fundamental do projeto.

Os dados de trajetória, projetos, métricas e conquistas são centralizados em `src/data/` e `src/i18n/locales/`, permitindo manter as informações sincronizadas entre os componentes e os idiomas disponíveis.

Nenhuma métrica, conquista ou funcionalidade é apresentada como real sem corresponder à implementação ou aos resultados documentados.

---

<div align="center">

**EXPLORE. DISCOVER. BUILD.**

Designed & developed by **Gustavo Morais**

[LinkedIn](https://www.linkedin.com/) · [GitHub](https://github.com/SirGusttavo) · [The Cube](https://the-cube-portfolio.vercel.app)

</div>
