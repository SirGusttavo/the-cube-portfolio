/** Tipos de conteúdo do portfólio. Textos traduzíveis ficam em `src/i18n/locales`. */

export type FaceId =
  "projects" | "tech" | "experience" | "about" | "playground" | "contact";

/** Posição física da face no cubo. */
export type FacePosition = "front" | "top" | "right" | "left" | "bottom" | "back";

/** Áreas que abrem como janela. */
export type AppId = "projects" | "tech" | "experience" | "about" | "terminal" | "contact";

export interface CubeFaceConfig {
  id: FaceId;
  /** Número exibido nos identificadores editoriais: 01 / PROJETOS */
  index: number;
  position: FacePosition;
  /** Janela aberta ao clicar na face. */
  app: AppId;
}

export interface Profile {
  name: string;
  githubUser: string;
  githubHandle: string;
  github: string;
  linkedin: string;
  portfolio: string;
  email: string;
  phone: string;
  location: string;
  /** Assinatura da marca; não é traduzida. */
  tagline: string;
}

/** Classificação honesta do vínculo e estágio de cada projeto. */
export type ProjectKind = "professional" | "personal" | "active" | "learning";

export type ProjectTier = "featured" | "complementary";

export type ProjectStatus = "production" | "awarded" | "active" | "live" | "learning";

export type ProjectId = "flow" | "visconf" | "synapse" | "the-cube" | "python-course";

/** Chave de texto em `projects.*` nos dicionários. */
export type ProjectTextKey = "flow" | "visconf" | "synapse" | "theCube" | "pythonCourse";

export type ProjectDemoKind =
  "flow-pipeline" | "visconf-bom" | "synapse-arch" | "cube-system";

export type ProjectDemoType =
  "hosted-web" | "conceptual-simulation" | "architecture-explorer" | "code-only";

export type DeploymentStatus = "live" | "conceptual" | "local-cli";

export type ProjectViewTab = "overview" | "architecture" | "demo" | "source";

export type FlowModuleId = "pgr" | "sap" | "lot" | "prod" | "visconf" | "techlyst";

export interface ProjectModule {
  id: FlowModuleId;
  name: string;
  /** Duração aproximada antes/depois (em minutos) para barra comparativa proporcional. */
  beforeMinutes?: number;
  afterMinutes?: number;
  /** Rótulo de vazão quando o ganho é de throughput e não de duração fixa. */
  throughputBadge?: string;
  /** Quando o módulo também possui um estudo de caso dedicado (ex.: VISCONF). */
  caseStudyId?: ProjectId;
}

export interface Project {
  id: ProjectId;
  textKey: ProjectTextKey;
  name: string;
  kind: ProjectKind;
  tier: ProjectTier;
  status: ProjectStatus;
  /** URL pública do repositório no GitHub. */
  repository: string;
  /** Nome exato do repositório no GitHub para enriquecimento via `/api/github/repos`. */
  repoName: string;
  /** URL pública da demonstração hospedada, apenas quando verificada. */
  demoUrl?: string;
  deploymentStatus: DeploymentStatus;
  architectureAvailable: boolean;
  demoType: ProjectDemoType;
  /** Tecnologias exibidas como nomes próprios (não traduzidos). */
  technologies: string[];
  modules?: ProjectModule[];
  demo?: ProjectDemoKind;
}

export interface ExperienceEntry {
  id: "suzano";
  organization: string;
  location: string;
  deliverables: ProjectId[];
  technologies: string[];
}

export interface EducationEntry {
  id: "etec" | "cruzeiro";
  institution: string;
  textKey: "etec" | "cruzeiro";
  period: string;
}

export interface CourseEntry {
  id: string;
  name: string;
  nameEn: string;
  provider: string;
  hours?: number;
  year?: number;
}

export interface SpokenLanguage {
  id: "english" | "spanish";
  textKey: "english" | "spanish";
}

export type TechCategoryId = "development" | "automation" | "data" | "tools";

/**
 * Diferenciação obrigatória dos três níveis de uso real:
 * - professional: experiência profissional prática (Suzano / FLOW / VISCONF)
 * - project: tecnologias aplicadas em projetos pessoais (The Cube / SYNAPSE)
 * - study: conhecimentos em desenvolvimento / formação acadêmica e cursos
 */
export type TechUsageContext = "professional" | "project" | "study";

export interface Technology {
  id: string;
  name: string;
  category: TechCategoryId;
  context: TechUsageContext;
  /** Nível explícito apenas quando declarado no currículo (ex.: "basic"). */
  levelNote?: "basic";
  /** Projetos em que o uso está documentado. */
  usedIn?: ProjectId[];
  /** Exemplos concretos de aplicação verificada (PT-BR e EN). */
  usagePt?: string[];
  usageEn?: string[];
}

export type DiscoveryCardId = "currently" | "featured" | "achievements" | "impact";

export interface DiscoveryCardConfig {
  id: DiscoveryCardId;
  targetApp?: AppId;
  targetProject?: ProjectId;
}
