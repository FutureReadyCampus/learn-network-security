import { useRef, type PointerEvent } from "react";
import type { Mission } from "./rules.mjs";
import "./signals.css";

const scenes: Record<string, string[][]> = {
  "u01-03": [
    ["사람 없음", "안 누름"],
    ["사람 없음", "버튼 누름"],
    ["사람 옴", "안 누름"],
    ["사람 옴", "버튼 누름"],
  ],
  "u01-04": [
    ["표 없음", "만석"],
    ["표 없음", "빈자리"],
    ["표 있음", "만석"],
    ["표 있음", "빈자리"],
  ],
  "u01-05": [["사용 중"], ["빈자리"], ["사용 중"], ["사용 중"], ["빈자리"]],
  "u01-06": [
    ["꺼짐", "그대로"],
    ["꺼짐", "뒤집기"],
    ["켜짐", "그대로"],
    ["켜짐", "뒤집기"],
  ],
};
const stencil: Record<string, [string, string]> = {
  "u01-07": ["1101", "1011"],
  "u05-08": ["110101", "111100"],
  "u05-10": ["10110111", "11111000"],
  "u05-11": ["00001101", "11111100"],
};
function Seat({ occupied, lit }: { occupied: boolean; lit: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 116">
      <ellipse cx="48" cy="109" rx="44" ry="6" fill="#092641" />
      <rect x="14" y="34" width="68" height="60" rx="16" fill="#802e41" />
      <rect x="14" y="32" width="68" height="50" rx="16" fill="#f87762" />
      <rect x="14" y="72" width="68" height="14" rx="6" fill="#ffac76" />
      <path d="M21 86v19M75 86v19" stroke="#c7bbc0" strokeWidth="9" />
      {occupied && (
        <g>
          <rect x="29" y="45" width="38" height="35" rx="12" fill="#21b7bb" />
          <circle cx="48" cy="35" r="19" fill="#ffd4a5" />
          <path d="M29 33q2-35 39-10l3 13-13-9-29 9" fill="#55414a" />
          <path
            d="M41 37h1M55 37h1"
            strokeWidth="5"
            strokeLinecap="round"
            stroke="#422929"
          />
          <path
            d="M39 78v18M57 78v18"
            strokeLinecap="round"
            stroke="#225074"
            strokeWidth="13"
          />
        </g>
      )}
      <rect
        className="pane"
        x="28"
        y="100"
        width="40"
        height="10"
        rx="5"
        fill={lit ? "#fff670" : "#56617b"}
      />
    </svg>
  );
}
function House({ i, lit, door }: { i: number; lit: boolean; door: boolean }) {
  const paints = ["#f48663", "#5fc8ba", "#fac457", "#bd93dc", "#92acff"];
  return (
    <svg aria-hidden="true" viewBox="0 0 96 116">
      <ellipse cx="47" cy="108" rx="47" ry="7" fill="#051e3988" />
      <path fill={paints[i]} d="M10 105V43L48 12l38 31v62z" />
      <path
        fill="#36233a42"
        d="M10 43L48 12l38 31v12L48 24 10 55zM10 97h76v8H10z"
      />
      <path
        d="M5 45L48 8l43 37"
        fill="none"
        stroke="#8b3b30"
        strokeLinecap="round"
        strokeWidth="10"
      />
      <path
        d="M5 41L48 5l43 36"
        fill="none"
        stroke="#ff8051"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="8"
      />
      <circle cx="48" cy="33" r="7" fill="#66413b" />
      <circle cx="48" cy="33" r="4" fill={lit ? "#fff7cb" : "#91bccc"} />
      <rect
        x="23"
        y="45"
        width="50"
        height={door ? 61 : 46}
        rx="6"
        fill="#fff2cd"
      />
      <rect
        className="pane"
        x="28"
        y="50"
        width="40"
        height={door ? 56 : 36}
        rx="3"
        fill={lit ? "#ffe364" : "#203654"}
      />
      {door ? (
        <g className="entry">
          <rect x="28" y="50" width="40" height="56" rx="3" fill="#135c66" />
          <path d="M34 56h28v17H34z" fill="#75bfbd" />
          <circle cx="60" cy="84" r="3" fill="#ffbb58" />
        </g>
      ) : (
        <path d="M48 48v40M26 68h44" stroke="#fff2cd" strokeWidth="4" />
      )}
      <rect
        x="18"
        y={door ? 102 : 88}
        width="60"
        height="6"
        rx="3"
        fill="#e2ccab"
      />
    </svg>
  );
}

