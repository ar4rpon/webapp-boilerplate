import fbtee from '@nkzw/vite-plugin-fbtee';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { voidReact } from '@void/react/plugin';
import { fate } from 'react-fate/vite';
import { defineConfig, lazyPlugins } from 'vite-plus';
import { voidPlugin } from 'void';

const isTest = process.env.NODE_ENV === 'test' || process.env.VITEST;

export default defineConfig({
  test: { include: ['src/**/*.test.ts', 'src/**/__tests__/**/*.ts'] },
  environments: {
    void_worker: {
      optimizeDeps: {
        exclude: [
          '@nkzw/fate/client',
          '@nkzw/fate/server',
          'react-fate/client',
          'void-fate/react',
          'void-fate/server',
        ],
      },
    },
  },
  optimizeDeps: {
    exclude: ['@nkzw/fate/client', 'react-fate/client', 'void-fate/react'],
  },
  plugins: [
    ...(lazyPlugins(() => [
      fbtee(),
      tailwindcss(),
      ...(isTest
        ? [react({ compiler: true })]
        : [voidPlugin(), voidReact({ react: { compiler: true } })]),
    ]) ?? []),
    fate({
      module: './src/fate/server.ts',
      transport: 'void',
    }),
  ],
  server: { port: 6001 },
  ssr: { noExternal: ['void-fate'] },
});
