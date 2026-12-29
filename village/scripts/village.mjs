// Resolve only the textbook graphics used by the preview. Never ship the question bank.
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "../src/network/labs/village/rules.mjs";
const root = fileURLToPath(
  new URL("../src/network/labs/village/", import.meta.url),
);
const scenes = new Set([
  "lamp",
  "gate",
  "stop",
  "mail",
  "route",
  "drop",
  "copy",
  "switch",
  "count",
  "screen",
  "music",
  "queue",
  "search",
  "shield",
  "clock",
  "repair",
]);
export function readVillage(watch = () => {}) {
  const file = fileURLToPath(
    new URL("../../site/dist/data/course.json", import.meta.url),
  );
  watch(file);
  const course = JSON.parse(readFileSync(file, "utf8"));
  return readdirSync(root)
    .filter((name) => /^u\d\d\.txt$/.test(name))
    .sort()
    .map((name) => {
      watch(root + name);
      const unit = Number(name.slice(1, 3)),
        source = course.units[unit - 1];
      const lessons = course.lessons.filter((l) => l.unit === source.id);
      const films = lessons.flatMap((l, j) =>
        l.pages.flatMap((p, k) =>
          (p.illustrations || [])
            .filter((v) => v.src.includes("/animations/"))
            .map((v) => ({
              src: v.src.replace(/^.*\/assets\/course-assets\//, "/assets/course-assets/"),
              caption: v.caption,
              film: v.title,
              lesson: j + 1,
              page: k + 1,
            })),
        ),
      );
      const book = root + "s" + name.slice(1);
      watch(book);
      const stories = readFileSync(book, "utf8")
        .trim()
        .split(/\r?\n/)
        .map((line) => line.split("|"));
      if (
        stories.length !== 20 ||
        stories.some((row) => row.length !== 2 || row.some((t) => !t.trim()))
      )
        throw Error(name + " needs two pages for each mission");
      const missions = readFileSync(root + name, "utf8")
        .trim()
        .split(/\r?\n/)
        .map((line, i) => {
          const id = name.slice(0, 3) + "-" + String(i + 1).padStart(2, "0");
          const [
            n,
            title,
            task,
            mode,
            encoded,
            why,
            hint,
            scene,
            script,
            action,
            ...rest
          ] = line.split("|");
          const beats = script?.split("~");
          if (
            !action?.trim() ||
            !task?.trim() ||
            task.endsWith("?") ||
            !hint?.trim() ||
            !scenes.has(scene) ||
            beats?.length !== 4 ||
            new Set(beats).size !== 4 ||
            beats.some((text) => !text.trim())
          )
            throw Error(
              id +
                " requires an action goal, hint, scene and four distinct story beats",
            );
          const film = films.find((item) => item.src.endsWith("/" + n));
          if (
            !film?.src.startsWith("/assets/course-assets/") ||
            film.src.includes("..") ||
            !title ||
            !task ||
            !why ||
            rest.length
          )
            throw Error(id + " source or fields");
          return {
            id,
            title,
            action,
            task,
            why,
            hint,
            scene,
            beats,
            story: stories[i],
            ...film,
            ...parse(mode, encoded, id),
          };
        });
      if (
        missions.length !== 20 ||
        new Set(missions.map((m) => m.title)).size !== 20
      )
        throw Error(name + " needs 20 different missions");
      return {
        unit,
        title: source.title,
        lessons: lessons.map((l) => l.title),
        missions,
      };
    });
}
export function villagePlugin() {
  const moduleId = "virtual:network-village";
  return {
    name: "network-village",
    resolveId(id) {
      if (id === moduleId) return "\0" + id;
    },
    load(id) {
      if (id === "\0" + moduleId)
        return (
          "export default " +
          JSON.stringify(readVillage((path) => this.addWatchFile(path)))
        );
    },
  };
}
