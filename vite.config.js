import { defineConfig, loadEnv } from 'vite';
import { resourceHints } from './scripts/resource-hints.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [resourceHints(env.VITE_API_URL || 'http://localhost:3001/api', env.VITE_SUPABASE_URL)],
    // Reserved for Vite's fingerprinted output; do not copy public files here.
    build: { assetsInlineLimit: 0, assetsDir: 'assets/fingerprinted' },
  };
});
