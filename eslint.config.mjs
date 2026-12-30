import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // A landing e o jogo têm layouts raiz diferentes: ir de um para o outro já é uma carga completa,
    // e o script de boot de cada um depende disso. <a> diz exatamente o que acontece.
    rules: {
      '@next/next/no-html-link-for-pages': 'off',
      // Em métodos que existem para serem sobrescritos, o parâmetro sem uso começa com _.
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
  globalIgnores(['.claude/**', '.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**']),
]);
