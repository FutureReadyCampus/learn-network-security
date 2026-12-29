import { useRef, useState, type PointerEvent } from "react";
import type { Mission } from "./rules.mjs";
import "./track.css";

type Props = {
  m: Mission;
  options: string[];
  values: string[];
  change: (values: string[]) => void;
  running: boolean;
};

const paints = [
  "#ffba4e",
  "#80d8cb",
  "#ffa482",
  "#9ccffc",
  "#d0b7fc",
  "#c0dc6f",
];

// A selected piece is a change to this specific experiment.
const tasks: Record<string, string> = {
  "u01-13": "달라진 곳 표시",
  "u01-20": "중계 복구 목록",
  "u02-06": "첫 구간 주소 붙이기",
  "u02-07": "양 끝 표시",
  "u02-09": "인쇄할 기기 짝짓기",
  "u02-11": "조각 교환 예약",
  "u03-05": "통신 카드 장착",
  "u03-08": "접속 기록 남기기",
  "u03-15": "포트로 복사",
  "u03-16": "연결 점검 목록",
  "u03-19": "같은 구역 표시",
  "u04-03": "주소 검사",
  "u04-07": "10.4.7과 비교",
  "u04-11": "패킷 크기 재기",
  "u04-13": "기록 공유 준비",
  "u04-14": "겉과 속 관찰",
  "u04-17": "글자 이어 읽기",
  "u05-01": "IP 헤더 채우기",
  "u05-13": "10.8.5와 비교",
  "u05-20": "내부 경로 표시",
  "u06-02": "세 번 통과 시험",
  "u06-04": "자동 설정 적용",
  "u06-07": "주소 빌려주기",
  "u06-08": "방송 범위 표시",
  "u06-13": "웹 접속 준비",
  "u06-17": "질문 전달",
  "u06-18": "답장 작성",
  "u07-01": "웹 점검 목록",
  "u07-03": "접속 시도",
  "u07-04": "연결 준비",
  "u07-06": "추가 조사 목록",
  "u07-08": "앱 기능 추가",
  "u07-11": "SYN 헤더 채우기",
  "u07-16": "미확인 표시",
  "u07-17": "남은 통신 허용",
  "u07-19": "대기 상황 기록",
  "u08-02": "알 수 없는 값 표시",
  "u08-07": "원인 후보 표시",
  "u08-09": "답장 포트 붙이기",
  "u08-12": "버퍼에 넣어 보기",
  "u08-13": "혼잡 경보 설정",
  "u08-17": "게임 기능 적용",
  "u08-18": "TCP 적용",
  "u09-06": "연결 점검 목록",
  "u09-07": "웹 체험 등록",
  "u09-10": "주소에 설명 붙이기",
  "u09-11": "웹 자원 요청",
  "u09-14": "응답 방법 등록",
  "u09-15": "요청 주소 조립",
  "u09-19": "GET 요청 등록",
  "u10-03": "사진 불러오기",
  "u10-04": "안내문 꾸미기",
  "u10-08": "GET 요청 등록",
  "u10-17": "보호 구간 표시",
  "u10-19": "예약 거절",
  "u11-02": "복구 목록",
  "u11-03": "계속 실행",
  "u11-08": "휴업 표시",
  "u11-11": "겉에서 관측",
  "u11-13": "프록시 경유",
  "u11-17": "기록 항목 설정",
  "u12-01": "집 안 주소 등록",
  "u12-02": "둘째 수 검사",
  "u12-04": "추가 조사 목록",
  "u12-10": "달라진 번호 표시",
  "u12-14": "외부 접속 시험",
  "u12-15": "수신 준비",
  "u13-02": "예상 결과 기록",
  "u13-04": "분배 기준 설정",
  "u13-05": "손님 연결",
  "u13-11": "공통 장애점 표시",
  "u13-13": "계약 점검 목록",
  "u13-14": "접속 결과 예측",
  "u13-17": "7판으로 갱신",
  "u13-18": "공동 보관 허용",
  "u14-01": "회사망 밖 표시",
  "u14-04": "터널의 특징 기록",
  "u14-06": "관리 규칙 적용",
  "u14-07": "터널로 전송",
  "u14-10": "내부 점검 목록",
  "u14-11": "관측 항목 기록",
  "u14-20": "로그인 점검 목록",
  "u15-01": "추가 확인 표시",
  "u15-03": "안내 예외 등록",
  "u15-06": "검사 항목 설정",
  "u15-09": "답장 허용",
  "u15-11": "미확인 표시",
  "u15-12": "장비 점검 목록",
  "u15-13": "교사 권한 부여",
};
function scene(id: string) {
  if (
    [
      "u04-15",
      "u07-05",
      "u03-01",
      "u03-07",
      "u09-02",
      "u09-16",
      "u01-16",
    ].includes(id)
  )
    return "layers";
  if (["u06-09", "u07-09", "u07-18", "u02-10", "u06-14", "u10-09"].includes(id))
    return "talk";
  if (
    [
      "u02-02",
      "u04-09",
      "u06-11",
      "u09-04",
      "u11-18",
      "u14-09",
      "u15-07",
    ].includes(id)
  )
    return "route";
  if (
    [
      "u03-15",
      "u03-19",
      "u06-07",
      "u06-08",
      "u06-17",
      "u07-03",
      "u11-08",
      "u13-05",
      "u13-17",
      "u15-01",
    ].includes(id)
  )
    return "nodes";
  return "steps";
}

