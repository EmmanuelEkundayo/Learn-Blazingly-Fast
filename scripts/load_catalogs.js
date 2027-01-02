// Loads the content catalogs (and the page metadata helpers) in Node, for build scripts.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const NAMES = ['concepts', 'projects', 'roadmaps', 'cheatsheets', 'mathTricks', 'problems']

// Vite resolves the catalogs' import.meta.glob calls and extensionless imports
export async function loadCatalogs() {
  const vite = await createServer({
    root,
    configFile: false,
    appType: 'custom',
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const catalogs = await Promise.all(NAMES.map(async n => (await vite.ssrLoadModule(`/src/data/${n}/index.js`)).default))
    const seo = await vite.ssrLoadModule('/src/utils/seo.ts')
    return { ...Object.fromEntries(NAMES.map((n, i) => [n, catalogs[i]])), seo }
  } finally {
    await vite.close()
  }
}
