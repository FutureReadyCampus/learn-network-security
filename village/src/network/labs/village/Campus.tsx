import { lazy, Suspense, useEffect, useState } from "react";
import atlas from "virtual:network-village";
import { localGet, localSet } from "../../../storage";
import Lab from "../Lab";
import Variant from "../variants/Variant";
import original from "../catalog.json";
import variants from "../variants/catalog.json";
import { useSound } from "../variants/sound";
import Contents from "./Contents";
import Bench from "./Bench";
import "./campus.css";
const Village = lazy(() => import("./Village"));
const districts = [
  "빛솔 광장",
  "우체국 거리",
  "전파 정원",
  "주소 언덕",
  "숫자 숲",
  "다리 마을",
  "항구 시장",
  "시계 공방",
  "별빛 도서관",
  "유리 온실",
  "전망대",
  "바닷가 주택",
  "풍차 언덕",
  "구름 산장",
  "등대 공원",
];
// IDs of the existing labs survive the move to the village.
const workshops: Record<string, string[]> = {
  "u01-01": ["alt-01"],
  "u01-02": ["world-01"],
  "u01-03": ["alt-11"],
  "u01-04": ["alt-12"],
  "u01-05": ["alt-13"],
  "u01-06": ["alt-02"],
  "u01-07": ["world-02"],
  "u01-10": ["world-03"],
  "u01-12": ["world-06", "alt-04"],
  "u01-13": ["world-07"],
  "u01-17": ["world-04"],
  "u01-19": ["world-05"],
  "u01-20": ["world-08"],
  "u02-07": ["sim-01"],
  "u02-10": ["sim-03"],
  "u02-20": ["alt-06"],
  "u03-04": ["alt-10"],
  "u03-10": ["alt-09"],
  "u03-11": ["alt-08"],
  "u03-13": ["sim-05"],
  "u03-14": ["sim-04"],
  "u03-15": ["sim-15"],
  "u03-16": ["sim-02"],
  "u04-09": ["sim-06"],
  "u05-13": ["sim-07", "alt-07"],
  "u06-09": ["sim-11"],
  "u06-11": ["sim-08"],
  "u06-14": ["sim-10"],
  "u06-16": ["sim-09"],
  "u06-20": ["alt-05"],
  "u07-03": ["sim-12"],
  "u07-08": ["sim-14"],
  "u07-09": ["sim-13"],
  "u08-04": ["alt-03"],
  "u09-01": ["sim-17"],
  "u09-06": ["sim-18", "sim-19"],
  "u09-16": ["sim-20"],
  "u12-06": ["sim-16"],
  "u15-08": ["sim-21"],
};
type Notes = Record<string, { decision: string; memo: string }>;
const decisions = ["미검토", "반영", "수정 후 재검토", "반영 안 함"];
const notesKey = "nf-village:notes";
const route = () => location.hash.slice(1).split("/");
export default function Campus() {
  const sound = useSound();
  const [[mode, num, task, entry], read] = useState(route);
  const review = mode === "test";
  const [panel, show] = useState(mode === "reviews" ? "review" : "");
  const [flat, toggle] = useState(false);
  const [wide, resize] = useState(
    () => matchMedia("(min-width: 900px)").matches,
  );
  const [collapsed, collapse] = useState(false);
  const [drawer, slide] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(min-width: 900px)");
    const change = () => {
      resize(mq.matches);
      slide(false);
    };
    mq.addEventListener("change", change);
    return () => mq.removeEventListener("change", change);
  }, []);
  const contentsOpen = wide ? !collapsed : drawer;
  function toggleContents() {
    if (wide) collapse(!collapsed);
    else slide(!drawer);
  }
  const [win, won] = useState(false);
  const [extra, open] = useState(() =>
    mode === "lab" && Object.values(workshops).flat().includes(num) ? num : "",
  );
  const [warning, warn] = useState("");
  const [notes, write] = useState<Notes>(() => localGet(notesKey, {}));
  const storage = "nf-village:" + (review ? "test" : "play");
  const passed = localGet<Record<string, boolean>>(storage, {});
  const count = (u: (typeof atlas)[number]) =>
    u.missions.filter((m) => passed[m.id]).length;
  const first = (u: (typeof atlas)[number]) => {
    const i = u.missions.findIndex((m) => !passed[m.id]);
    return i < 0 ? 20 : i;
  };
  const next = atlas.find((u) => first(u) < 20) ?? atlas.at(-1)!;
  const requested = atlas.find((u) => u.unit === Number(num)) ?? next;
  const district = !review && requested.unit > next.unit ? next : requested;
  const { unit, missions, title } = district;
  const complete = first(district);
  const [focus, select] = useState(Math.min(19, complete));
  const index = Number(task) - 1;
  const inside = !!missions[index] && (review || index <= complete);
  const selected = inside ? index : focus;
  const mission = missions[selected];
  const id = mission.id;
  const note = notes[id] ?? { decision: decisions[0], memo: "" };
  useEffect(() => {
    function sync() {
      slide(false);
      read(route());
      show(route()[0] === "reviews" ? "review" : "");
      won(false);
      const [mode, lab] = route();
      open(mode === "lab" && Object.values(workshops).flat().includes(lab) ? lab : "");
    }
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    if (!inside) select(Math.min(19, complete));
  }, [unit, review]);
  function go(n: number, i?: number, test = review) {
    slide(false);
    history.replaceState(
      null,
      "",
      "#" +
        (test ? "test" : "play") +
        "/" +
        n +
        (i === undefined ? "" : "/" + (i + 1)),
    );
    read(route());
    show("");
    won(false);
    open("");
    warn("");
    if (i !== undefined) select(i);
  }
  function enter(i: number) {
    if (!review && i > complete) {
      select(complete);
      warn(complete + 1 + "번 미션을 먼저 완료하세요.");
      return;
    }
    go(unit, i);
  }
  function record() {
    const result = { ...passed, [id]: true };
    if (!localSet(storage, result)) {
      warn(
        "작동 성공! 진도를 저장하지 못했어요. 저장 공간을 확인하고 다시 제출해 주세요.",
      );
      return;
    }
    won(true);
  }
  function edit(patch: Partial<typeof note>) {
    const n = { ...notes, [id]: { ...note, ...patch } };
    write(n);
    if (!localSet(notesKey, n))
      warn("검토 기록을 저장하지 못했어요. 내려받기로 보관해 주세요.");
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ notes, passed }, null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "network-village-review.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const picker = (
    <div className="stops">
      {missions.map((m, i) => (
        <button
          key={m.id}
          aria-current={i === selected}
          disabled={!review && i > complete}
          onClick={() => enter(i)}
        >
          <b>
            {passed[m.id] ? "✓ " : ""}
            {i + 1}
          </b>{" "}
          {m.title}
          {review && <small>{notes[m.id]?.decision ?? "미검토"}</small>}
        </button>
      ))}
    </div>
  );
  const experiments = workshops[id] ?? [];
  useEffect(() => {
    const bench = document.querySelector<HTMLElement>(".campus>.bench");
    if (bench) bench.inert = !!panel || win;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape" && panel) show("");
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [panel, win, inside]);
  return (
    <main className="campus">
      {!inside && (
        <nav inert={!!panel || win}>
          <button onClick={() => show("units")}>☰　Unit {unit}</button>
          <div>
            <small>
              {review ? "검토 모드" : "네트워크 마을"}　·　{count(district)} /
              20
            </small>
            <strong>{districts[unit - 1]}</strong>
          </div>
          <button onClick={() => show("missions")}>미션 목록</button>
          <button
            className="review-tab"
            onClick={() => (review ? show("note") : show("review"))}
          >
            {review ? "의견 남기기" : "전체 검토"}
          </button>
        </nav>
      )}
      {warning && (
        <button className="warning" onClick={() => warn("")}>
          {warning} ×
        </button>
      )}
      {inside && contentsOpen && (
        <Contents
          key={"toc-" + id}
          wide={wide}
          inert={!!panel || win}
          active={id}
          unit={unit}
          lesson={mission.lesson}
          passed={passed}
          review={review}
          next={next.unit}
          close={toggleContents}
          go={go}
        />
      )}
      {inside ? (
        <Bench
          key={storage + id + entry}
          startPuzzle={review && entry === "puzzle"}
          mission={mission}
          toggleContents={toggleContents}
          contentsOpen={contentsOpen}
          passed={!!passed[id]}
          storage={storage}
          finish={record}
          exit={() => go(unit)}
          play={sound.play}
          home={() => show("home")}
        />
      ) : (
        <>
          <div className="green" inert={!!panel}>
            {flat ? (
              picker
            ) : (
              <Suspense fallback={<p>마을에 불을 켜고 있어요…</p>}>
                <Village
                  unit={unit}
                  selected={selected}
                  complete={complete}
                  review={review}
                  onSelect={(i) => {
                    if (!review && i > complete)
                      warn(complete + 1 + "번부터 시작하세요.");
                    else select(i);
                  }}
                  onEnter={enter}
                  fallback={() => toggle(true)}
                />
              </Suspense>
            )}
          </div>
          <div className="dock" inert={!!panel}>
            <div>
              <small>
                {title}　/　{selected + 1}번
              </small>
              <strong>{mission.title}</strong>
              <span>바닥을 눌러 걷기 · 드래그로 둘러보기 · WASD / E</span>
            </div>
            <button onClick={() => toggle(!flat)}>{flat ? "3D" : "2D"}</button>
            <button className="primary enter" onClick={() => enter(selected)}>
              {passed[id] ? "다시 하기" : "입장"} →
            </button>
          </div>
        </>
      )}
      {win && (
        <div className="veil">
          <article
            className="success"
            role="dialog"
            aria-modal="true"
            aria-labelledby="correct-heading"
            aria-describedby="correct-reason"
            inert={!!panel}
          >
            <div className="result-mark" aria-hidden="true">
              ✓
            </div>
            <h2 id="correct-heading">작동 성공!</h2>
            <small>
              {selected + 1}번 미션 완료 · {mission.title}
            </small>
            <p id="correct-reason">{mission.why}</p>
            {selected < 19 ? (
              <button
                autoFocus
                className="primary advance"
                onClick={() => enter(selected + 1)}
              >
                다음 미션　→
              </button>
            ) : unit < atlas.length ? (
              <button className="primary" onClick={() => go(unit + 1)}>
                다음 마을로 →
              </button>
            ) : (
              <h3>마지막 미션에 도착했어요!</h3>
            )}
            <button
              onClick={() => {
                go(unit);
                select(Math.min(19, complete));
              }}
            >
              마을로 돌아가기
            </button>
            {review && (
              <button onClick={() => show("note")}>의견 남기기</button>
            )}
          </article>
        </div>
      )}
      {panel && (
        <div
          className="veil"
          onClick={(e) => {
            if (e.target === e.currentTarget) show("");
          }}
        >
          <article>
            <button className="shut" autoFocus onClick={() => show("")}>
              닫기 ×
            </button>
            {panel === "home" ? (
              <>
                <h2>{mission.title}</h2>
                <button className="primary" onClick={() => go(unit)}>
                  마을로 돌아가기
                </button>
                <button onClick={() => show("missions")}>미션 목록</button>
                {review && (
                  <button className="review-tab" onClick={() => show("note")}>
                    의견 남기기
                  </button>
                )}
                <button onClick={sound.toggleSound}>
                  소리 {sound.enabled ? "끄기" : "켜기"}
                </button>
                {experiments.map((key) => (
                  <button
                    className="extra"
                    key={key}
                    onClick={() => {
                      show("");
                      open(key);
                    }}
                  >
                    {
                      [...original, ...variants].find((l) => l.id === key)
                        ?.title
                    }{" "}
                    실험 ↗
                  </button>
                ))}
              </>
            ) : panel === "missions" ? (
              <>
                <h2>{title}</h2>
                {picker}
              </>
            ) : panel === "note" ? (
              <>
                <small>
                  U{unit} · {selected + 1}
                </small>
                <h2>{mission.title}</h2>
                <div className="decisions">
                  {decisions.map((d) => (
                    <button
                      key={d}
                      aria-pressed={note.decision === d}
                      onClick={() => edit({ decision: d })}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <textarea
                  aria-label="검토 의견"
                  placeholder="어디에서 막혔나요?"
                  value={note.memo}
                  onChange={(e) => edit({ memo: e.target.value })}
                />
                <p>이 주소의 현재 브라우저에 저장돼요.</p>
                <button onClick={download}>검토 결과 내려받기</button>
                <button onClick={() => show("review")}>전체 목록</button>
              </>
            ) : (
              <>
                <h2>{panel === "review" ? "전체 미션 검토" : "마을 지도"}</h2>
                {panel === "review" && (
                  <p>
                    검토 중에는 모든 미션이 열려요. 학생 플레이 진도와 따로
                    저장돼요.
                  </p>
                )}
                {atlas.map((u) => (
                  <div key={u.unit}>
                    {[1, 4, 10].includes(u.unit) && (
                      <h3>
                        {u.unit === 1
                          ? "01　기초와 연결"
                          : u.unit === 4
                            ? "02　주소와 전송"
                            : "03　서비스와 보안"}
                      </h3>
                    )}
                    <button
                      className="unit-line"
                      aria-current={u.unit === unit}
                      disabled={
                        panel !== "review" && !review && u.unit > next.unit
                      }
                      onClick={() => {
                        go(u.unit, undefined, panel === "review" || review);
                        if (panel === "review") show("missions");
                      }}
                    >
                      <b>{String(u.unit).padStart(2, "0")}</b> {u.title}{" "}
                      <small>
                        {panel === "review"
                          ? u.missions.filter(
                              (m) =>
                                notes[m.id] &&
                                notes[m.id].decision !== decisions[0],
                            ).length
                          : count(u)}{" "}
                        /20
                      </small>
                    </button>
                  </div>
                ))}
                {panel === "review" && (
                  <button onClick={download}>검토 결과 내려받기</button>
                )}
                {review && (
                  <button
                    className="primary"
                    onClick={() =>
                      go(
                        atlas.find((u) =>
                          u.missions.some(
                            (m) =>
                              !localGet<Record<string, boolean>>(
                                "nf-village:play",
                                {},
                              )[m.id],
                          ),
                        )?.unit ?? 1,
                        undefined,
                        false,
                      )
                    }
                  >
                    학생 플레이로 돌아가기
                  </button>
                )}
              </>
            )}
          </article>
        </div>
      )}
      {extra &&
        (extra.startsWith("alt") ? (
          <Variant
            initial={extra}
            available={[extra]}
            close={() => mode === "lab" ? location.replace("./review/") : open("")}
            onSelect={() => mode === "lab" ? location.replace("./review/") : open("")}
            preview="village"
          />
        ) : (
          <Lab
            initial={extra}
            available={[extra]}
            preview="village"
            close={() => mode === "lab" ? location.replace("./review/") : open("")}
          />
        ))}
    </main>
  );
}
