import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/* GitHub Pages 는 `https://<계정>.github.io/<저장소>/` 아래에 올라간다 — 배포 워크플로가 `PAGES_BASE=/<저장소>/` 를 넘긴다(로컬 = `/`). */
export default defineConfig({
  base: process.env.PAGES_BASE ?? "/",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  /* 계산기(`highs`)는 wasm 을 `new URL(…, import.meta.url)` 로 찾는다 — 사전 번들에서 빼야 그 주소가 산다(주소는 `highs/runtime?url` 로도 넘긴다). */
  optimizeDeps: { exclude: ["highs"] },
  worker: { format: "es" },
});
