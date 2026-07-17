import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.ts'],
    clearMocks: true,
    restoreMocks: true
  },
  resolve: {
    alias: {
      vscode: resolve(__dirname, 'test/mocks/vscode.ts')
    }
  }
});
