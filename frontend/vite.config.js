import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * Configuração do Vite.
 *
 * `base: "./"` gera caminhos relativos no build, para a aplicação funcionar
 * tanto na raiz de um domínio quanto em subpasta (GitHub Pages) — e também
 * aberta direto do disco, já que as rotas usam hash.
 *
 * Os dados vêm da API Spring Boot, no endereço definido em VITE_API_URL
 * (padrão http://localhost:8080).
 */
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
