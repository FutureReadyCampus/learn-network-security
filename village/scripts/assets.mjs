import { copyFile, mkdir, rm } from "node:fs/promises";
import { dirname } from "node:path";
import { readVillage } from "./village.mjs";

const files = new Set(
  readVillage().flatMap((u) => u.missions.map((m) => m.src)),
);
await rm("public/network-assets", { recursive: true, force: true });
for (const file of files) {
  const target = "public" + file;
  await mkdir(dirname(target), { recursive: true });
  await copyFile("../" + file.slice("/network-assets/".length), target);
}
for (const name of ["react", "react-dom", "scheduler", "three"]) {
  await copyFile(
    "node_modules/" + name + "/LICENSE",
    "public/licenses/" + name + ".txt",
  );
}
