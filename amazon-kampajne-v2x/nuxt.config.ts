// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import type { NuxtPage } from "nuxt/schema";

const currentDir = dirname(fileURLToPath(import.meta.url));
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  routeRules: {
    '/dashboard': { redirect: '/panel' }

  },
  ///
  nitro: {
    experimental: {
      websocket: true
    },
    replace: {
      'import * as process': 'import * as processUnused',
    },
  },
  runtimeConfig: {
    secretKey: process.env.SECRET_KEY || "6332a8974d7057b1f6bc9bca778f29b8329b6c5f817113dea0534557257a8936",
    database_url: process.env.DATABASE_URL,
    public: {
      appUrl: process.env.APP_URL
    }
  },
  ///
  app: {
    head: {
      title: "Amazon Kampanje",
      link: [{ rel: "icon", type: "image/x-icon", href: "/favicon.ico" }],
    },
  },
  ///
  css: [
    "@@/node_modules/animate.css/animate.css",
    "~/assets/styles/app.scss"],
  alias: {
    "@sym": resolve(currentDir, "node_modules/symmetrix"),
  },
  ///
  modules: ['@pinia/nuxt', "@nuxt/fonts"],
  pinia: {
    storesDirs: ['./app/stores/**'],
  },
  hooks: {
    'pages:extend'(pages) {
      function setMeta(pages: NuxtPage[]) {
        for (const page of pages) {
          if (page.path.startsWith("/panel")) {
            page.meta ||= {}
            page.meta.layout = 'panel-layout'
          }
          if (page.children) {
            setMeta(page.children)
          }
        }
      }
      setMeta(pages)
    }
  }
})