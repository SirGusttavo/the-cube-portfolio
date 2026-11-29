import { useCallback, useEffect, useRef, useState } from "react";
import { loadRepos, type GithubResult } from "@/lib/github";

function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null; // acesso bloqueado pelo navegador
  }
}

/**
 * Gerencia a consulta ao `/api/github/repos`.
 * - `result === null`: carregamento inicial.
 * - `refreshing`: atualização manual em andamento (`UPDATE FROM GITHUB`) sem apagar os dados já exibidos.
 * - `refresh()` / `retry()`: força nova requisição ignorando o cache local.
 */
export function useGithubRepos() {
  const [result, setResult] = useState<GithubResult | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);

  const run = useCallback((force: boolean) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    if (force) setRefreshing(true);

    loadRepos({
      fetchFn: (input, init) => window.fetch(input, init),
      storage: safeStorage(),
      signal: controller.signal,
      force,
    })
      .then((r) => {
        if (!controller.signal.aborted) {
          setResult(r);
          setRefreshing(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setRefreshing(false);
      });
  }, []);

  useEffect(() => {
    queueMicrotask(() => run(false));
    return () => controllerRef.current?.abort();
  }, [run]);

  const refresh = useCallback(() => run(true), [run]);

  return { result, refreshing, refresh, retry: refresh };
}
