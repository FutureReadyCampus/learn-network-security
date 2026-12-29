import { useState } from "react";
import catalog from "./catalog.json";
import { lessons } from "./city/lessons";
import "./workshop.css";

const gates = [
  {
    name: "OR",
    inputs: ["사람이 왔어요", "버튼을 눌렀어요"],
    out: "현관등",
    rule: "하나라도 1이면 켜져요. 둘 다 1이어도 켜져요.",
  },
  {
    name: "AND",
    inputs: ["표가 있어요", "자리가 있어요"],
    out: "입장 가능",
    rule: "두 조건이 모두 1이어야 켜져요. 한 가지만 1이면 꺼져요.",
  },
  {
    name: "NOT",
    inputs: ["누가 앉았어요"],
    out: "빈자리 표시",
    rule: "신호 하나를 거꾸로 바꿔요. 0을 넣으면 1, 1을 넣으면 0이 나와요.",
  },
  {
    name: "XOR",
    inputs: ["처음 불빛", "뒤집기"],
    out: "새 불빛",
    rule: "두 수가 다르면 1, 같으면 0이에요. 뒤집기에 1을 넣으면 처음 불빛이 반대로 바뀌어요.",
  },
];
export function Gate({
  index,
  done,
  click,
}: {
  index: number;
  done?: () => void;
  click: () => void;
}) {
  const { name, inputs, out, rule } = gates[index];
  const [state, set] = useState(0);
  const [seen, mark] = useState([0]);
  const one = inputs.length === 1;
  const a = state & 1,
    b = state >> 1;
  const evaluate = (x: number, y: number) =>
    [x | y, x & y, 1 - x, x ^ y][index];
  const value = evaluate(a, b);
  function tryState(next: number) {
    click();
    set(next);
    if (!seen.includes(next)) {
      mark([...seen, next]);
      if (seen.length + 1 === (one ? 2 : 4)) done?.();
    }
  }
  return (
    <>
      <p>
        {index === 0
          ? "현관에 사람이 오거나 버튼을 누르면 불이 켜져요. 아래 두 스위치를 눌러 보세요. 0은 아니요, 1은 예예요."
          : index === 3
            ? "뒤집기가 1이면 켜진 등은 꺼지고 꺼진 등은 켜져요. 두 스위치가 모두 1이면 어떻게 될까요?"
            : one
              ? "사람이 일어나면 빈자리 표시가 켜져요. 의자에 누가 앉으면 어떻게 될까요?"
              : "표와 빈자리가 모두 있어야 입장할 수 있어요. 표만 있을 때도 불이 켜지는지 확인해요."}
      </p>
      <div className="gate-box">
        <div className="gate-label">
          <span>입력</span>
          <span>게이트</span>
          <span>출력</span>
        </div>
        <div className="gate-flow">
          <div>
            {inputs.map((text, i) => (
              <button
                key={text}
                aria-pressed={!!(state & (1 << i))}
                onClick={() => tryState(state ^ (1 << i))}
              >
                <b>{i ? b : a}</b>
                {text}
              </button>
            ))}
          </div>
          <svg viewBox="0 0 140 120" aria-hidden>
            <g fill="none" strokeWidth="5">
              <path
                d={one ? "M0 60H46" : "M0 30H22V44H58"}
                stroke={a ? "#53f3cf" : "#7792a8"}
              />
              {!one && (
                <path d="M0 90H22V76H58" stroke={b ? "#53f3cf" : "#7792a8"} />
              )}
              <path d="M90 60H140" stroke={value ? "#ffce42" : "#7792a8"} />
              <g fill="#fff9df" stroke="#ffbd40" strokeWidth="3">
                {index === 3 && <path d="M28 21Q59 60 28 99" fill="none" />}
                <path
                  d={
                    one
                      ? "M34 19L101 60L34 101Z"
                      : index === 1
                        ? "M37 23H72A37 37 0 0 1 72 97H37Z"
                        : "M39 23Q94 23 113 60Q94 97 39 97Q68 60 39 23Z"
                  }
                />
                {one && <circle cx="107" cy="60" r="6" />}
              </g>
            </g>
            <text
              x={one ? 57 : 76}
              y="66"
              textAnchor="middle"
              fill="#132f49"
              fontSize="17"
              fontWeight="900"
            >
              {name}
            </text>
          </svg>
          <div className="gate-light" data-lit={value}>
            <b>{value}</b>
            {out}
          </div>
        </div>
        <strong aria-live="polite">
          {one ? "NOT " + a : a + " " + name + " " + b} = {value}
          {index === 3 && "　·　OR이면 " + (a | b)}
        </strong>
      </div>
      <p>
        {index === 0 &&
          "스위치의 신호가 입력, 불빛이 출력이에요. 입력을 보고 출력을 정하는 회로를 게이트라고 해요. "}
        <b>{name} 게이트</b>는 {rule}
      </p>
      <p className="gate-tip">
        아래 조합을 눌러 보세요.{" "}
        {one
          ? "0은 빈자리, 1은 사용 중이에요."
          : [
              "앞 숫자는 사람, 뒤 숫자는 버튼이에요.",
              "앞 숫자는 표, 뒤 숫자는 빈자리예요.",
              "",
              "앞 숫자는 처음 불빛, 뒤 숫자는 뒤집기예요.",
            ][index]}
      </p>
      <div className="gate-log">
        {(one ? [0, 1] : [0, 2, 1, 3]).map((i) => (
          <button
            key={i}
            type="button"
            aria-current={i === state}
            onClick={() => tryState(i)}
          >
            {one ? i : (i & 1) + " " + (i >> 1)} →{" "}
            {seen.includes(i) ? evaluate(i & 1, i >> 1) : "?"}
          </button>
        ))}
      </div>
    </>
  );
}

