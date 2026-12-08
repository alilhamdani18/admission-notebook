import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@backend': fileURLToPath(new URL('../backend', import.meta.url)),
      '@supabase/supabase-js': fileURLToPath(
        new URL('./node_modules/@supabase/supabase-js', import.meta.url)
      ),
    },
  },
  server: {
    fs: {
      allow: ['..'],
    },
  },
});