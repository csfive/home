import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'csfive-home',
    compatibilityDate: '2026-12-08',
    domains: ['csfive.org', 'www.csfive.org'],
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: '404-page',
    },
  },
})
