import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { villagePlugin } from "./scripts/village.mjs";

export default defineConfig({
  base: "./",
  plugins: [react(), villagePlugin()],
});
