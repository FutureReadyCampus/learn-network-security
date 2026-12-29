// Run from village/. For a full UI pass start the local preview, then add --browser.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readVillage } from "./village.mjs";
import { grade } from "../src/network/labs/village/rules.mjs";
const units = readVillage();
assert.equal(units.length, 15);
const missions = units.flatMap((u) => u.missions);
assert.deepEqual(
  units.map((u) => u.unit),
  units.map((_, i) => i + 1),
);
assert.equal(new Set(missions.map((m) => m.title)).size, missions.length);
for (const m of missions) {
  assert(!m.task.endsWith("?") && m.hint !== m.task && m.hint !== m.why, m.id);
  assert.equal(m.beats.length, 4, m.id);
  assert(existsSync("../site/dist" + m.src), m.src);
  assert(grade(m, m.answer), m.id);
  assert(!grade(m, m.answer.slice(1)), m.id);
  assert(!grade(m, [...m.answer, ""]), m.id);
  assert(!grade(m, { passed: true }), m.id);
  assert(
    !grade(
      m,
      m.answer.map((x, i) => (i === 0 ? "wrong" : x)),
    ),
    m.id,
  );
  if (m.mode === "pick") assert(grade(m, [...m.answer].reverse()));
  if (m.mode === "order") assert(!grade(m, [...m.answer].reverse()));
}
console.log(
  missions.length,
  "unique missions,",
  new Set(missions.map((m) => m.src)).size,
  "animations, grading OK",
);
if (process.argv.includes("--browser")) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-gpu", "--use-angle=metal"],
  });
  const site = process.env.LAB_TEST_URL || "http://127.0.0.1:5264/village/";
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(7000);
  const one = (s) => page.locator(s);
  const press = (s, n = 0) => one(s).nth(n).tap();
  async function fits() {
    assert(
      await one(".bench").evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 &&
          el.scrollHeight <= el.clientHeight + 1 &&
          el.querySelector("footer").getBoundingClientRect().bottom <=
            innerHeight,
      ),
      id + " needs scrolling",
    );
  }
  let id;
  try {
    await page.goto(site + "#play/1/1");
    for (const u of units) {
      for (const [i, m] of u.missions.entries()) {
        id = m.id;
        if (!i && u.unit > 1) await one(".enter").tap();
        await one(".turn").waitFor();
        await one('.story-strip[data-view="3d"] canvas').waitFor();
        assert.equal(await one(".book h2").innerText(), m.title);
        assert.equal(await one(".book p").innerText(), m.story[0]);
        assert.equal(
          await one(".story-strip").getAttribute("data-scene"),
          m.scene,
        );
        assert.equal(await one(".story-strip .picture").count(), 1);
        assert.equal(await one(".bench button").count(), 5);
        await fits();
        await press(".turn");
        assert.equal(await one(".book p").innerText(), m.story[1]);
        if (await one(".illustration img").count())
          await one(".illustration img").evaluate((el) => el.decode());
        await fits();
        await press(".begin");
        assert.equal(await one(".goal").innerText(), m.task);
        const hint = one(".book dialog");
        assert(!(await hint.isVisible()));
        await press(".hint");
        assert(await hint.isVisible());
        assert.equal(await one(".book dialog p").innerText(), m.hint);
        await press(".book dialog button");
        assert(!(await hint.isVisible()));
        assert.equal(await one(".challenge input").count(), 0);
        await fits();
        if (!i) {
          await press(".book footer .primary");
          await page.waitForFunction(
            () =>
              document.querySelector(".book output,.retry[open] h2")
                ?.textContent,
          );
          assert.equal(await one(".success").count(), 0);
          if (await one(".retry[open]").count()) {
            assert.equal(await one(".retry h2").innerText(), "작동 실패");
            await press(".retry button");
          }
        }
        for (const [j, x] of m.answer.entries()) {
          if (m.mode === "switch") {
            if (
              ((await one(".fuse").nth(j).getAttribute("aria-pressed")) ===
                "true") !==
              (x === "1")
            )
              await press(".fuse", j);
          } else if (m.mode === "dial") {
            const slider = one('.machine-desk [role="slider"]').nth(j);
            await slider.press("Home");
            for (let n = 0; n < Math.floor(+x / 10); n++)
              await slider.press("PageUp");
            for (let n = 0; n < +x % 10; n++) await slider.press("ArrowRight");
            assert.equal(await slider.getAttribute("aria-valuenow"), x);
          } else {
            if (m.mode === "pair") await press(".patch-left", j);
            const buttons =
              m.mode === "pair"
                ? ".patch-right"
                : ".toy-track button[data-piece]";
            const n = await one(buttons).evaluateAll(
              (els, x) => els.findIndex((e) => e.textContent === x),
              x,
            );
            assert.notEqual(n, -1, x);
            await press(buttons, n);
          }
        }
        await fits();
        await press(".submit");
        await one(".success").waitFor();
        assert.equal(await one(".success h2").innerText(), "작동 성공!");
        if (id !== missions.at(-1).id) await press(".success .primary");
      }
      console.log("passed", u.unit);
    }
    assert.deepEqual(errors, []);
  } catch (e) {
    console.log(id, errors, await one(".book output").allTextContents());
    throw e;
  } finally {
    await browser.close();
  }
}
