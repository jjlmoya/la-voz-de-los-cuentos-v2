import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const metadataDirectory = fileURLToPath(new URL('../../metadata/', import.meta.url));
const catalogModule = fileURLToPath(new URL('./src/lib/catalog.ts', import.meta.url));

function sharedMetadataReload() {
  return {
    name: 'shared-metadata-reload',
    configureServer(server) {
      server.watcher.add(metadataDirectory);
      let timer;
      const onChange = (_event, file) => {
        if (!resolve(file).startsWith(metadataDirectory)) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          const modules = server.moduleGraph.getModulesByFile(catalogModule.replaceAll('\\', '/'));
          modules?.forEach(module => server.moduleGraph.invalidateModule(module));
          server.ws.send({ type: 'full-reload' });
        }, 150);
      };
      server.watcher.on('all', onChange);
      server.httpServer?.once('close', () => {
        clearTimeout(timer);
        server.watcher.off('all', onChange);
      });
    },
  };
}

export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
  server: { port: 4321 },
  vite: { plugins: [sharedMetadataReload()], optimizeDeps: { exclude: ['@gamebob/nora-violin'] } },
});
