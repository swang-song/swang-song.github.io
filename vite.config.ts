/// <reference types="vitest/config" />
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// Real HTML pages (Resume, Portfolio, Support, and one for every work), not a
// single-page app: every page has its own address that can be shared and
// bookmarked, and GitHub Pages serves them with no routing tricks.
//
// base './' makes every asset link relative, so the same build works whether
// the site ends up at https://<user>.github.io/ or https://<user>.github.io/<repo>/
// or behind a custom domain. Nothing here needs to know the repository name.
const root = fileURLToPath(new URL('.', import.meta.url))
const pages = readdirSync(root).filter((file) => file.endsWith('.html'))

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: pages.map((file) => root + file),
    },
  },
  test: {
    environment: 'node',
  },
})
