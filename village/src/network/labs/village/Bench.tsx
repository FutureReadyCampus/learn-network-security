import { useState, useRef, useEffect } from "react";
import { grade, type Mission } from "./rules.mjs";
import Picture from "./Picture";
import { localGet, localSet } from "../../../storage";
import type { useSound } from "../variants/sound";

import SignalDesk, { signalStart, signalError } from "./SignalDesk";
import MachineDesk from "./MachineDesk";
import Track from "./Track";
import PatchBay from "./PatchBay";
function pieces(m: Mission) {
  const list = [...m.options];
  let seed = Number(m.id.replace(/\D/g, "")) * 937;
  for (let i = list.length - 1; i; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  if (list.every((v, i) => v === m.options[i])) list.push(list.shift()!);
  return list;
}
export default function Bench({
  mission: m,
  passed,
  finish,
  play,
  home,
  toggleContents,
  contentsOpen,
  storage,
  exit,
  startPuzzle,
}: {
  mission: Mission;
  passed: boolean;
  finish: () => void;
  play: ReturnType<typeof useSound>["play"];
  home: () => void;
  toggleContents: () => void;
  contentsOpen: boolean;
  storage: string;
  exit: () => void;
  startPuzzle: boolean;
}) {
  const { mode, answer, names } = m;
  const gate = m.id.startsWith("u01-") ? Number(m.id.slice(-2)) - 3 : -1;
  const hasGate = gate >= 0 && gate <= 3;

  const key =
    storage +
    ":puzzle-draft:" +
    m.id +
    (["u05-09", "u05-10", "u05-16"].includes(m.id) ? ":v2" : "");
  const blank: string[] =
    mode === "order" || mode === "pick"
      ? []
      : mode === "switch"
        ? signalStart(m)
        : answer.map(() => "");
  const [values, set] = useState<string[]>(() => {
    const saved = localGet<string[]>(key, []);
    if (passed || !Array.isArray(saved)) return blank;
    if (mode === "pick" || mode === "order")
      return saved.filter((v) => m.options.includes(v));
    if (saved.length !== answer.length) return blank;
    return mode === "pair"
      ? saved.map((v) => (m.options.includes(v) ? v : ""))
      : saved;
  });

  const [page, turn] = useState(startPuzzle ? 2 : 0);
  const [notice, say] = useState("");
  const [wrong, explain] = useState("");
  const retry = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (wrong) retry.current?.showModal();
  }, [wrong]);
  const [busy, wait] = useState(false);

  const [options] = useState(() => pieces(m));

  const hint = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  useEffect(() => {
    box.current?.scrollTo(0, 0);
    box.current
      ?.querySelector<HTMLElement>("h2")
      ?.focus({ preventScroll: true });
  }, [page]);
  const remaining = answer.length - values.filter((x) => x !== "").length;
  function back() {
    say("");
    if (page > 0) turn(page - 1);
    else exit();
  }
  function advance() {
    if (page < 2) {
      play("key");
      turn(page + 1);
      return;
    }
    void submit();
  }
  function change(next: string[]) {
    if (busy) return;
    play("key", next.filter((v) => v && v !== "0").length);
    set(next);
    say(localSet(key, next) ? "" : "브라우저 저장 공간을 확인해 주세요.");
  }
  async function submit() {
    if (busy) return;
    if (remaining > 0) {
      const name = names[values.indexOf("")];
      say(
        mode === "pick"
          ? remaining + "개를 더 골라요."
          : mode === "order"
            ? remaining + "단계를 더 놓아요."
            : mode === "dial"
              ? "‘" + name + "’ 값을 맞춰요."
              : "‘" + name + "’ 옆에 카드를 놓아요.",
      );
      return;
    }
    wait(true);
    try {
      say("");
      play("key", 4);
      const [ok] = await Promise.all([
        import.meta.env.DEV
          ? await fetch("/village-check", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: m.id, values }),
            }).then(async (r) => {
              if (!r.ok) throw Error();
              return (await r.json()) === true;
            })
          : grade(m, values),
        new Promise((resolve) =>
          setTimeout(
            resolve,
            matchMedia("(prefers-reduced-motion: reduce)").matches ? 80 : 1050,
          ),
        ),
      ]);
      if (!live.current) return;
      if (ok) {
        play("success");
        finish();
        return;
      }
      play("error");
      const i = answer.findIndex((x, i) => x !== values[i]);
      const missed = values.find((v) => !answer.includes(v));
      explain(
        mode === "pair"
          ? "‘" + names[i] + "’ 옆의 카드를 바꿔 봐요."
          : mode === "dial"
            ? "‘" + names[i] + "’ 값을 다시 맞춰요."
            : mode === "pick"
              ? "‘" + missed + "’ 항목이 조건에 맞는지 다시 살펴봐요."
              : mode === "order"
                ? i + 1 + "번째 단계부터 순서를 다시 살펴봐요."
                : signalError(m, i, values),
      );
    } catch {
      say("연결이 끊겼어요. 다시 시도해 주세요.");
    } finally {
      wait(false);
    }
  }
  const examples = [
    ["사람이 왔어요 (1)", "버튼은 안 눌렀어요 (0)", "현관등 켜짐 (1)"],
    ["표가 있어요 (1)", "아직 문을 안 열었어요 (0)", "입장 불가 (0)"],
    ["햇빛이 없어요 (0)", "", "가로등 켜짐 (1)"],
    ["불이 켜져 있어요 (1)", "버튼을 눌렀어요 (1)", "불 꺼짐 (0)"],
  ];
  const controls = { m, values, change, running: busy };
  return (
    <div className="bench" ref={box}>
      <section className="book">
        <header>
          <button onClick={back} disabled={busy}>
            ‹ 뒤로
          </button>
          <button
            className="contents-toggle"
            title={contentsOpen ? "목차 접기" : "목차 열기"}
            aria-expanded={contentsOpen}
            onClick={toggleContents}
            disabled={busy}
          >
            <span aria-hidden="true">☰ </span>
            <span className="contents-label">목차 · </span>
            {page === 0 ? "이야기" : page === 1 ? "함께 알아봐요" : "퍼즐"}
            {" · "}
            {page + 1} / 3
          </button>
          <button onClick={home} disabled={busy}>
            홈
          </button>
        </header>
        <article key={page} className={page === 2 ? "challenge" : "reading"}>
          <h2 tabIndex={-1}>{m.title}</h2>
          {page < 2 ? (
            <>
              <div className="illustration">
                {page === 0 ? (
                  <Picture mission={m} />
                ) : hasGate ? (
                  <div className="worked">
                    {examples[gate].map(
                      (v, i) =>
                        v && (
                          <span key={i}>
                            {i === 2 ? "결과　" : "•  "}
                            {v}
                          </span>
                        ),
                    )}
                  </div>
                ) : (
                  <img
                    src={import.meta.env.BASE_URL + m.src.slice(1)}
                    alt={m.film}
                  />
                )}
              </div>
              <p>{m.story[page]}</p>
            </>
          ) : (
            <>
              <p className="goal">{m.task}</p>
              <fieldset aria-label={m.title} aria-busy={busy} disabled={busy}>
                {mode === "switch" ? (
                  <SignalDesk {...controls} />
                ) : mode === "pair" ? (
                  <PatchBay {...controls} options={options} />
                ) : mode === "dial" ? (
                  <MachineDesk {...controls} />
                ) : (
                  <Track {...controls} options={options} />
                )}
              </fieldset>
            </>
          )}
        </article>
        <footer>
          {notice && <output role="status">{notice}</output>}
          {page === 2 && (
            <>
              <button
                disabled={busy}
                className="hint"
                aria-haspopup="dialog"
                onClick={() => hint.current?.showModal()}
              >
                힌트
              </button>
              <dialog ref={hint} aria-labelledby="hint-heading">
                <h3 id="hint-heading">생각의 실마리</h3>
                <p>{m.hint}</p>
                <button onClick={() => hint.current?.close()}>
                  퍼즐로 돌아가기
                </button>
              </dialog>
            </>
          )}
          <button
            className={
              "primary " +
              (page === 0 ? "turn" : page === 1 ? "begin" : "submit")
            }
            disabled={busy}
            onClick={advance}
          >
            {page === 0
              ? "다음 장 →"
              : page === 1
                ? "직접 해 보기 →"
                : busy
                  ? "확인 중…"
                  : m.action}
          </button>
        </footer>
      </section>
      {wrong && (
        <dialog
          className="retry"
          ref={retry}
          aria-labelledby="wrong-heading"
          aria-describedby="retry-tip"
          onClose={() => explain("")}
        >
          <div className="result-mark" aria-hidden="true">
            ×
          </div>
          <h2 id="wrong-heading">작동 실패</h2>
          <p id="retry-tip">{wrong}</p>
          <button className="primary" onClick={() => retry.current?.close()}>
            다시 고치기
          </button>
        </dialog>
      )}
    </div>
  );
}
