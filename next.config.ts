import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No dejar que Next.js escriba en AGENTS.md: ese archivo es el contrato de trabajo de Andrew.
  agentRules: false,
  experimental: { agentUpgrade: false },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // La raíz del proyecto es esta carpeta (evita confundirse con otros archivos de la carpeta de arriba).
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
