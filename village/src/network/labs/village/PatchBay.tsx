import { useRef, useState, type PointerEvent } from "react";
import type { Mission } from "./rules.mjs";
import "./patch.css";

// Use the mission's own objects and consequences for the live workspace.
const boards: Record<string, [string, string]> = {
  "u01-09": ["숫자", "네 칸씩 바꿔 C A 6 9가 됐어요."],
  "u01-11": ["작업", "31번만 닫고 52번 그림은 지켰어요."],
  "u01-15": ["점검", "선과 마이크, 말의 차이를 찾았어요."],
  "u01-17": ["작업", "사진이 카드에서 신호로 나가요."],
  "u01-19": ["역할", "요청이 빛이나 전기 신호로 나가요."],
  "u02-03": ["주소", "사진을 받을 기기와 앱을 찾았어요."],
  "u02-05": ["역할", "사진 요청부터 길 찾기까지 나눴어요."],
  "u02-08": ["배치", "교실에서 인쇄를 부탁할 수 있어요."],
  "u02-12": ["경로", "세 곳으로 가는 길을 찾았어요."],
  "u02-13": ["배치", "원본을 보내면서 복사본을 살펴봐요."],
  "u02-14": ["역할", "같은 PC가 다른 일을 맡았어요."],
  "u02-16": ["주소", "장치마다 읽을 표시를 찾았어요."],
  "u02-19": ["포장", "겉부터 한 겹씩 열어 요청을 읽어요."],
  "u03-02": ["역할", "사진의 뜻과 형식, 대화를 구별했어요."],
  "u03-03": ["경로", "한 구간부터 앱까지 범위를 찾았어요."],
  "u03-04": ["신호", "세 가지 신호로 동요를 보내요."],
  "u03-14": ["경로", "각 기기로 나갈 번호를 찾았어요."],
  "u03-20": ["주소", "다음 이웃만 바뀌고 서버 IP는 같아요."],
  "u04-01": ["주소", "공유기가 서버행 첫 배달을 받아요."],
  "u04-10": ["포장", "주소와 그림을 한 패킷에 담았어요."],
  "u04-12": ["주소", "다음 기기와 서버, 서비스를 찾았어요."],
  "u04-16": ["주소", "답장이 51000번으로 돌아가요."],
  "u04-19": ["포장", "통신 규칙마다 묶음 이름이 달라요."],
  "u05-04": ["점검", "라벨에서 목적지와 전달 한도를 읽어요."],
  "u05-07": ["점검", "8번에서 3번으로 가는 중이에요."],
  "u05-12": ["숫자", "255 한 칸마다 8자리씩 늘어요."],
  "u05-18": ["주소", "한 명과 모두에게 따로 보낼 수 있어요."],
  "u06-05": ["설정", "망의 경계와 출구, 이름 찾기를 정했어요."],
  "u06-10": ["대화", "마지막 승인까지 받아 주소를 써요."],
  "u06-15": ["주소", "주소마다 누구에게 물을지 찾았어요."],
  "u06-16": ["주소", "첫 구간에서 받을 대상을 찾았어요."],
  "u07-02": ["주소", "답장이 4100번 창으로 돌아가요."],
  "u07-20": ["점검", "연결 대기와 종료 대기를 구분했어요."],
  "u08-06": ["점검", "기록마다 무엇을 살필지 정했어요."],
  "u08-08": ["포장", "번호와 받을 수 있는 양을 읽어요."],
  "u08-10": ["대화", "시작과 확인, 끝 표시를 붙였어요."],
  "u09-03": ["주소", "이름에 맞는 주소를 찾을 곳이 보여요."],
  "u09-08": ["경로", "지도를 누르니 숲 안내문이 열려요."],
  "u09-09": ["역할", "요청한 문서에서 제목을 읽어요."],
  "u09-12": ["주소", "https://park.example:8443/map"],
  "u09-13": ["경로", "세 그림이 열릴 위치를 찾았어요."],
  "u09-18": ["점검", "없는 사진과 서버 오류를 구별했어요."],
  "u10-01": ["역할", "각 규칙이 맡은 일을 찾았어요."],
  "u10-05": ["작업", "색이 입혀진 책장을 넘길 수 있어요."],
  "u10-10": ["기록", "준과 나리, 손님을 구별했어요."],
  "u10-11": ["작업", "대출 기록을 찾아 답장을 만들어요."],
  "u10-15": ["역할", "요청을 받아 자바 코드를 실행해요."],
  "u10-16": ["포장", "책 제목을 담아 POST /books로 보내요."],
  "u11-01": ["배치", "원본과 복사본의 길을 나눴어요."],
  "u11-05": ["점검", "시간 초과와 즉시 거절을 구별했어요."],
  "u11-09": ["경로", "고장 뒤에도 검사하는 길을 찾았어요."],
  "u11-15": ["기록", "접속한 PC와 회원을 따로 확인해요."],
  "u11-20": ["배치", "누구를 대신할지 정했어요."],
  "u12-07": ["주소", "공유기 안팎의 주소를 나눴어요."],
  "u12-09": ["배달", "수아에게 그림이, 준에게 소리가 가요."],
  "u12-13": ["경로", "번호마다 다른 안내판이 열려요."],
  "u12-18": ["설정", "번호 바꾸기와 거르기를 구별했어요."],
  "u12-20": ["경로", "직접 못 만나도 영상이 이어져요."],
  "u13-16": ["기록", "마지막 질문은 서울에서 왔어요."],
  "u13-20": ["경로", "고장 범위에 알맞게 길을 바꿨어요."],
  "u14-02": ["설정", "자료실을 바로 공개하지 않고 써요."],
  "u14-05": ["경로", "접속할 곳에 맞는 길을 찾았어요."],
  "u14-08": ["포장", "겉은 장비끼리, 속은 PC와 자료실이에요."],
  "u14-14": ["점검", "상대와 내용, 권한을 따로 살펴요."],
  "u14-16": ["주소", "집과 회사에 쓸 주소를 구별했어요."],
  "u14-18": ["기록", "시간을 알아야 계정을 찾을 수 있어요."],
  "u15-14": ["배치", "보고 알리는 일과 차단을 구별했어요."],
  "u15-16": ["점검", "헛경보와 놓친 위험을 구별했어요."],
  "u15-17": ["점검", "특징과 평가, 행동을 따로 살펴요."],
  "u15-20": ["배치", "접속부터 기록 비교까지 일을 나눴어요."],
};
type Point = { x: number; y: number };

