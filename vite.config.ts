import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const MIME_TYPES: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

function scanFramesDirectory(rootDir: string): string[] {
  const framesDir = path.resolve(rootDir, 'frames');
  if (!fs.existsSync(framesDir)) return [];

  const entries = fs
    .readdirSync(framesDir, { withFileTypes: true })
    .filter((d) => d.isFile() && /\.(webp|png|jpe?g)$/i.test(d.name))
    .map((d) => d.name)
    .sort((a, b) => {
      const numA = Number(a.match(/(\d+)(?=\.[^.]+$)/)?.[1] ?? NaN);
      const numB = Number(b.match(/(\d+)(?=\.[^.]+$)/)?.[1] ?? NaN);
      if (Number.isFinite(numA) && Number.isFinite(numB) && numA !== numB) {
        return numA - numB;
      }
      return a.localeCompare(b, undefined, { numeric: true });
    });

  return entries.map((name) => `./frames/${name}`);
}

function heroFramesPlugin(): Plugin {
  const virtualId = 'virtual:hero-frames';
  const resolvedVirtualId = `\0${virtualId}`;
  let rootDir = process.cwd();
  let outDir = 'dist';

  return {
    name: 'boat-hero-frames-sequence',
    configResolved(config) {
      rootDir = config.root;
      outDir = config.build.outDir;
    },
    resolveId(id) {
      if (id === virtualId) return resolvedVirtualId;
      return null;
    },
    load(id) {
      if (id === resolvedVirtualId) {
        const frames = scanFramesDirectory(rootDir);
        return `export const HERO_FRAMES = ${JSON.stringify(frames)};\n`;
      }
      return null;
    },
    configureServer(server) {
      server.middlewares.use('/frames', (req, res, next) => {
        const rel = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '');
        if (!rel) return next();
        const filePath = path.resolve(rootDir, 'frames', rel);
        if (!filePath.startsWith(path.resolve(rootDir, 'frames')) || !fs.existsSync(filePath)) {
          return next();
        }
        const ext = path.extname(filePath).toLowerCase();
        res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        fs.createReadStream(filePath).pipe(res);
      });
    },
    closeBundle() {
      const srcFramesDir = path.resolve(rootDir, 'frames');
      const destFramesDir = path.resolve(rootDir, outDir, 'frames');
      if (fs.existsSync(srcFramesDir)) {
        fs.cpSync(srcFramesDir, destFramesDir, { recursive: true, force: true });
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), heroFramesPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'motion-vendor': ['motion'],
          'gsap-vendor': ['gsap'],
        },
      },
    },
  },
});
