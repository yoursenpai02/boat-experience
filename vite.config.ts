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

function scanSequenceDirectory(rootDir: string, folderName: string): string[] {
  const dir = path.resolve(rootDir, folderName);
  if (!fs.existsSync(dir)) return [];

  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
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

  return entries.map((name) => `./${folderName}/${name}`);
}

function sequenceFramesPlugin(): Plugin {
  const sequences: Record<string, string> = {
    'virtual:hero-frames': 'frames',
    'virtual:exploded-frames': 'frames_60fps',
  };
  let rootDir = process.cwd();
  let outDir = 'dist';

  return {
    name: 'boat-sequence-frames',
    configResolved(config) {
      rootDir = config.root;
      outDir = config.build.outDir;
    },
    resolveId(id) {
      if (id in sequences) return `\0${id}`;
      return null;
    },
    load(id) {
      for (const [virtualId, folderName] of Object.entries(sequences)) {
        if (id === `\0${virtualId}`) {
          const list = scanSequenceDirectory(rootDir, folderName);
          const exportName = virtualId === 'virtual:hero-frames' ? 'HERO_FRAMES' : 'EXPLODED_FRAMES';
          return `export const ${exportName} = ${JSON.stringify(list)};\n`;
        }
      }
      return null;
    },
    configureServer(server) {
      for (const folderName of Object.values(sequences)) {
        const prefix = `/${folderName}`;
        server.middlewares.use(prefix, (req, res, next) => {
          const rel = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '');
          if (!rel) return next();
          const baseFolder = path.resolve(rootDir, folderName);
          const filePath = path.resolve(baseFolder, rel);
          if (!filePath.startsWith(baseFolder) || !fs.existsSync(filePath)) {
            return next();
          }
          const ext = path.extname(filePath).toLowerCase();
          res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
          res.setHeader('Cache-Control', 'public, max-age=3600');
          fs.createReadStream(filePath).pipe(res);
        });
      }
    },
    closeBundle() {
      for (const folderName of Object.values(sequences)) {
        const srcDir = path.resolve(rootDir, folderName);
        const destDir = path.resolve(rootDir, outDir, folderName);
        if (fs.existsSync(srcDir)) {
          fs.cpSync(srcDir, destDir, { recursive: true, force: true });
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), sequenceFramesPlugin()],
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