function experiment(id: string, values: string[], latest: string) {
  const n = parseInt(latest);
  switch (id) {
    case "u04-03":
      return (
        latest.split(".").length +
        "묶음 · 가장 큰 수 " +
        Math.max(...latest.split(".").map(Number))
      );
    case "u04-07":
    case "u05-13":
      return "앞 세 묶음 → " + latest.split(".").slice(0, 3).join(".");
    case "u12-02":
      return "둘째 수 → " + latest.split(".")[1] + " (범위 16~31)";
    case "u04-11":
      return n + " + 20 = " + (n + 20) + "바이트 · 한도 100";
    case "u04-17":
      return "쉼 없이 읽으면 " + latest.replaceAll("·", "");
    case "u06-02":
      return (
        "TTL  " +
        Array.from({ length: Math.min(n, 3) + 1 }, (_, i) => n - i).join(
          " → ",
        ) +
        (n <= 3 ? " · 멈춤" : " · 통과")
      );
    case "u08-12": {
      const k = "한두세네".indexOf(latest[0]) + 1 || 8;
      return (
        "▣".repeat(5) +
        "■".repeat(Math.min(3, k)) +
        "□".repeat(Math.max(0, 3 - k)) +
        (k > 3 ? " " + (k - 3) + "칸 부족" : " " + (3 - k) + "칸 남음")
      );
    }
    case "u09-15":
      return (
        "/" +
        (values.includes("books") ? "books" : "") +
        (values.includes("year=2025") ? "?year=2025" : "") +
        (values.includes("spring") ? "#spring" : "")
      );
    case "u10-19":
      return "신청 " + n + "명 · 예약 범위 1~6명";
    case "u13-17":
      return (
        latest +
        " " +
        ({ 서울: 7, 도쿄: 6, 부산: 5 } as Record<string, number>)[latest] +
        "판 → 7판"
      );
    case "u03-15":
      return "1번 → " + values.join(" · ");
    case "u06-07":
      return (
        latest +
        "번 · " +
        (n === 14
          ? "프린터 전용"
          : n === 11 || n === 13
            ? "이미 사용 중"
            : "빈 주소")
      );
    case "u07-03":
      return (
        latest +
        "번 · " +
        (n === 80 || n === 443 ? "응답 도착" : "대기 중인 서비스 없음")
      );
    case "u05-06":
      return (
        "TTL 2 → " +
        values
          .map((v) => (v.includes("줄임") ? v.match(/[01]/)?.[0] : "폐기"))
          .join(" → ")
      );
  }
}
export default function Track({ m, options, values, change, running }: Props) {
  const order = m.mode === "order";
  const count = values.length;
  const capacity = m.answer.length;
  const full = count >= capacity;
  const items = order
    ? [...values, ...options.filter((v) => !values.includes(v))]
    : options;
  const bed = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const [hover, mark] = useState<number | null>(null);
  const [blocked, warn] = useState(false);

  function place(value: string, dest: number) {
    if (running) return;
    const next = values.filter((v) => v !== value);
    if (dest >= 0) {
      if (!order && next.length >= capacity) {
        if (dest >= capacity) {
          warn(true);
          return;
        }
        next.splice(dest, 1);
      }
      next.splice(dest, 0, value);
    }
    select(value);
    warn(false);
    change(next);
  }

  function start(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0 || running) return;
    delete e.currentTarget.dataset.moved;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function target(e: PointerEvent<HTMLButtonElement>) {
    const { clientX: x, clientY: y } = e;
    const board = bed.current!;
    const r = board.getBoundingClientRect();
    if (
      x < r.left - 10 ||
      x > r.right + 10 ||
      y < r.top - 10 ||
      y > r.bottom + 10
    )
      return -1;
    const cells = board.querySelectorAll(
      order ? "[data-piece]" : "[data-slot]",
    );
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i].getBoundingClientRect();
      if (order ? y < c.bottom : x < c.right) return i;
    }
    return order ? count : capacity;
  }

  function move(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const x = e.clientX - d.x,
      y = e.clientY - d.y;
    if (!d.moved && Math.hypot(x, y) < 6) return;
    d.moved = true;
    e.currentTarget.dataset.moved = "true";
    e.currentTarget.style.setProperty(
      "--drag",
      "translate(" + x + "px," + y + "px) rotate(-3deg) scale(1.04)",
    );
    mark(target(e));
  }

  function end(e: PointerEvent<HTMLButtonElement>, value?: string) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    e.currentTarget.style.removeProperty("--drag");
    mark(null);
    if (d.moved && value) place(value, target(e));
  }

  function controls(value: string) {
    const at = values.indexOf(value);
    return {
      onPointerDown: start,
      onPointerMove: move,
      onPointerUp: (e: PointerEvent<HTMLButtonElement>) => end(e, value),
      onLostPointerCapture: (e: PointerEvent<HTMLButtonElement>) => end(e),
      onPointerCancel: (e: PointerEvent<HTMLButtonElement>) => end(e),
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        if (e.detail === 0 || !e.currentTarget.dataset.moved)
          place(value, at >= 0 ? -1 : count);
      },
    };
  }

  const style = scene(m.id);
  const [recent, select] = useState("");
  const sample = values.includes(recent) ? recent : values.at(-1);
  const result = sample && experiment(m.id, values, sample);
  const label = tasks[m.id] ?? m.title;
  return (
    <div
      data-layout={style}
      className={"toy-track " + (order ? "rail" : "freight")}
      data-running={running}
    >
      <div className="track-guide" aria-live="polite">
        {running
          ? label + " 확인 중…"
          : order
            ? full
              ? "끌어서 순서를 바꿔요. 누르면 빠져요."
              : {
                  layers: "첫 층부터 눌러 쌓아요.",
                  talk: "대화 순서대로 눌러요.",
                  route: "지나갈 곳을 차례로 눌러요.",
                  steps: "먼저 할 일부터 눌러요.",
                  nodes: "먼저 할 일부터 눌러요.",
                }[style]
            : blocked
              ? "자리가 찼어요. 표시한 곳을 다시 눌러요."
              : label + " · " + (full ? "다시 누르면 취소" : "눌러서 적용")}
        <b>
          {count} / {capacity}
        </b>
      </div>
      {order && result && (
        <div className="trial" aria-live="polite">
          {result}
        </div>
      )}
      {!order && (
        <div
          className="loading-dock"
          ref={bed}
          data-over={hover !== null && hover >= 0}
        >
          <div className="van">
            {Array.from({ length: capacity }, (_, i) => {
              const v = values[i];
              return (
                <div key={i} data-slot="" className={i === hover ? "aim" : ""}>
                  {v && (
                    <button
                      type="button"
                      aria-label={v + " 취소"}
                      {...controls(v)}
                    >
                      <span
                        style={{ backgroundColor: paints[options.indexOf(v)] }}
                      >
                        {String.fromCharCode(65 + options.indexOf(v))}
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="trial" aria-live="polite">
            {m.id === "u10-04" ? (
              <strong
                style={{
                  fontSize: values.includes("제목 글자 크기")
                    ? "1.25em"
                    : "1em",
                  lineHeight: values.includes("줄 간격") ? 1.45 : 1,
                  background: values.includes("바탕색") ? "#ffd07b" : "white",
                  color: "#122f44",
                  display: "block",
                  borderRadius: "5px",
                  padding: "2px 5px",
                }}
              >
                축제 안내
                <br />
                토요일 · 나루
              </strong>
            ) : (
              result || sample || "여기에 끌어도 돼요"
            )}
          </div>
        </div>
      )}
      <div className="track-parts" ref={order ? bed : null}>
        {items.map((v, i) => {
          const index = options.indexOf(v),
            at = values.indexOf(v);
          return (
            <button
              key={v}
              data-piece=""
              data-side={
                /^(서버|프린터가|앱이 기온|앱 ACK|앱 FIN)/.test(v)
                  ? "reply"
                  : "ask"
              }
              type="button"
              aria-pressed={at !== -1}
              className={order && hover === i ? "aim" : ""}
              aria-label={
                order
                  ? (at < 0
                      ? "다음 순서에 놓기 "
                      : "" + (at + 1) + "번째, 빼기 ") + v
                  : (at < 0 ? "적용 " : "취소 ") + v
              }
              {...controls(v)}
              onKeyDown={(e) => {
                if (
                  order &&
                  at >= 0 &&
                  ["ArrowUp", "ArrowDown"].includes(e.key)
                ) {
                  e.preventDefault();
                  place(v, Math.max(0, at + (e.key === "ArrowUp" ? -1 : 1)));
                }
              }}
            >
              <span
                style={{ animationDelay: running ? i * 135 + "ms" : undefined }}
              >
                <i
                  aria-hidden="true"
                  style={{ backgroundColor: paints[index] }}
                  data-number={
                    order
                      ? at < 0
                        ? "+"
                        : at + 1
                      : String.fromCharCode(65 + index)
                  }
                />
                {v}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
