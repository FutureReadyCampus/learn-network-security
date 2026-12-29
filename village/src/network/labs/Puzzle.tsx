import { tone } from "./tone";
import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { puzzleState } from "./puzzle.ts";
import "./puzzle.css";

const cues = [
  "켠 자리의 수를 더해 보세요. 합이 맞으면 네 칸씩 묶어 표시를 바꿔요.",
  "어느 자리를 통과시킬지 먼저 정하세요. 마스크는 켠 자리만 통과시켜요.",
  "실행할 때마다 새로 나타나는 숫자를 확인하세요.",
  "사용자 모드 앱과 장치 사이에서 요청을 받아 줄 역할이 필요해요.",
  "신호를 보내고 받을 때의 순서는 서로 반대예요. IP 패킷을 처리할 차례를 찾으세요.",
  "버퍼는 비어 있는 시간에 쓸 영상 조각을 잠시 담아요. 용량과 실제 담긴 양을 비교하세요.",
  "전송하려는 사진은 그대로 두고 연결 방식을 바꿔 보세요.",
  "어떤 앱이 실행 중인지, 입력이 연결됐는지, 필요한 채널이 켜졌는지 확인하세요.",
];

function BufferMeter({
  capacity,
  fill,
  threshold,
  trace,
  arrivals,
}: {
  capacity: number;
  fill: number;
  threshold: number;
  trace: string[];
  arrivals: number[];
}) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (
      !trace.length ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let tick = 0;
    const id = window.setInterval(() => {
      setFrame(++tick);
      if (tick >= trace.length * 2) window.clearInterval(id);
    }, 380);
    return () => window.clearInterval(id);
  }, [trace.length]);
  const incoming = frame % 2 === 1;
  const second = Math.ceil(frame / 2);
  const current = trace[Math.floor(frame / 2) - 1];
  const previous = current === "끊김" ? 0 : Number(current ?? fill);
  const amount = incoming
    ? Math.min(capacity, previous + arrivals[second - 1])
    : previous;
  return (
    <div className="pz-meter">
      <b>
        용량 {capacity}칸 · 시작 기준 {threshold}개
      </b>
      <div aria-hidden="true">
        {Array.from({ length: capacity }, (_, i) => (
          <span key={i} data-full={i < amount}>
            {i < amount ? "◆" : "·"}
          </span>
        ))}
        <small>
          {frame
            ? second +
              "초 · " +
              (incoming
                ? "도착 " + arrivals[second - 1] + "개"
                : current === "끊김"
                  ? "끊김"
                  : "남음 " + amount + "개")
            : "준비 " + fill + "개"}
        </small>
      </div>
    </div>
  );
}
const World = lazy(() => import("./World"));
class ViewGuard extends Component<{
  children: ReactNode;
  onFallback: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFallback();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Props = {
  index: number;
  actions: string[];
  onChange: (actions: string[]) => void;
  passed: number[];
  onZone: (zone: number) => void;
};

let flatView = false;
export default function Puzzle({
  index,
  actions,
  onChange,
  passed,
  onZone,
}: Props) {
  const [flat, setFlat] = useState(flatView);
  const [assist, setAssist] = useState(false);
  const assistButton = useRef<HTMLButtonElement>(null);
  useEffect(() => setAssist(false), [index, flat]);
  const [sound, setSound] = useState(false);
  const [fallback, setFallback] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const fail = useCallback(() => {
    setFallback(true);
    setFlat(true);
  }, []);
  useEffect(() => {
    const ctx = audio.current;
    if (!ctx || !sound) return;
    let step = 0;
    const play = () => {
      if (document.hidden) return;
      const note = [196, 294, 330, 392, 247, 294, 220, 330][step++ % 8];
      tone(ctx, note, ctx.currentTime, 2.8, 0.016);
      tone(ctx, note / 2, ctx.currentTime, 3.5, 0.012);
    };
    play();
    const timer = window.setInterval(play, 1500);
    return () => {
      clearInterval(timer);
      void ctx.close();
      audio.current = null;
    };
  }, [sound]);
  function toggleAudio() {
    if (sound) {
      setSound(false);
      return;
    }
    try {
      const ctx = (audio.current = new AudioContext());
      if (ctx.state === "suspended")
        void ctx.resume().catch(() => setSound(false));
      setSound(true);
    } catch {
      setSound(false);
    }
  }
  function chime(notes: number[]) {
    const ctx = audio.current;
    if (!ctx) return;
    notes.forEach((hz, i) =>
      tone(ctx, hz, ctx.currentTime + 0.095 * i, 0.24, 0.068),
    );
  }
  const state = puzzleState(index, actions);
  if (!state || (actions.length === 128 && !(state.hard && state.done))) {
    return (
      <p role="alert">
        조작 기록을 이어갈 수 없어요. 아래의 다시 시작을 눌러 주세요.
      </p>
    );
  }
  const { task, detail, hint, labels, values, hard, done, readout } = state;
  function act(i: number) {
    if (done) return;
    const next = [...actions, String(i)];
    const updated = puzzleState(index, next);
    if (!updated) return;
    chime(
      updated.done
        ? [440, 554, 660, 880]
        : updated.error
          ? [247, 165]
          : [updated.values[i] ? 495 : 330],
    );
    onChange(next);
  }
  const buttons = (large: boolean) => (
    <div
      className={large ? "pz-board" : "pz-buttons"}
      data-bits={index <= 1 || undefined}
      data-mask={(index === 1 && hard) || undefined}
    >
      {labels.map((label, i) => (
        <button
          type="button"
          key={label}
          disabled={done}
          data-lit={values[i]}
          onClick={() => act(i)}
          aria-pressed={
            index <= 1 || (index === 7 && (i === 2 || i === 3))
              ? !!values[i]
              : undefined
          }
        >
          <span aria-hidden="true">
            {index <= 1 && i < (index === 0 ? 8 : 4)
              ? values[i]
              : values[i]
                ? "●"
                : "○"}
          </span>
          {label}
        </button>
      ))}
    </div>
  );
  const phase = hard ? "직접 해결" : "따라 하기";
  const instructions = state.error
    ? [
        "",
        "마스크가 필요한 자리만 통과시키는지 확인하세요.",
        "",
        readout.includes("거부")
          ? "직접 접근이 거부됐어요. 커널에 요청하세요."
          : "앱에서 커널로, 커널에서 장치로 요청해 보세요.",
        "지금은 다른 계층이 처리할 차례예요.",
        readout.includes("대기")
          ? "버퍼에 시작 기준만큼 조각을 채우세요."
          : "영상이 끊겼어요. 미리 채운 양과 재생 속도를 확인하세요.",
        "연결 방식을 바꾸고 다시 보내세요.",
        detail.split(" 왼쪽")[0],
      ][index]
    : index === 1 && hard
      ? detail.split(".")[0]
      : index === 0 && !state.grouped
        ? "숫자 칩을 같은 숫자 칸에 놓고 레버를 왼쪽으로 당기세요."
        : "칩을 화면의 같은 칸에 끌어 놓거나 클릭하세요.";
  const success = done && (
    <div className="pz-result" role="status">
      <strong className="pz-success">
        {hard ? "도전 성공! 아래에서 완료 확인을 누르세요." : "연습 성공!"}
      </strong>
      {!hard && (
        <button
          type="button"
          className="pz-next"
          onClick={() => onChange([...actions, "next"])}
        >
          다음 도전으로 →
        </button>
      )}
    </div>
  );
  const tools = (
    <div className="pz-tools">
      <button
        type="button"
        aria-pressed={flat}
        onClick={() => {
          setFlat((flatView = !flat));
          setFallback(false);
        }}
      >
        {flat ? "3D로 보기" : "2D로 보기"}
      </button>
      <button
        type="button"
        aria-pressed={sound}
        onClick={toggleAudio}
        title="배경음과 효과음"
      >
        소리 {sound ? "켬" : "끔"}
      </button>
      {!flat && (
        <button
          type="button"
          className="pz-assist"
          aria-expanded={assist}
          aria-controls="pz-panel"
          ref={assistButton}
          onClick={() => setAssist(!assist)}
        >
          {assist ? "도움 닫기 ×" : "힌트 · 조작"}
        </button>
      )}
    </div>
  );
  return (
    <div className={flat ? "pz-lab" : "pz-lab pz-fps"}>
      <div className="pz-view">
        {flat ? (
          <div className="pz-flat">
            <small>2D / {String(index + 1).padStart(2, "0")}</small>
            <strong>{readout}</strong>
            {buttons(true)}
            {fallback && (
              <p role="status">
                3D 화면을 불러오지 못해 같은 장치를 평면으로 보여 드려요.
              </p>
            )}
          </div>
        ) : (
          <ViewGuard onFallback={fail}>
            <Suspense fallback={<strong>3D 장치를 준비하고 있어요…</strong>}>
              <World
                zone={index}
                done={done}
                hard={hard}
                error={!!state.error}
                passed={passed}
                labels={labels}
                values={values}
                onAction={act}
                onZone={onZone}
                onFallback={fail}
                readout={readout}
                grouped={state.grouped}
                buffer={state.buffer}
              />
            </Suspense>
          </ViewGuard>
        )}
      </div>
      {!flat && (
        <>
          <div className="pz-objective" aria-live="polite">
            <span>{phase}</span>
            <h2>{task}</h2>
          </div>
          {tools}
          <div className="pz-guide">
            {success || (
              <div
                className="pz-instructions"
                data-error={!!state.error}
                role="status"
              >
                <svg
                  width="16"
                  height="21"
                  viewBox="0 0 16 21"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <rect x="1" y="1" width="14" height="19" rx="7" />
                  <path d="M8 1v8M1 9h14" />
                  <path fill="currentColor" d="M3 7A5 5 0 0 1 6 3v4Z" />
                </svg>
                {instructions}
              </div>
            )}
          </div>
        </>
      )}
      <aside
        key={index}
        id="pz-panel"
        hidden={!flat && !assist}
        className="pz-panel"
        aria-label="실습 조작"
        onKeyDown={(event) => {
          if (!flat && event.key === "Escape") {
            event.stopPropagation();
            setAssist(false);
            assistButton.current?.focus();
          }
        }}
      >
        {flat && (
          <>
            {tools}
            <div className="pz-phase">{phase}</div>
            <h2>{task}</h2>
          </>
        )}
        <div aria-live="polite" aria-atomic="true">
          <div className="pz-signal">{readout}</div>
          {state.buffer && (
            <BufferMeter key={actions.length} {...state.buffer} />
          )}
          <p>{detail}</p>
        </div>
        {flat && success}
        {index === 0 && (
          <button
            type="button"
            className="pz-group"
            disabled={done}
            aria-pressed={state.grouped}
            onClick={() => act(8)}
          >
            {state.grouped ? "✓ 네 칸씩 묶음 · 풀기" : "네 칸씩 묶기"}
          </button>
        )}
        {!flat && buttons(false)}
        {!done && (
          <details key={String(hard)}>
            <summary>힌트 1 · 어디부터 볼까요?</summary>
            <p>{cues[index]}</p>
            <details>
              <summary>힌트 2 · 조작 방법</summary>
              <p>{hint}</p>
            </details>
          </details>
        )}
        {actions.length > 0 && !done && actions.at(-1) !== "next" && (
          <button
            type="button"
            className="pz-undo"
            onClick={() => onChange(actions.slice(0, -1))}
          >
            ↶ 한 단계 되돌리기
          </button>
        )}
      </aside>
    </div>
  );
}
