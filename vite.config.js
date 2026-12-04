import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {base} from './scripts/build-config.mjs';
export default defineConfig({base,plugins:[react(),tailwindcss()]});
