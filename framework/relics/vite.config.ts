// Bundles the relic evaluator with NouSR's resolver settings (Fribbels' sources import through tsconfig path aliases).
// Build from tools/nousr:  node node_modules/vite/bin/vite.js build --config ../../framework/relics/vite.config.ts
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const nousr = resolve(import.meta.dirname, '../../tools/nousr')
const fribbelsRoot = resolve(nousr, 'vendor/hsr-optimizer')

export default {
  root: nousr,
  resolve: {
    tsconfigPaths: true,
    alias: { 'cross-fetch': resolve(fribbelsRoot, 'src/lib/utils/nativeFetch.ts') },
  },
  ssr: { noExternal: true },
  build: {
    ssr: true,
    outDir: resolve(import.meta.dirname, 'dist'),
    emptyOutDir: false,
    target: 'node24',
    rollupOptions: {
      input: Object.fromEntries(
        ['evaluate', 'predict']
          .filter(n => existsSync(resolve(import.meta.dirname, `${n}.ts`)))
          .map(n => [n, resolve(import.meta.dirname, `${n}.ts`)]),
      ),
      output: { entryFileNames: '[name].js', format: 'es' },
      onwarn(warning, warn) {
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning)
      },
    },
  },
}
