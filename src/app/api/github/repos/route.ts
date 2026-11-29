import { profile } from "@/data/profile";
import { fetchGithubRepos } from "@/lib/github";

/** Cache padrão de 1 h no servidor; `?refresh=1` força nova consulta com cooldown de 30 s. */
export const revalidate = 3600;

const MANUAL_REFRESH_COOLDOWN_MS = 30_000;
let lastForcedFetchAt = 0;

export async function GET(request?: Request) {
  const url = request ? new URL(request.url) : null;
  const wantsRefresh = url?.searchParams.get("refresh") === "1";
  const now = Date.now();
  const bypassCache =
    wantsRefresh && now - lastForcedFetchAt >= MANUAL_REFRESH_COOLDOWN_MS;
  if (bypassCache) lastForcedFetchAt = now;

  const result = await fetchGithubRepos(fetch, {
    // GITHUB_API_URL só existe para testes locais com um servidor falso.
    base: process.env.GITHUB_API_URL ?? "https://api.github.com",
    user: profile.githubUser,
    // Opcional e exclusivo do servidor: sobe a cota de 60 para 5000 req/h.
    token: process.env.GITHUB_TOKEN,
    bypassCache,
  });

  if (!result.ok) {
    return Response.json(
      { error: result.code },
      {
        status: result.code === "rate_limited" ? 429 : 502,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
  return Response.json(
    { repos: result.repos, fetchedAt: new Date().toISOString() },
    bypassCache ? { headers: { "Cache-Control": "no-store" } } : undefined,
  );
}