const tips: Record<string, string> = {
  "u01-01": "창문을 눌러 방을 밝히거나 어둡게 해요.",
  "u01-03": "사람과 버튼 표시를 보고 집마다 등을 켜요.",
  "u01-04": "입구를 누르면 문이 열려요. 다시 누르면 닫혀요.",
  "u01-05": "안내할 좌석을 눌러 표시해요.",
  "u01-06": "카드를 뒤집어 마지막 불빛을 표시해요.",
  "u01-07": "전구 아래를 눌러 보이는 빛을 찍어요.",
  "u01-08": "추를 누르면 저울에 올라가요. 다시 누르면 내려와요.",
  "u04-04": "숫자 조각을 누르면 주소에 더해지거나 빠져요.",
  "u05-08": "○는 구멍, ▰는 막힌 곳이에요. 아래 칸에 1을 찍어요.",
  "u05-09":
    "마지막 망 칸을 누르거나 경계를 밀어요. 같은 칸을 누르면 한 칸 줄어요.",
  "u05-10": "아래 숫자를 눌러 지워요. 다시 누르면 복원돼요.",
  "u05-11": "위는 13의 이진수예요. 아래 칸을 눌러 1을 찍어요.",
  "u05-16": "오른쪽 기기 칸을 눌러 방송 주소를 완성해요.",
};
export function signalStart(m: Mission) {
  if (m.id === "u05-10") return [...stencil[m.id][0]];
  if (m.id === "u05-16") return [..."01010000"];
  return m.answer.map(() => "0");
}
export function signalError(m: Mission, i: number, values: string[]) {
  const pos = i + 1 + "번째 ";
  const cond = scenes[m.id]?.[i].join(" · ");
  const n = parseInt(values.join(""), 2);
  switch (m.id) {
    case "u01-01":
      return pos + "창문을 확인해요. 놀러 가도 되는 집만 밝게 해요.";
    case "u01-03":
      return pos + "집은 ‘" + cond + "’예요. 신호가 하나라도 왔나요?";
    case "u01-04":
      return pos + "입구는 ‘" + cond + "’예요. 두 조건을 모두 갖췄나요?";
    case "u01-05":
      return pos + "좌석은 ‘" + cond + "’예요. 손님이 앉을 수 있을까요?";
    case "u01-06":
      return pos + "카드는 ‘" + cond + "’예요. 처음 불빛이 바뀌나요?";
    case "u01-08":
    case "u04-04":
      return (
        "지금은 " +
        n +
        "이에요. 13보다 " +
        Math.abs(13 - n) +
        (n > 13 ? "만큼 커요." : "만큼 작아요.")
      );
    case "u05-09":
      return (
        "지금 경계는 /" +
        (24 + values.filter((x) => x === "1").length) +
        "이에요. 27칸과 비교해 봐요."
      );
    case "u05-10":
      return (
        pos +
        "칸은 " +
        (i < 5 ? "망 자리라 원래 숫자를 남겨요." : "기기 자리라 0으로 지워요.")
      );
    case "u05-11":
      return pos + "칸을 확인해요. /30이면 맨 뒤 두 칸만 0으로 바꿔요.";
    case "u05-16":
      return (
        "기기 번호가 " +
        values.slice(5).join("") +
        "예요. 모두에게 보내려면 어느 칸이 더 필요한가요?"
      );
    default:
      return (
        pos +
        "칸은 " +
        (stencil[m.id][1][i] === "0"
          ? "종이가 막혀 있어요."
          : "구멍이 있어요. 위 숫자도 1인가요?")
      );
  }
}
export default function SignalDesk({
  m,
  values,
  change,
  running,
}: {
  m: Mission;
  values: string[];
  change: (v: string[]) => void;
  running: boolean;
}) {
  const { id } = m,
    rows = scenes[id],
    filter = stencil[id];
  const bits = values.join(""),
    total = parseInt(bits, 2),
    count = values.length;
  const boundary = id === "u05-09",
    erase = id === "u05-10",
    broadcast = id === "u05-16",
    scale = id === "u01-08",
    ip = id === "u04-04";
  const town = id === "u01-01" || !!rows;
  const edge = bits.split("0")[0].length;
  const drag = useRef<number | null>(null);
  function resize(n: number) {
    change(values.map((_, i) => (i < n ? "1" : "0")));
  }
  function sweep(e: PointerEvent) {
    if (!boundary || drag.current === null || running) return;
    const node = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-fuse]");
    if (!node || !e.currentTarget.contains(node)) return;
    const i = Number(node.dataset.fuse);
    if (i !== drag.current) {
      drag.current = i;
      resize(i + 1);
    }
  }
  function toggle(i: number) {
    if (running) return;
    if (boundary) return resize(edge === i + 1 ? i : i + 1);
    change(values.map((v, j) => (i === j ? (v === "1" ? "0" : "1") : v)));
  }
  const result = boundary
    ? "망 /" + (24 + edge) + " · 기기 " + (8 - edge) + "칸"
    : scale
      ? "저울 " + total + " / 13점"
      : ip
        ? "192.168.1." + total
        : id === "u05-11"
          ? "망 주소 10.0.2." + total
          : broadcast
            ? "망 01010 · 기기 " + bits.slice(5)
            : erase
              ? "남은 값 " + bits + " = " + total
              : id === "u01-04"
                ? "열린 문 " + values.filter((v) => v === "1").length + "개"
                : bits.split("").join(" ");
  return (
    <div className="signal-desk" data-running={running} data-id={id}>
      <div className="signal-tip">{tips[id]}</div>
      <div
        className={"switchboard" + (town ? " town" : "")}
        style={{ gridTemplateColumns: "repeat(" + count + ",minmax(0,1fr))" }}
        onPointerMove={sweep}
        onPointerCancel={() => (drag.current = null)}
        onLostPointerCapture={() => (drag.current = null)}
      >
        {values.map((v, i) => {
          const on = v === "1",
            weight = 2 ** (count - i - 1),
            locked = broadcast && i < 5;
          const label = rows
            ? rows[i].join(" · ")
            : scale || ip
              ? weight + "점"
              : boundary
                ? "망 " + (25 + i) + "칸"
                : broadcast
                  ? locked
                    ? "망 번호"
                    : "기기 자리"
                  : filter
                    ? "원본 " +
                      filter[0][i] +
                      (erase || id === "u05-11"
                        ? ""
                        : " 가림판 " + filter[1][i])
                    : "창문";
          return (
            <button
              key={i}
              className="fuse"
              data-fuse={i}
              disabled={locked}
              aria-label={i + 1 + "번 " + label + ", 현재 " + v}
              aria-pressed={on}
              onPointerDown={(e) => {
                if (!boundary || !e.isPrimary || e.button !== 0 || running)
                  return;
                drag.current = i;
                e.currentTarget.setPointerCapture(e.pointerId);
                toggle(i);
              }}
              onClick={(e) => {
                if (!boundary || !e.detail) toggle(i);
              }}
            >
              {town ? (
                <>
                  {id === "u01-05" ? (
                    <Seat occupied={rows[i][0] === "사용 중"} lit={on} />
                  ) : id === "u01-06" ? (
                    <strong className="flip">{on ? "☀" : "☾"}</strong>
                  ) : (
                    <House i={i} lit={on} door={id === "u01-04"} />
                  )}
                  {rows?.[i].map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </>
              ) : scale || ip ? (
                <span className="weight">{weight}</span>
              ) : filter ? (
                <>
                  <span className="sensor">{filter[0][i]}</span>
                  {!erase && id !== "u05-11" ? (
                    <span className="shutter">
                      {filter[1][i] === "1" ? "○" : "▰"}
                    </span>
                  ) : (
                    <span>↓</span>
                  )}
                </>
              ) : (
                <span>{boundary ? 25 + i : locked ? "망" : "기기"}</span>
              )}
              <strong className="stamp">
                {town
                  ? id === "u01-04"
                    ? on
                      ? "열림"
                      : "닫힘"
                    : on
                      ? "켜짐"
                      : "꺼짐"
                  : v}
              </strong>
            </button>
          );
        })}
        <div className="meter" aria-live="polite">
          {result}
        </div>
      </div>
    </div>
  );
}
