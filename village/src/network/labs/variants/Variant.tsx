import { Workshop } from "./Workshop";
import { places } from "./city/patrol";
import { lessons } from "./city/lessons";

import { useSound } from "./sound";
import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { localGet, localSet } from "../../../storage";
import type Lab from "../Lab";
import { games } from "./board";
import catalog from "./catalog.json";
import "./variant.css";
const Machine = lazy(() => import("./Machine"));
type Save = {
  started: boolean;
  hard: boolean;
  actions: number[];
  passed: boolean;
};
const fresh: Save = { started: false, hard: false, actions: [], passed: false };
export default function Variant({
  initial,
  close,
  onSelect,
  preview,
  reviewControls,
}: ComponentProps<typeof Lab>) {
  const kind = catalog.findIndex((x) => x.id === initial);
  const embedded = preview === "village";
  const key = (embedded ? "nf-village-extra:" : "nf-city-school:") + initial;
  const [save, update] = useState(() => {
    const previous = localGet(key, fresh);
    return previous.passed &&
      previous.hard &&
      games[kind](true, previous.actions).solved
      ? { ...fresh, passed: true }
      : previous;
  });
  const { enabled, toggleSound, play } = useSound();
  const stage = String(kind + 1).padStart(2, "0");
  const device = kind === 0 ? 0 : kind <= 4 ? 1 : kind - 3;
  const item = catalog[kind];

  const note = useRef<HTMLDialogElement>(null);
  const lesson = lessons[kind];
  const last = kind === catalog.length - 1;
  const [flat, toggle] = useState(false),
    [hint, tell] = useState(false);
  const [stored, status] = useState(true);
  const success = useRef<HTMLDialogElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  const { hard, actions } = save;
  const board = useMemo(
    () => games[kind](hard, actions),
    [kind, hard, actions],
  );
  const [check, ask] = useState(false);
  const study = !save.started || check;
  const won = board.solved && hard;
  useEffect(() => {
    if (won) success.current?.showModal();
  }, [won]);
  const go = (id: string) => onSelect?.(id);
  // A single drag can dispatch two actions before React renders again.
  const input = useRef(actions);
  input.current = actions;
  function press(i: number) {
    const current = games[kind](hard, input.current);
    if (current.solved || current.tiles[i]?.disabled) return;
    const next = (input.current = [...input.current, i]);
    const result = games[kind](hard, next);
    play(result.solved ? "success" : result.error ? "error" : "key", i);
    update({
      ...save,
      actions: next,
      passed: save.passed || (hard && result.solved),
    });
  }
  useEffect(() => {
    status(localSet(key, save));
  }, [key, save]);
  return (
    <dialog
      className="nf-lab variant"
      ref={dialog}
      onCancel={(e) => e.preventDefault()}
      aria-label={catalog[kind].title}
    >
      <header>
        <button className="stage-home" onClick={() => go("city")}>
          ‹ {embedded ? "작업대" : "지도"}
        </button>
        <strong>
          {stage} · {item.title}
        </strong>
        <span>
          {study ? (check ? "생각하기" : "작은 실험") : hard ? "도전" : "연습"}
          {!stored && " · 저장 실패"}
        </span>
        {!study && (
          <button onClick={() => toggle(!flat)}>
            {flat ? "3D 보기" : "2D 조작"}
          </button>
        )}
        <button
          aria-label="효과음"
          aria-pressed={enabled}
          onClick={toggleSound}
        >
          소리 {enabled ? "켬" : "끔"}
        </button>
        {reviewControls?.(initial, go)}
        <button onClick={close}>{embedded ? "닫기 ×" : "검토 목록 ×"}</button>
      </header>
      {study ? (
        <Workshop
          kind={kind}
          check={check}
          click={() => play("key")}
          proceed={() => {
            play("success");
            tell(false);
            update(
              check
                ? { ...save, hard: true, actions: [] }
                : { ...save, started: true },
            );
            ask(false);
          }}
        />
      ) : (
        <>
          <section className="va-room">
            <div className="va-info">
              <div>
                <b>{board.solved ? item.result : board.goal}</b>
                <output aria-live="polite">{board.readout}</output>
              </div>
              {board.rows && (
                <table className="va-data">
                  <tbody>
                    {board.rows.map(([name, ...cells]) => (
                      <tr key={name}>
                        <th scope="row">{name}</th>
                        {cells.map((value, i) => (
                          <td key={i} data-one={kind < 5 && value === "1"}>
                            {value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="va-machine">
              {flat ? (
                <div className={kind === 0 ? "va-grid pipe" : "va-grid"}>
                  {board.tiles.map((tile, i) => (
                    <button
                      key={i}
                      disabled={tile.disabled || board.solved}
                      aria-pressed={tile.lit}
                      data-selected={tile.selected}
                      onClick={() => press(i)}
                    >
                      {tile.label}
                    </button>
                  ))}
                </div>
              ) : (
                <Suspense fallback="장치를 조립하고 있어요…">
                  <Machine
                    kind={device}
                    stage={kind}
                    hard={hard}
                    board={board}
                    press={press}
                    fallback={() => {
                      toggle(true);
                    }}
                  />
                </Suspense>
              )}
              {hint && !board.solved && <aside>{board.hint}</aside>}
            </div>
          </section>
          <footer>
            {board.solved ? (
              <>
                <b>✓ {hard ? "복구 완료" : "연습 성공"}</b>
                <output>{board.concept}</output>
                {hard ? (
                  <button onClick={() => success.current?.showModal()}>
                    결과 보기
                  </button>
                ) : (
                  <button
                    data-confirm
                    onClick={() => {
                      ask(true);
                    }}
                  >
                    생각해 보기 →
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    play("reset");
                    update({ ...save, actions: [] });
                  }}
                >
                  초기화
                </button>
                <button
                  disabled={!actions.length}
                  onClick={() => {
                    play("reset");
                    update({ ...save, actions: actions.slice(0, -1) });
                  }}
                >
                  ↶ 한 수 취소
                </button>
                <output>{item.control}</output>
                <button onClick={() => tell(!hint)}>
                  {hint ? "힌트 닫기" : "힌트 보기"}
                </button>
              </>
            )}
            <button onClick={() => note.current?.showModal()}>원리 보기</button>
          </footer>
        </>
      )}
      {won && (
        <dialog
          className="stage-win"
          ref={success}
          aria-label="미션 성공"
          onCancel={(e) => {
            e.preventDefault();
            go("city");
          }}
        >
          <div className="seal">✓</div>
          <small>
            PORT CITY　 /　 {stage}　·　{places[kind]}
          </small>
          <h2>{last ? "도시 전체 복구 완료!" : "미션 성공!"}</h2>
          <b>{item.result}</b>
          <p>{board.concept}</p>
          {!stored && (
            <p role="alert">
              저장 공간을 확인해 주세요. 진도를 저장하지 못했습니다.
            </p>
          )}
          {!last && !embedded && (
            <button
              disabled={!stored}
              data-confirm
              onClick={() => go(catalog[kind + 1].id)}
            >
              다음 미션　·　{catalog[kind + 1].title} →
            </button>
          )}
          <button data-map onClick={() => go("city")}>
            {embedded
              ? "작업대 복귀"
              : last
                ? "완성된 지도 보기"
                : "지도로 돌아가기"}
          </button>
          <button
            onClick={() => {
              tell(false);
              update({ ...fresh, passed: true });
            }}
          >
            다시 플레이
          </button>
        </dialog>
      )}
      <dialog
        className="city-note"
        ref={note}
        onCancel={(e) => e.stopPropagation()}
      >
        <strong>
          {places[kind]} · {item.title}
        </strong>
        <h2>어떻게 알 수 있을까요?</h2>
        <p>{lesson.intro}</p>
        <p>{board.solved ? board.concept : item.description}</p>
        <p>{board.hint}</p>
        <button
          onClick={() => {
            note.current?.close();
            update({ ...save, started: false });
          }}
        >
          작은 실험 다시 하기
        </button>
        <a href={lesson.url} target="_blank" rel="noreferrer">
          {lesson.source} ↗
        </a>
        <button onClick={() => note.current?.close()}>현장으로 돌아가기</button>
      </dialog>
    </dialog>
  );
}
