import { describe, expect, it } from "vitest";
import { LOCALES, translate, type Locale } from "@/i18n";
import { COMMAND_NAMES, completeCommand, runCommand } from "./commands";

const ctxFor = (locale: Locale, history: string[] = []) => ({
  locale,
  now: new Date("2026-11-12T15:30:00Z"),
  history,
  t: (key: Parameters<typeof translate>[1], vars?: Record<string, string | number>) =>
    translate(locale, key, vars),
});
const pt = ctxFor("pt-BR");
const en = ctxFor("en");

function sampleInputFor(name: (typeof COMMAND_NAMES)[number]): string {
  switch (name) {
    case "open":
      return "open projects";
    case "lang":
      return "lang en";
    case "project":
      return "project synapse";
    case "architecture":
      return "architecture flow";
    case "demo":
      return "demo the-cube";
    case "source":
      return "source synapse";
    case "compare":
      return "compare flow synapse";
    case "find":
      return "find sap";
    default:
      return name;
  }
}

describe("runCommand", () => {
  it.each(LOCALES)("todos os comandos definidos respondem em %s", (locale) => {
    const ctx = ctxFor(locale, ["whoami"]);
    for (const name of COMMAND_NAMES) {
      const r = runCommand(sampleInputFor(name), ctx);
      expect(r.error, name).toBeFalsy();
      if (name !== "clear") expect(r.lines.join("").length, name).toBeGreaterThan(0);
    }
  });

  it("help lista todos os comandos e documenta os atalhos", () => {
    const text = runCommand("help", pt).lines.join("\n");
    for (const name of COMMAND_NAMES) expect(text).toContain(name);
    expect(text).toContain("Ctrl");
  });

  it("comando inválido gera mensagem de erro e sugere comando próximo em erros de digitação", () => {
    const badPt = runCommand("rm -rf /", pt);
    expect(badPt.error).toBe(true);
    expect(badPt.lines).toEqual(["comando não reconhecido: rm. Digite “help”."]);
    expect(runCommand("sudo", en).lines[0]).toBe(
      "command not recognized: sudo. Type “help”.",
    );
    const typo = runCommand("proejcts", pt);
    expect(typo.error).toBe(true);
    expect(typo.lines[0]).toContain("projects");
    expect(typo.suggestions?.[0]).toBe("projects");
    expect(runCommand("resum", en).lines[0]).toContain("resume");
  });

  it("não executa nada além da tabela: entradas perigosas são só 'não reconhecidas'", () => {
    for (const evil of [
      "$(whoami)",
      "help; ls",
      "`id`",
      "../etc/passwd",
      "eval(1)",
      "<script>",
    ]) {
      const r = runCommand(evil, pt);
      expect(r.action).toBeUndefined();
    }
  });

  it("entrada vazia não faz nada; maiúsculas e espaços extras são tolerados", () => {
    expect(runCommand("   ", pt)).toEqual({ lines: [] });
    expect(runCommand("  HELP  ", pt).lines[0]).toContain("Comandos disponíveis");
  });

  it("open navega para áreas válidas ou projetos diretos e rejeita destinos inválidos", () => {
    expect(runCommand("open terminal", pt).action).toEqual({
      type: "open",
      app: "terminal",
    });
    expect(runCommand("open PROJECTS", pt).action).toEqual({
      type: "open",
      app: "projects",
    });
    expect(runCommand("open synapse", pt).action).toEqual({
      type: "openProject",
      project: "synapse",
    });
    const bad = runCommand("open nada", pt);
    expect(bad.error).toBe(true);
    expect(bad.action).toBeUndefined();
    expect(runCommand("open", pt).error).toBe(true);
  });

  it("project consulta detalhes sem precisar abrir janelas", () => {
    const syn = runCommand("project synapse", pt);
    expect(syn.error).toBeFalsy();
    expect(syn.action).toBeUndefined();
    expect(syn.lines.join("\n")).toContain("SYNAPSE");
    expect(syn.lines.join("\n")).toContain("PolicyEngine");
    expect(syn.lines.join("\n")).toContain("WorkOrderOrchestrator");
    expect(runCommand("project inexistente", en).error).toBe(true);
  });

  it("compare compara dois projetos diretamente no terminal", () => {
    const cmp = runCommand("compare flow synapse", en);
    expect(cmp.error).toBeFalsy();
    const out = cmp.lines.join("\n");
    expect(out).toContain("FLOW");
    expect(out).toContain("SYNAPSE");
    expect(runCommand("compare flow", pt).error).toBe(true);
  });

  it("find pesquisa projetos, stack, formação e experiência ignorando acentos", () => {
    const hits = runCommand("find automacao", pt);
    expect(hits.error).toBeFalsy();
    expect(hits.lines.length).toBeGreaterThan(1);
    expect(runCommand("find xyzzy_inexistente", en).lines[0]).toContain("no matches");
  });

  it("resume, architecture, demo, source, recruiter, intro e tutorial disparam as ações corretas", () => {
    const res = runCommand("resume", pt);
    expect(res.lines.join("\n")).toContain("/resume/gustavo-morais-pt-BR.pdf");
    expect(res.action).toEqual({ type: "resume" });

    expect(runCommand("architecture flow", pt).action).toEqual({
      type: "openProject",
      project: "flow",
      tab: "architecture",
    });
    expect(runCommand("demo the-cube", en).action).toEqual({
      type: "openProject",
      project: "the-cube",
      tab: "demo",
    });
    expect(runCommand("source synapse", en).action).toEqual({
      type: "openProject",
      project: "synapse",
      tab: "source",
    });
    expect(runCommand("recruiter", pt).action).toEqual({ type: "recruiter" });
    expect(runCommand("intro", en).action).toEqual({ type: "intro" });

    expect(runCommand("timeline", en).lines.join("\n")).toContain("Suzano S.A.");
    expect(runCommand("achievements", pt).lines.join("\n")).toContain("Summit PRO+");
    expect(runCommand("impact", en).lines.join("\n")).toContain("VISCONF");
    expect(
      runCommand("history", ctxFor("pt-BR", ["whoami", "projects"])).lines.join("\n"),
    ).toContain("projects");
    expect(runCommand("tutorial", pt).action).toEqual({ type: "tutorial" });
  });

  it("easter eggs seguros (cube, motto, status) respondem sem executar código", () => {
    for (const egg of ["cube", "motto", "status"]) {
      const res = runCommand(egg, pt);
      expect(res.error).toBeFalsy();
      expect(res.action).toBeUndefined();
      expect(res.lines.length).toBeGreaterThan(0);
    }
  });

  it("lang troca de idioma (com aliases) e confirma no idioma novo", () => {
    const r = runCommand("lang en", pt);
    expect(r.action).toEqual({ type: "locale", locale: "en" });
    expect(r.lines[0]).toBe("language changed to English");
    expect(runCommand("lang pt", en).action).toEqual({ type: "locale", locale: "pt-BR" });
    expect(runCommand("lang klingon", pt).error).toBe(true);
  });

  it("clear devolve a ação de limpar", () => {
    expect(runCommand("clear", pt).action).toEqual({ type: "clear" });
  });

  it("date segue o idioma", () => {
    expect(runCommand("date", pt).lines[0]).toMatch(/novembro/i);
    expect(runCommand("date", en).lines[0]).toMatch(/November/);
  });

  it("projects lista FLOW, VISCONF (sem Engine), SYNAPSE, The Cube e não contém fork", () => {
    const text = runCommand("projects", pt).lines.join("\n");
    expect(text).toContain("FLOW");
    expect(text).toContain("VISCONF");
    expect(text).not.toContain("VISCONF Engine");
    expect(text).toContain("SYNAPSE");
    expect(text).toContain("The Cube");
    expect(text.toLowerCase()).not.toContain("picture-in-picture");
    expect(text.toLowerCase()).not.toContain("fork");
  });

  it("contact usa o e-mail e telefone atuais, sem vazamento do e-mail antigo", () => {
    const text = runCommand("contact", pt).lines.join("\n");
    expect(text).toContain("gmorais.net@outlook.com");
    expect(text).toContain("(11) 93024-5441");
    for (const ctx of [pt, en])
      for (const name of COMMAND_NAMES) {
        expect(runCommand(sampleInputFor(name), ctx).lines.join("\n")).not.toContain(
          "gustavo28",
        );
      }
  });
});

describe("completeCommand", () => {
  it("completa comandos por prefixo", () => {
    expect(completeCommand("he")).toEqual(["help"]);
    expect(completeCommand("e")).toEqual(["experience", "education"]);
    expect(completeCommand("zzz")).toEqual([]);
  });
  it("completa argumentos de open, project, architecture, demo, source, compare e lang", () => {
    expect(completeCommand("open te")).toEqual(["open tech", "open terminal"]);
    expect(completeCommand("open syn")).toEqual(["open synapse"]);
    expect(completeCommand("project fl")).toEqual(["project flow"]);
    expect(completeCommand("architecture vi")).toEqual(["architecture visconf"]);
    expect(completeCommand("demo the")).toEqual(["demo the-cube"]);
    expect(completeCommand("source syn")).toEqual(["source synapse"]);
    expect(completeCommand("compare flow sy")).toEqual(["compare flow synapse"]);
    expect(completeCommand("lang p")).toEqual(["lang pt-BR"]);
  });
  it("não completa argumentos de outros comandos", () => {
    expect(completeCommand("help x")).toEqual([]);
  });
});
