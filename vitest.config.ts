import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      include: ['src/game/**/*.ts', 'src/input/**/*.ts'],
      exclude: ['src/game/characters/index.ts', 'src/game/app.ts', 'src/game/types.ts'],
      thresholds: {
        lines: 80,
        functions: 80,
        statements: 80,
        branches: 80
      }
    }
  }
})
