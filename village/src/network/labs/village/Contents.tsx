import { useEffect, useRef } from "react";
import atlas from "virtual:network-village";

const number = (n: number) => String(n).padStart(2, "0");
export default function Contents({
  wide,
  inert,
  active,
  unit,
  lesson,
  passed,
  review,
  next,
  close,
  go,
}: {
  wide: boolean;
  inert: boolean;
  active: string;
  unit: number;
  lesson: number;
  passed: Record<string, boolean>;
  review: boolean;
  next: number;
  close: () => void;
  go: (unit: number, index?: number) => void;
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLElement>(null);
  useEffect(() => {
    const dialog = drawer.current;
    dialog?.showModal();
    const nav = list.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && current)
      nav.scrollTop =
        current.getBoundingClientRect().top -
        nav.getBoundingClientRect().top -
        nav.clientHeight * 0.38;
    return () => {
      dialog?.close();
    };
  }, [wide]);
  const content = (
    <>
      <div className="toc-head">
        <div>
          Network Foundations
          <small>
            {review ? "검토 모드" : "실습 미리보기"} ·{" "}
            {atlas.reduce(
              (n, u) => n + u.missions.filter((m) => passed[m.id]).length,
              0,
            )}{" "}
            / {atlas.length * 20} 완료
          </small>
        </div>
        <button aria-label="목차 닫기" onClick={close}>
          ×
        </button>
      </div>
      <nav ref={list} aria-label="Unit별 네트워크 실습 목차">
        {atlas.map((u) => {
          const first = u.missions.findIndex((m) => !passed[m.id]);
          return (
            <details key={u.unit} open={unit === u.unit}>
              <summary>
                <b>Unit {number(u.unit)}</b>
                <span>{u.title}</span>
              </summary>
              {u.lessons.map((title, j) => {
                const items = u.missions.filter((m) => m.lesson === j + 1);
                if (!items.length) return null;
                const here = u.unit === unit && j + 1 === lesson;
                return (
                  <details key={j} open={here} className={here ? "here" : ""}>
                    <summary>
                      <b>{number(j + 1)}</b>
                      <span>
                        {title}
                        <small>
                          실습 {items.filter((m) => passed[m.id]).length}/
                          {items.length}
                        </small>
                      </span>
                    </summary>
                    {items.map((m) => {
                      const i = u.missions.indexOf(m);
                      const locked =
                        !review && (u.unit > next || (first >= 0 && i > first));
                      return (
                        <button
                          key={m.id}
                          disabled={locked}
                          aria-current={active === m.id ? "page" : undefined}
                          onClick={() => {
                            if (m.id !== active) go(u.unit, i);
                            else if (!wide) close();
                          }}
                        >
                          <b>{number(i + 1)}</b>
                          <span>{m.title}</span>
                          {passed[m.id] ? (
                            <em aria-label="완료">✓</em>
                          ) : locked ? (
                            <small>잠김</small>
                          ) : null}
                        </button>
                      );
                    })}
                  </details>
                );
              })}
            </details>
          );
        })}
      </nav>
    </>
  );
  return wide ? (
    <aside inert={inert} className="course-toc">
      {content}
    </aside>
  ) : (
    <dialog
      aria-label="실습 목차"
      className="course-toc"
      ref={drawer}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      {content}
    </dialog>
  );
}
