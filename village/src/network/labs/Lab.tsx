import LabPicker from "./LabPicker";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { localGet, localSet } from "../../storage";
import catalog from "./catalog.json";
import "./lab.css";

const Puzzle = lazy(() => import("./Puzzle.tsx"));
const Simulator = lazy(() => import("./Simulator.tsx"));
type Entry = { actions: string[]; revision: number; passed?: boolean };
type Props = {
  initial: string;
  available: string[];
  close: () => void;
  reviewControls?: (
    id: string,
    go: (id: string) => void,
  ) => import("react").ReactNode;
  onSelect?: (id: string) => void;
  preview: string;
};
export default function Lab({
  initial,
  available,
  close,
  onSelect,
  reviewControls,
  preview,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [id, select] = useState(initial);
  const [status, say] = useState("");
  const [busy, setBusy] = useState(false);
  const [reset, resetKey] = useState(0);
  const [ready, setReady] = useState(false);
  const [entries, render] = useState<Record<string, Entry>>({});
  const current = useRef(entries);
  const queue = useRef(Promise.resolve(true));
  const [failed, setFailed] = useState(false);
  const retry = useRef<(() => Promise<boolean>) | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const lab = catalog.find((x) => x.id === id) ?? catalog[0];
  const world = lab.id.startsWith("world");
  const idx = Number(lab.id.slice(-2)) - 1;
  const entry = entries[id];
  const passed = catalog
    .filter(
      (x) => x.id.startsWith(world ? "world" : "sim") && entries[x.id]?.passed,
    )
    .map((x) => Number(x.id.slice(-2)) - 1);
  const key = "nf-labs-v1:" + preview + ":" + "local";
  function replace(data: Record<string, Entry>) {
    current.current = data;
    render(data);
    if (preview && !localSet(key, data))
      say("브라우저 저장 공간을 확인해 주세요.");
  }
  function request(
    kind: "checkpoint" | "submit",
    target: string,
    actions: string[],
  ) {
    const send = async (): Promise<boolean> => {
      try {
        const e = current.current[target];
        let result: Entry;
        const i = Number(target.slice(-2)) - 1;
        const passed =
          kind === "submit" &&
          (target.startsWith("world")
            ? (await import("./puzzle.ts")).gradePuzzle(i, actions)
            : (await import("./simulator.ts")).gradeSim(i, actions));
        result = { actions, revision: (e?.revision || 0) + 1, passed };
        const now = current.current[target];
        replace({
          ...current.current,
          [target]: {
            ...result,
            actions: now?.actions ?? actions,
            passed: now?.passed || result.passed,
          },
        });
        say(
          kind === "submit"
            ? result.passed
              ? "✓ 실습 완료 · 다시 플레이해도 기록이 유지됩니다."
              : "목표에 맞게 장치를 조작하고 다시 확인하세요."
            : preview
              ? "이 브라우저에 저장됨"
              : "저장됨",
        );
        return true;
      } catch {
        say("브라우저 저장 공간을 확인하세요.");
        setFailed(true);
        return false;
      }
    };
    queue.current = queue.current.then(async (ok) => {
      if (!ok) return false;
      const sent = await send();
      if (!sent) retry.current = send;
      return sent;
    });
    return queue.current;
  }
  function change(actions: string[]) {
    replace({
      ...current.current,
      [id]: {
        ...current.current[id],
        revision: current.current[id]?.revision || 0,
        actions,
      },
    });
    say("저장 중…");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      void request("checkpoint", id, actions);
    }, 500);
  }
  async function reconnect() {
    const resend = retry.current;
    if (!resend) return;
    retry.current = null;
    setBusy(true);
    queue.current = resend();
    if (await queue.current) {
      setFailed(false);
      // A newer interaction could have been made while the old write was in flight.
      void request("checkpoint", id, current.current[id]?.actions || []);
    } else retry.current = resend;
    setBusy(false);
  }
  useEffect(() => {
    if (!failed) return;
    const retryOnline = () => void reconnect();
    window.addEventListener("online", retryOnline);
    return () => window.removeEventListener("online", retryOnline);
  }, [failed, id]);
  async function finish(next: string) {
    if (failed) {
      if (
        next === "close" &&
        window.confirm("저장하지 못한 조작을 버리고 교재로 돌아갈까요?")
      )
        close();
      return;
    }
    clearTimeout(timer.current);
    setBusy(true);
    if (!next) void request("submit", id, current.current[id]?.actions || []);
    else if (timer.current !== undefined)
      void request("checkpoint", id, current.current[id]?.actions || []);
    timer.current = undefined;
    const ok = await queue.current;
    setBusy(false);
    if (!ok) return;
    if (next === "close") {
      close();
      return;
    }
    if (next && available.includes(next)) {
      select(next);
      onSelect?.(next);
      say("");
    }
  }
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    replace(localGet(key, {}));
    setReady(true);
    return () => {
      clearTimeout(timer.current);
      el.close();
    };
  }, []);
  useEffect(() => {
    if (preview && available.includes(initial)) select(initial);
  }, [initial]);
  const Component = world ? Puzzle : Simulator;
  return (
    <dialog
      ref={dialog}
      className="nf-lab"
      aria-label={lab.title}
      onCancel={(e) => e.preventDefault()}
    >
      <header>
        <b>{world ? "CPU · 장난감 컴퓨터" : "NET · 네트워크 실험실"}</b>
        <LabPicker
          disabled={busy || !ready || failed}
          value={id}
          choose={(target) => void finish(target)}
          items={catalog
            .filter((x) => available.includes(x.id))
            .map((x) => ({
              id: x.id,
              title:
                (entries[x.id]?.passed ? "✓ " : "") +
                (x.id.startsWith("world") ? "3D" : "NET") +
                " " +
                x.id.slice(-2) +
                " · " +
                x.title,
            }))}
        />
        <span>
          {preview ? "체험 모드 · " : ""}
          {available.filter((a) => entries[a]?.passed).length} /{" "}
          {available.length} 완료
        </span>
        {reviewControls?.(id, (target) => {
          if (!busy && ready) void finish(target);
        })}
        <button disabled={busy} onClick={() => void finish("close")}>
          {preview === "village"
            ? "작업대 복귀 ×"
            : reviewControls
              ? "검토 목록 ×"
              : "교재로 돌아가기 ×"}
        </button>
      </header>
      <section inert={busy || failed}>
        <Suspense fallback="장치를 준비하고 있어요…">
          {ready && (
            <Component
              key={world ? "world" : id + reset}
              index={idx}
              actions={entry?.actions || []}
              passed={passed}
              onChange={change}
              onZone={(n) =>
                void finish(
                  (world ? "world-" : "sim-") + String(n + 1).padStart(2, "0"),
                )
              }
            />
          )}
        </Suspense>
      </section>
      <footer>
        <button
          disabled={busy || !ready || failed}
          onClick={() => {
            resetKey(reset + 1);
            change([]);
          }}
        >
          다시 시작
        </button>
        <output>
          {status || (entry?.passed ? "✓ 완료한 실습입니다." : lab.description)}
        </output>
        {failed && (
          <button disabled={busy} onClick={() => void reconnect()}>
            다시 저장
          </button>
        )}
        <button
          disabled={busy || !ready || failed}
          data-confirm
          onClick={() => void finish("")}
        >
          완료 확인 →
        </button>
      </footer>
    </dialog>
  );
}
