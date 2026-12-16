import { describe, expect, it } from "vitest";
import { discoveryCards } from "@/data/discovery";
import { courses, education, experience, spokenLanguages } from "@/data/experience";
import { CONTACT_EMAIL_SUBJECT, CONTACT_MAILTO_HREF, profile } from "@/data/profile";
import {
  complementaryProjects,
  featuredProjects,
  findProject,
  projects,
} from "@/data/projects";
import { buildResumeContent } from "@/data/resume";
import {
  SIMULATOR_AGENTS,
  SYNAPSE_ARCHITECTURE_LAYERS,
  SYNAPSE_CAPABILITIES,
  SYNAPSE_ENGINEERING_PRINCIPLES,
  SYNAPSE_EVOLUTION,
  SYNAPSE_METRICS,
  SYNAPSE_PARADIGMS,
  SYNAPSE_SIMULATOR_SCENARIOS,
} from "@/data/synapseShowcase";
import { technologies } from "@/data/technologies";
import { LOCALES, translate, type TKey } from "@/i18n";
import { INTRO_DURATION_MS, introStore } from "@/lib/cube/introStore";
import { DEFAULT_VOLUME, SOUNDTRACK_URL, sound } from "@/lib/sound";

describe("integridade dos dados do portfólio", () => {
  it("usa a assinatura oficial EXPLORE. DISCOVER. BUILD. e dados de contato atualizados", () => {
    expect(profile.tagline).toBe("EXPLORE. DISCOVER. BUILD.");
    expect(profile.email).toBe("gmorais.net@outlook.com");
    expect(profile.phone).toBe("(11) 93024-5441");
    expect(profile.location).toBe("Mogi das Cruzes, SP");
    expect(CONTACT_EMAIL_SUBJECT).toBe("Oportunidade Profissional");
    expect(CONTACT_MAILTO_HREF).toBe(
      "mailto:gmorais.net@outlook.com?subject=Oportunidade%20Profissional",
    );
    expect(CONTACT_MAILTO_HREF).not.toContain("body=");
  });

  it("destaca FLOW, VISCONF, SYNAPSE e THE CUBE sem forks nem sufixo Engine", () => {
    expect(featuredProjects.map((p) => p.id)).toEqual([
      "flow",
      "visconf",
      "synapse",
      "the-cube",
    ]);
    expect(complementaryProjects.map((p) => p.id)).toEqual(["python-course"]);

    const serialized = JSON.stringify(projects);
    expect(serialized).not.toContain("VISCONF Engine");
    expect(serialized.toLowerCase()).not.toContain("picture-in-picture");
    expect(serialized.toLowerCase()).not.toContain("boryssey");

    const flow = findProject("flow")!;
    expect(flow.modules?.map((m) => m.name)).toContain("VISCONF");
    expect(flow.modules?.map((m) => m.name)).not.toContain("VISCONF Engine");
  });

  it("métricas dos 6 módulos do FLOW possuem processo, antes, depois, unidade e condições em PT-BR e EN", () => {
    const flow = findProject("flow")!;
    for (const locale of LOCALES) {
      for (const mod of flow.modules ?? []) {
        for (const field of ["process", "before", "after", "unit", "conditions"]) {
          const val = translate(
            locale,
            `projects.flow.modules.${mod.id}.${field}` as TKey,
          );
          expect(val.trim().length, `${locale}:${mod.id}.${field}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("todos os Info Cards da camada DISCOVER têm textos completos (incluindo indicadores p1/p2)", () => {
    expect(discoveryCards).toHaveLength(4);
    for (const locale of LOCALES) {
      for (const card of discoveryCards) {
        for (const field of [
          "eyebrow",
          "badge",
          "title",
          "teaser",
          "body",
          "p1",
          "p2",
          "cta",
        ]) {
          const val = translate(locale, `discovery.${card.id}.${field}` as TKey);
          expect(val.trim().length, `${locale}:${card.id}.${field}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("reconcilia experiência, formação (Junho/2028), 6 cursos, idiomas e currículo de TI de fonte única", () => {
    expect(experience[0].organization).toBe("Suzano S.A.");
    expect(education.map((e) => e.id)).toEqual(["etec", "cruzeiro"]);
    expect(translate("pt-BR", "experience.cruzeiroNote")).toContain("Junho/2028");
    expect(translate("en", "experience.cruzeiroNote")).toContain("June 2028");
    expect(courses).toHaveLength(6);
    expect(courses.some((c) => c.id === "febrace-ic" && c.year === 2024)).toBe(true);
    expect(spokenLanguages).toHaveLength(2);

    const resume = buildResumeContent(experience, courses);
    expect(resume["pt-BR"].experience.header).toContain(
      "Jovem Aprendiz de Controle de Processos",
    );
    expect(resume.en.experience.header).toContain("Process Control Apprentice");
    expect(resume["pt-BR"].projects.map((p) => p.title.split(" — ")[0])).toEqual([
      "SYNAPSE",
      "VISCONF",
      "The Cube",
      "Lot Miner",
    ]);
    expect(resume.en.projects.map((p) => p.title.split(" — ")[0])).toEqual([
      "SYNAPSE",
      "VISCONF",
      "The Cube",
      "Lot Miner",
    ]);
    expect(resume["pt-BR"].education[1].detail).toContain("Jun/2028");
    expect(resume.en.education[1].detail).toContain("Jun 2028");
    expect(resume["pt-BR"].courses).toHaveLength(courses.length);
    expect(resume.en.courses).toHaveLength(courses.length);
    expect(resume["pt-BR"].footer).toContain("12/2026");
    expect(resume.en.footer).toContain("12/2026");

    expect(
      technologies.some((t) => t.id === "typescript" && t.context === "project"),
    ).toBe(true);
    expect(technologies.some((t) => t.id === "java" && t.levelNote === "basic")).toBe(
      true,
    );
    expect(technologies.some((t) => t.id === "vba" && t.levelNote === "basic")).toBe(
      true,
    );
    expect(technologies.some((t) => t.id === "sql" && t.levelNote === "basic")).toBe(
      true,
    );
    expect(technologies.some((t) => t.id === "power-query")).toBe(true);
  });

  it("mapeia repositórios reais do GitHub e demo verificada apenas onde existe", () => {
    const cube = findProject("the-cube")!;
    const flow = findProject("flow")!;
    const synapse = findProject("synapse")!;
    expect(cube.repoName).toBe("the-cube-portfolio");
    expect(cube.demoUrl).toBe("https://the-cube-portfolio.vercel.app");
    expect(flow.repoName).toBe("python_automation_process");
    expect(flow.demoUrl).toBeUndefined();
    expect(synapse.repoName).toBe("synapse");
    expect(synapse.demoUrl).toBeUndefined();
  });

  it("abertura 3D tem duração entre 4 e 6 s e inicia em 'pending' para evitar flash do desktop", () => {
    expect(INTRO_DURATION_MS).toBeGreaterThanOrEqual(4000);
    expect(INTRO_DURATION_MS).toBeLessThanOrEqual(6000);
    expect(introStore.getServerSnapshot().phase).toBe("pending");
  });

  it("trilha Quiet Worlds (V2) usa o WAV original em volume inicial de 10% e sem identidade industrial", () => {
    expect(SOUNDTRACK_URL).toBe("/audio/the_cube_quiet_worlds_v2.wav");
    expect(DEFAULT_VOLUME).toBe(0.1);
    expect(sound.getServerSnapshot()).toBe(true);
    expect(sound.getServerState().ambient).toBe(true);
    expect(sound.getServerState().volume).toBe(0.1);
    expect(sound.getServerState().playing).toBe(false);
    expect(translate("pt-BR", "audio.trackTitle")).toContain("Quiet Worlds");
    expect(translate("en", "audio.trackTitle")).toContain("Quiet Worlds");
    expect(translate("pt-BR", "audio.ambient").toLowerCase()).not.toContain("industrial");
    expect(translate("en", "audio.ambient").toLowerCase()).not.toContain("industrial");
  });

  it("exibe o reconhecimento exato de colaboração do VISCONF com João Pedro Gama em PT-BR e EN", () => {
    const ptFull = `${translate("pt-BR", "projects.visconf.collabBefore")}João Pedro Gama${translate("pt-BR", "projects.visconf.collabAfter")}`;
    const enFull = `${translate("en", "projects.visconf.collabBefore")}João Pedro Gama${translate("en", "projects.visconf.collabAfter")}`;
    expect(ptFull).toBe(
      "Desenvolvido em parceria com João Pedro Gama. Clique no nome para conhecer seu LinkedIn e descobrir mais sobre seus projetos.",
    );
    expect(enFull).toBe(
      "Developed in collaboration with João Pedro Gama. Click his name to visit his LinkedIn profile and explore his other projects.",
    );
  });

  it("padroniza a marca como The Cube sem ocorrências visíveis de THE CUBE", () => {
    expect(findProject("the-cube")?.name).toBe("The Cube");
    expect(translate("pt-BR", "meta.title")).toContain("The Cube");
    expect(translate("en", "meta.title")).toContain("The Cube");
    expect(translate("pt-BR", "meta.title")).not.toContain("THE CUBE");
    expect(translate("en", "meta.title")).not.toContain("THE CUBE");
    expect(translate("pt-BR", "terminal.welcome")).toContain("The Cube");
    expect(translate("en", "terminal.welcome")).toContain("The Cube");
  });

  it("mantém a arquitetura de 8 camadas, evolução real e simulador de 9 etapas do SYNAPSE íntegros em PT-BR e EN", () => {
    expect(SYNAPSE_METRICS.length).toBeGreaterThanOrEqual(4);
    expect(SYNAPSE_PARADIGMS.map((p) => p.id)).toEqual([
      "chatbot",
      "aggregator",
      "synapse",
    ]);
    expect(SYNAPSE_ARCHITECTURE_LAYERS).toHaveLength(8);
    expect(SYNAPSE_CAPABILITIES).toHaveLength(6);
    expect(SYNAPSE_ENGINEERING_PRINCIPLES.length).toBeGreaterThanOrEqual(4);
    expect(SYNAPSE_EVOLUTION.some((s) => s.status === "planned")).toBe(true);
    expect(SYNAPSE_EVOLUTION.some((s) => s.status === "implemented")).toBe(true);

    const layerIds = new Set(SYNAPSE_ARCHITECTURE_LAYERS.map((l) => l.id));
    for (const layer of SYNAPSE_ARCHITECTURE_LAYERS) {
      expect(layer.responsibility.pt.trim().length).toBeGreaterThan(0);
      expect(layer.responsibility.en.trim().length).toBeGreaterThan(0);
      expect(layer.components.length).toBeGreaterThan(0);
      expect(layer.examples.pt.length).toBeGreaterThan(0);
      expect(layer.examples.en.length).toBeGreaterThan(0);
      for (const target of layer.connectsTo) {
        expect(layerIds.has(target), `invalid connection ${layer.id} -> ${target}`).toBe(
          true,
        );
      }
    }

    const agentIds = new Set(SIMULATOR_AGENTS.map((a) => a.id));
    expect(SYNAPSE_SIMULATOR_SCENARIOS.length).toBeGreaterThanOrEqual(2);
    for (const scenario of SYNAPSE_SIMULATOR_SCENARIOS) {
      expect(scenario.steps).toHaveLength(9);
      const approvalSteps = scenario.steps.filter((s) => s.requiresHumanApproval);
      expect(approvalSteps).toHaveLength(1);
      expect(approvalSteps[0].index).toBe(8);
      for (const step of scenario.steps) {
        expect(agentIds.has(step.agentId)).toBe(true);
        expect(layerIds.has(step.layerId)).toBe(true);
        expect(step.summary.pt.trim().length).toBeGreaterThan(0);
        expect(step.summary.en.trim().length).toBeGreaterThan(0);
      }
    }

    expect(translate("pt-BR", "projects.statuses.active")).toContain("Stage 6.4");
    expect(translate("en", "projects.statuses.active")).toContain("Stage 6.4");
  });
});
