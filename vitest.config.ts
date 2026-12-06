import { fileURLToPath } from 'node:url'
import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      exclude: [...configDefaults.exclude, 'e2e/**', '.claude/**'],
      root: fileURLToPath(new URL('./', import.meta.url)),
      testTimeout: 30_000,
      // Hooks as long as tests: the global afterAll waits for dynamic imports (setup.ts), and a
      // lobby imports the whole game registry – under coverage on a busy runner that took over
      // the default 10 s (LinksLobby, failing the coverage job).
      hookTimeout: 30_000,
      setupFiles: ['./src/__tests__/setup.ts'],
      // `npm run test:coverage` (CI: for SonarQube Cloud). lcov is what SonarQube reads.
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,vue}'],
        exclude: ['src/**/__tests__/**', 'src/**/*.test.ts', 'src/**/*.d.ts'],
        reporter: ['lcov', 'text-summary'],
        reportsDirectory: 'coverage',
      },
    },
  }),
)
