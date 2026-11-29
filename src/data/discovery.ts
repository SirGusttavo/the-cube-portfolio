import type { DiscoveryCardConfig } from "@/types/content";

/**
 * Info Cards da camada DISCOVER.
 * Os textos e badges traduzíveis ficam em `discovery.<id>.*` nos dicionários i18n.
 */
export const discoveryCards: readonly DiscoveryCardConfig[] = [
  {
    id: "currently",
    targetProject: "synapse",
  },
  {
    id: "featured",
    targetProject: "flow",
  },
  {
    id: "achievements",
    targetProject: "visconf",
  },
  {
    id: "impact",
    targetApp: "experience",
  },
];
