// @ts-check
import { defineConfig } from 'astro/config';

// Domínio ainda não definido: ajuste `site` antes de publicar.
export default defineConfig({
  site: 'https://oriel.caedral.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
