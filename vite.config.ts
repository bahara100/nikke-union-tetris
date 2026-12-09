import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/* GitHub Pages 는 `https://<계정>.github.io/<저장소>/` 아래에 올라간다 — 배포 워크플로가 `PAGES_BASE=/<저장소>/` 를 넘긴다(로컬 = `/`). */
export default defineConfig({
  base: process.env.PAGES_BASE ?? "/",
  plugins: [react(), tailwindcss()],
});