export function Workshop({
  kind,
  check,
  proceed,
  click,
}: {
  kind: number;
  check: boolean;
  proceed: () => void;
  click: () => void;
}) {
  const lesson = lessons[kind],
    gate = kind >= 1 && kind <= 4;
  const [ready, set] = useState(false);
  const [choice, choose] = useState(-1);
  const { question, answers, correct, reason, demo = [] } = lesson;
  return (
    <section className="workshop">
      <article>
        <small>
          {String(kind + 1).padStart(2, "0")}　/　
          {check ? "연습 성공　·　한 번 더 생각하기" : "작은 실험"}　
        </small>
        <h2>{check ? question : catalog[kind].title}</h2>
        {check ? (
          <>
            <div className="think">
              {answers.map((text, i) => (
                <button
                  key={text}
                  aria-pressed={choice === i}
                  disabled={ready}
                  onClick={() => {
                    click();
                    choose(i);
                    set(i === correct);
                  }}
                >
                  {text}
                </button>
              ))}
            </div>
            <p role="status">
              {choice < 0
                ? "앞에서 본 규칙으로 답을 골라 보세요."
                : (ready ? "맞아요! " : "다시 생각해 봐요. ") + reason}
            </p>
          </>
        ) : gate ? (
          <Gate index={kind - 1} done={() => set(true)} click={click} />
        ) : (
          <>
            <p>{lesson.intro}</p>
            <div className="demo">
              <div>
                {demo[ready ? 2 : 0].split("|").map((x, i) => (
                  <b key={i} data-on={x === "1"}>
                    {x}
                  </b>
                ))}
              </div>
              <button
                onClick={() => {
                  click();
                  set(true);
                }}
                disabled={ready}
              >
                {ready ? "✓ 실험 완료" : demo[1]}
              </button>
            </div>
            <p aria-live="polite">
              {ready ? demo[3] : catalog[kind].description}
            </p>
          </>
        )}
        {ready ? (
          <button className="lesson-next" onClick={proceed}>
            {check ? "도전 시작" : "연습 시작"} →
          </button>
        ) : !check && gate ? (
          <p className="gate-tip">
            왼쪽 입력을 눌러서 물음표를 모두 밝혀 보세요.
          </p>
        ) : null}
      </article>
    </section>
  );
}
