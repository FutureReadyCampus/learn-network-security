// Publish a static preview using only the needed textbook animations.
import { readVillage, villagePlugin } from "./village.mjs";
import { dirname } from "node:path";
import { build } from "vite";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import react from "@vitejs/plugin-react";
const outDir = "../site/dist/village";
await build({
  configFile: false,
  base: "./",
  mode: "lab-preview",
  publicDir: false,
  plugins: [react(), villagePlugin()],
  build: { outDir, emptyOutDir: true, rollupOptions: { input: "index.html" } },
});
await mkdir(outDir + "/licenses");
await copyFile("public/licenses/netsim.txt", outDir + "/licenses/netsim.txt");
for (const pkg of ["three", "react", "react-dom", "scheduler"])
  await copyFile(
    "node_modules/" + pkg + "/LICENSE",
    outDir + "/licenses/" + pkg + ".txt",
  );

for (const src of new Set(
  readVillage().flatMap((u) => u.missions.map((m) => m.src)),
)) {
  await mkdir(dirname(outDir + src), { recursive: true });
  await copyFile("../site/dist" + src, outDir + src);
}


// Flat links let reviewers open any activity without walking through earlier lessons.
const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const units = readVillage();
const labs = [];
for (const path of ["catalog.json", "variants/catalog.json"]) {
  const data = await readFile("src/network/labs/" + path, "utf8");
  labs.push(...JSON.parse(data));
}
const sections = units.map(({unit, title, missions}) =>
  `<details><summary>Unit ${unit} · ${escape(title)} (20)</summary><ol>${missions.map((m,i) =>
    `<li><a href="../#test/${unit}/${i+1}">${escape(m.title)}</a> · <a href="../#test/${unit}/${i+1}/puzzle">퍼즐 바로 열기</a></li>`).join("")}</ol></details>`
);
for (const [prefix, label] of [["world","장치 작업대"],["sim","NetSim"],["alt","추가 실습"]]) {
  const items = labs.filter(m => m.id.startsWith(prefix+"-"));
  sections.push(`<details><summary>${label} (${items.length})</summary><ol>${items.map(m =>
    `<li><a href="../#lab/${m.id}">${escape(m.title)}</a></li>`).join("")}</ol></details>`);
}
await mkdir(outDir + "/review");
await writeFile(outDir + "/review/index.html", `<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>네트워크 마을 · 전체 검토</title>
<style>
body{max-width:54rem;margin:3rem auto;background:#f5f8ed;color:#183e38;font:1rem/1.7 system-ui;padding:0 1rem}
a{color:#116258;text-underline-offset:4px}a:hover{color:#a84211}
details{margin:.6rem 0;background:#fffef7;border:1px solid #bfd2bc;border-radius:1rem;padding:.8rem 1.3rem}
summary{cursor:pointer;font-weight:700}li{margin:.4rem 0}
</style>
<main><h1>네트워크 마을 · 전체 검토</h1>
<p>15개 단원의 300개 미션과 실습을 순서에 관계없이 열어 보세요. 검토 의견은 현재 브라우저에만 저장됩니다.</p>
<p><a href="../#play/1/1">첫 이야기부터 시작</a> · <a href="../#reviews">마을에서 검토 의견 내려받기</a></p>
${sections.join("")}</main></html>`);
