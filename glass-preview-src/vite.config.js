import {defineConfig} from 'vite';
import tailwindcss from '@tailwindcss/vite';
import {viteSingleFile} from 'vite-plugin-singlefile';
import {fileURLToPath} from 'node:url';
export default defineConfig({base:'./',resolve:{alias:{'@':fileURLToPath(new URL('./src',import.meta.url))}},plugins:[tailwindcss(),viteSingleFile()],esbuild:{jsx:'automatic'},build:{outDir:'../glass-preview',emptyOutDir:true}});
