// Bundles the optimizer with NouSR's resolver settings (Fribbels' sources import through tsconfig path aliases).
// Build from tools/nousr:  node node_modules/vite/bin/vite.js build --config ../../framework/optimizer/vite.config.ts
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const nousr = resolve(import.meta.dirname, '../../tools/nousr')
const fribbelsRoot = resolve(nousr, 'vendor/hsr-optimizer')

export default {
  root: nousr,
  // NouSR finds its repository root by walking up from its own module (src/paths.ts); in this bundle that would start in
  // framework/optimizer/dist, so point it at tools/nousr instead.
  plugins: [
    {
      name: 'nousr-root',
      transform(code: string, id: string) {
        if (!/[\\/]src[\\/]paths\.ts$/.test(id)) return null
        return code.replace('findRoot(import.meta.dirname)', `findRoot(${JSON.stringify(nousr)})`)
      },
    },
  ],
  // (The empty-field crash once patched here as a bundle-only hot-fix is fixed in NouSR itself: Battle.highestHpAmong and
  // the Silver Wolf LV.999 kit, 2026-12-05, regression test in src/battle/stage.test.ts.)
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
        ['optimize', 'probe']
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