export default function PatchBay({
  m,
  options,
  values,
  change,
  running,
}: {
  m: Mission;
  options: string[];
  values: string[];
  change: (v: string[]) => void;
  running: boolean;
}) {
  const count = m.names.length;
  const [selected, select] = useState<number | null>(null);
  const [tip, move] = useState<Point | null>(null);

  const press = useRef<{ port: number; start: Point; dragged: boolean } | null>(
    null,
  );
  const ignoreClick = useRef(false);

  const left = (p: number) => p < count;
  const source = (p: number) =>
    left(p) ? p : values.indexOf(options[p - count]);
  function join(a: number, b: number) {
    const l = left(a) ? a : b,
      r = (left(a) ? b : a) - count;
    const next = values.slice();
    const prior = values.indexOf(options[r]);
    if (prior >= 0) next[prior] = values[l];
    next[l] = options[r];
    select(null);
    change(next);
  }
  function tap(port: number) {
    if (running) return;
    if (selected === port) {
      const index = source(port);
      if (index >= 0 && values[index])
        change(values.map((v, i) => (i === index ? "" : v)));
      select(null);
    } else if (selected !== null && left(port) !== left(selected))
      join(selected, port);
    else select(port);
  }
  function drag(e: PointerEvent) {
    const p = press.current;
    if (!p || !e.isPrimary || running) return;
    if (
      !p.dragged &&
      Math.hypot(e.clientX - p.start.x, e.clientY - p.start.y) < 6
    )
      return;
    p.dragged = true;
    const r = e.currentTarget.getBoundingClientRect();
    select(p.port);
    move({
      x: (100 * (e.clientX - r.left)) / r.width,
      y: (100 * (e.clientY - r.top)) / r.height,
    });
  }
  function release(e: PointerEvent) {
    if (!e.isPrimary) return;
    const p = press.current;
    press.current = null;
    if (!p?.dragged) return;
    ignoreClick.current = true;
    move(null);
    select(null);
    if (running || e.type === "pointercancel") return;
    const target = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-jack]");
    if (!target || !e.currentTarget.contains(target)) return;
    const end = Number(target.dataset.jack);
    if (left(p.port) !== left(end)) join(p.port, end);
  }
  const [kind, done] = boards[m.id] ?? ["분류", "모든 자리를 찾았어요."];
  // Assigned pieces move into their row. Keep the others in shuffled order.
  const free = options.filter((x) => !values.includes(x));
  const rows = values.map((v) => v || free.shift());
  const wrong = values.findIndex((v, i) => v && v !== m.answer[i]);
  const ready = wrong < 0 && values.every(Boolean);
  return (
    <div className="patch-bay" data-kind={kind}>
      <div className="patch-tip" role="status">
        {selected !== null
          ? "맞은편 카드를 눌러요. 한 번 더 누르면 풀려요."
          : ready
            ? done
            : wrong >= 0
              ? wrong + 1 + "번째 줄을 살펴봐요. 다른 카드를 놓아 볼까요?"
              : kind + " 카드 · 양쪽을 하나씩 누르거나 끌어 놓아요."}
      </div>
      <div
        className="patch-panel"
        data-running={running}
        onPointerMove={drag}
        onPointerUp={release}
        onPointerCancel={release}
      >
        {[...m.names, ...options].map((label, p) => {
          const wire = source(p);
          const row = left(p) ? p : rows.indexOf(label);
          const correct = values[row] === m.answer[row];
          const connected = !!values[wire];
          const peer = left(p) ? values[p] : m.names[wire];
          return (
            <button
              type="button"
              key={p}
              data-jack={p}
              data-state={connected ? (correct ? "correct" : "retry") : "free"}
              style={{
                gridRow: row + 1,
              }}
              className={left(p) ? "patch-left" : "patch-right"}
              aria-label={
                label +
                (connected
                  ? ", " + peer + (correct ? ", 맞아요" : ", 다시 살펴봐요")
                  : ", 배치 전")
              }
              aria-pressed={selected === p}
              disabled={running}
              onPointerDown={(e) => {
                if (!e.isPrimary || e.button !== 0) return;
                ignoreClick.current = false;
                press.current = {
                  port: p,
                  start: { x: e.clientX, y: e.clientY },
                  dragged: false,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onClick={(e) => {
                if (e.detail === 0 || !ignoreClick.current) tap(p);
              }}
            >
              <span lang={/^[A-Z_]{10,}$/.test(label) ? "en" : undefined}>
                {label}
              </span>
              {left(p) && (
                <i aria-hidden="true">
                  {connected ? (correct ? "✓" : "?") : row + 1}
                </i>
              )}
            </button>
          );
        })}
        {tip && selected !== null && (
          <span
            aria-hidden="true"
            className="patch-float"
            style={{ left: tip.x + "%", top: tip.y + "%" }}
          >
            {[...m.names, ...options][selected]}
          </span>
        )}
      </div>
    </div>
  );
}
