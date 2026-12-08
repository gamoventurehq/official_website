import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  accountId: "85c889b01a416b9f37532a3aa495fd33",
  worker: defineWorker({
    name: "gamoventure-portfolio",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-08",
    domains: ["www.gamoventure.in"],
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
    },
  }),
});
