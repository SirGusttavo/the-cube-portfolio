"use client";

import { Fragment, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useWindows } from "@/contexts/WindowManager";
import { useI18n } from "@/i18n/I18nProvider";
import { introStore } from "@/lib/cube/introStore";
import { sound } from "@/lib/sound";
import { completeCommand, runCommand } from "@/lib/terminal/commands";

type Entry =
  | { id: number; kind: "welcome" }
  | { id: number; kind: "input" | "output" | "error"; text: string };

const PROMPT = "visitor@the-cube:~$";
const LINK_PATTERN = /(https?:\/\/[^\s]+|\/resume\/[^\s]+\.pdf)/g;
const INITIAL_SUGGESTIONS = [
  "whoami",
  "projects",
  "architecture flow",
  "demo the-cube",
  "source synapse",
  "resume",
];

/** Texto com URLs externas e links locais de PDF clicáveis. Sem HTML injetado. */
function Linkified({ text }: { text: string }) {
  return (
    <>
      {text.split(LINK_PATTERN).map((part, i) => {
        if (/^https?:\/\//.test(part)) {
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-light underline underline-offset-2 hover:text-accent"
            >
              {part}
            </a>
          );
        }
        if (/^\/resume\/[^\s]+\.pdf$/.test(part)) {
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-light underline underline-offset-2 hover:text-accent"
            >
              {part}
            </a>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** Classifica a linha para oferecer hierarquia visual clara nas respostas do terminal. */
function outputLineClass(text: string): string {
  if (text.startsWith("▸ ")) return "font-medium text-ink";
  if (text.startsWith("★ ")) return "font-medium text-accent-light";
  if (/^\[[^\]]+\]/.test(text)) return "text-ink";
  return "text-ink-secondary";
}

/**
 * Camada BUILD — Terminal interativo seguro para consulta direta do portfólio.
 * Suporta autocomplete (Tab), histórico (↑↓), sugestões clicáveis e links diretos.
 */
export function TerminalApp() {
  const { t, locale, setLocale } = useI18n();
  const wm = useWindows();
  const [entries, setEntries] = useState<Entry[]>([{ id: 0, kind: "welcome" }]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [value, setValue] = useState("");
  const history = useRef<string[]>([]);
  const cursor = useRef<number | null>(null);
  const nextId = useRef(1);
  const input = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    input.current?.focus();
  }, []);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [entries]);

  const push = (...items: Array<Omit<Extract<Entry, { text: string }>, "id">>) =>
    setEntries((prev) => [
      ...prev,
      ...items.map((it) => ({ ...it, id: nextId.current++ })),
    ]);

  const execute = (raw: string) => {
    const line = raw.trim();
    setValue("");
    cursor.current = null;
    if (!line) return;

    const historySnapshot = [...history.current];
    if (history.current[history.current.length - 1] !== line) history.current.push(line);

    sound.play("command");
    const result = runCommand(line, {
      t,
      locale,
      now: new Date(),
      history: historySnapshot,
    });

    if (result.action?.type === "clear") {
      setEntries([]);
      setSuggestions(INITIAL_SUGGESTIONS);
      return;
    }

    push(
      { kind: "input", text: line },
      ...result.lines.map((text) => ({
        kind: result.error ? ("error" as const) : ("output" as const),
        text,
      })),
    );

    if (result.suggestions && result.suggestions.length > 0) {
      setSuggestions(result.suggestions);
    }

    if (result.action?.type === "open") wm.open(result.action.app);
    if (result.action?.type === "openProject")
      wm.openProject(result.action.project, result.action.tab);
    if (result.action?.type === "locale") setLocale(result.action.locale);
    if (result.action?.type === "tutorial") wm.openTutorial();
    if (result.action?.type === "resume") wm.openResume();
    if (result.action?.type === "recruiter") wm.openRecruiter();
    if (result.action?.type === "intro") introStore.start(true);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      execute(value);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const h = history.current;
      if (h.length === 0) return;
      let next: number | null;
      if (e.key === "ArrowUp")
        next = cursor.current === null ? h.length - 1 : Math.max(0, cursor.current - 1);
      else
        next =
          cursor.current === null || cursor.current >= h.length - 1
            ? null
            : cursor.current + 1;
      cursor.current = next;
      setValue(next === null ? "" : h[next]);
    } else if (e.key === "Tab") {
      e.preventDefault();
      const options = completeCommand(value);
      if (options.length === 1) {
        const only = options[0];
        const needsSpace = !only.includes(" ") || only.split(" ").length < 2;
        setValue(only + (needsSpace ? " " : ""));
      } else if (options.length > 1) {
        push(
          { kind: "input", text: value },
          { kind: "output", text: options.join("   ") },
        );
      }
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) {
      e.preventDefault();
      setEntries([]);
    }
  };

  return (
    <div
      className="flex h-full min-w-0 flex-col bg-black/45 font-mono text-[11.5px] leading-relaxed sm:text-[12.5px]"
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("a, button")) input.current?.focus();
      }}
    >
      <div
        role="log"
        aria-live="polite"
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-3 sm:p-4"
      >
        {entries.map((e) => (
          <div
            key={e.id}
            className={
              e.kind === "error"
                ? "break-words text-red-400"
                : e.kind === "input"
                  ? "mt-2.5 break-words text-ink first:mt-0"
                  : e.kind === "output"
                    ? `${outputLineClass(e.text)} break-words`
                    : "break-words"
            }
          >
            {e.kind === "welcome" ? (
              <span className="text-accent">{t("terminal.welcome")}</span>
            ) : e.kind === "input" ? (
              <>
                <span className="text-accent">{PROMPT}</span> {e.text}
              </>
            ) : (
              <span className="break-words whitespace-pre-wrap">
                <Linkified text={e.text} />
              </span>
            )}
          </div>
        ))}
        <div ref={end} />
      </div>

      {/* Sugestões contextuais clicáveis */}
      <div
        aria-label={t("terminal.suggestionsLabel")}
        className="flex shrink-0 flex-wrap gap-1.5 border-t border-line/35 bg-white/[0.015] px-3 py-2"
      >
        {suggestions.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => {
              execute(cmd);
              input.current?.focus();
            }}
            className="rounded-md border border-line/60 bg-white/[0.03] px-2 py-0.5 text-[11px] text-ink-secondary transition-colors hover:border-accent/70 hover:text-accent"
          >
            {cmd}
          </button>
        ))}
      </div>

      <div className="shrink-0 border-t border-line/40 p-2.5 sm:p-3">
        <label className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <span aria-hidden className="shrink-0 text-[11px] text-accent sm:text-[12.5px]">
            {PROMPT}
          </span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label={t("terminal.inputLabel")}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="send"
            className="min-w-0 flex-1 bg-transparent text-ink caret-accent outline-none"
          />
        </label>
        <p className="mt-1 text-[10px] break-words text-ink-muted">
          {t("terminal.hint")}
        </p>
      </div>
    </div>
  );
}
