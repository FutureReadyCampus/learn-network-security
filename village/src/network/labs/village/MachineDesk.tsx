import type { KeyboardEvent, PointerEvent } from "react";
import type { Mission } from "./rules.mjs";
import "./machine.css";

// Scale and limits describe the apparatus, independently of the solution.
const clocks: Record<string, number> = {
  "u06-06": 6,
  "u06-20": 10,
  "u07-10": 30,
  "u08-19": 12,
  "u08-20": 5,
  "u09-05": 30,
  "u10-14": 12,
  "u11-16": 15,
  "u12-16": 24,
  "u12-19": 12,
  "u13-15": 10,
  "u14-17": 15,
};
const split: Record<string, number> = {
  "u03-12": 8,
  "u05-03": 52,
  "u06-06": 6,
  "u08-20": 5,
  "u12-08": 9,
  "u13-07": 100,
  "u13-15": 10,
  "u15-02": 6,
  "u15-05": 6,
  "u15-10": 5,
};
const sockets: Record<string, number> = {
  "u02-18": 3,
  "u02-20": 9,
  "u03-13": 8,
  "u06-12": 10,
  "u08-04": 6,
  "u08-16": 8,
  "u15-08": 3,
};
const scales: Record<string, number[]> = {
  "u01-02": [32, 4],
  "u01-10": [4, 4],
  "u01-12": [4, 4],
  "u02-04": [4, 4],
  "u03-10": [128, 128],
  "u03-11": [12, 12],
  "u03-18": [8, 64],
  "u04-02": [4, 8],
  "u04-06": [4, 4, 4],
  "u04-08": [32, 32, 32],
  "u04-18": [6, 5],
  "u05-02": [8, 8, 32],
  "u05-05": [5, 5, 5],
  "u05-14": [32, 32],
  "u05-17": [31, 31, 31],
  "u06-03": [120, 120],
  "u07-12": [32, 32],
  "u07-13": [80, 80],
  "u08-01": [16, 16],
  "u08-11": [6, 6, 6],
  "u08-14": [40, 40],
  "u11-07": [12, 12],
  "u12-12": [100, 100, 100],
  "u13-12": [6, 6],
  "u14-12": [100, 20],
};
// A lit cell carries the object being moved in this mission.
const iconPaths = {
  visitor: "M7 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M4 18v-2a6 5 0 0 1 12 0v2Z",
  frame: "M2 3h16v14H2ZM6 3v14M14 3v14M2 8h4M14 8h4M2 12h4M14 12h4",
  app: "M2 3h16v14H2ZM2 8h16M4 5.5h1M8 5.5h1",
  card: "M2 4h16v10H2ZM5 14v3M8 14v3M11 14v3M14 14v3M5 7h5v4H5Z",
  server: "M3 3h14v7H3ZM3 10h14v7H3ZM6 6.5h2M6 13.5h2M13 6.5h1M13 13.5h1",
  laptop: "M3 4h14v10H3ZM3 14l-2 3h18l-2-3",
  route: "M2 10h16M13 5l5 5-5 5",
  letter: "M2 4h16v12H2ZM2 5l8 6 8-6",
  plug: "M3 2h14v11h-4v4H7v-4H3ZM7 3v4M10 3v4M13 3v4",
};
function iconFor(id: string, name: string) {
  if (id === "u13-03") return iconPaths.visitor;
  if (["u01-12", "u07-07", "u08-11", "u11-07"].includes(id))
    return iconPaths.frame;
  if (id === "u01-10") return iconPaths.app;
  if (/카드|인터페이스/.test(name)) return iconPaths.card;
  if (/노트북|호스트|컴퓨터|기기/.test(name)) return iconPaths.laptop;
  if (["u13-12", "u10-13", "u11-04", "u15-05"].includes(id))
    return iconPaths.server;
  if (["u02-15", "u10-18", "u11-14", "u14-03", "u14-13"].includes(id))
    return iconPaths.route;
  if (id === "u03-12") return iconPaths.plug;
  if (
    [
      "u04-18",
      "u07-14",
      "u09-17",
      "u11-12",
      "u13-08",
      "u13-09",
      "u14-19",
      "u15-10",
    ].includes(id)
  )
    return iconPaths.letter;
}
// Show the consequences of the student's settings, independently of grading.
const trials: Record<
  string,
  [string, (a: number, b: number, c: number) => string]
> = {
  "u01-02": [
    "줄을 쓸고 8개씩 묶어 봐요.",
    (a, b) => `${a}비트 · 묶음에 담을 수 있는 양 ${8 * b}비트`,
  ],
  "u01-10": [
    "설치 상자와 열린 창을 따로 놓아요.",
    (a, b) => `설치 ${a}개 · 지금 열린 창 ${b}개`,
  ],
  "u01-12": [
    "재생 뒤 남은 장면을 줄마다 담아요.",
    (a, b) => `남은 장면 ${a}장 → ${b}장`,
  ],
  "u02-04": [
    "노트북을 놓고 쓸 카드를 붙여요.",
    (a, b) => `노트북 ${a}대에 카드 ${b}장`,
  ],
  "u02-15": ["갈 길과 돌아올 길을 늘려요.", (a, b) => `왕복 ${a + b}구간`],
  "u02-18": [
    "목적지마다 출구 번호를 눌러요.",
    (a, b, c) => `도서관 ↗ ${a} · 체육관 ↗ ${b} · 그 외 ↗ ${c}`,
  ],
  "u02-20": [
    "목적지별로 쓸 길의 점수를 찍어요.",
    (a, b) => `학교 ${a}점 길 · 공원 ${b}점 길`,
  ],
  "u03-06": [
    "노트북과 연결 카드를 늘려요.",
    (a, b) => `${a}대에 두 장씩 필요해요. ${2 * a}장 중 ${b}장`,
  ],
  "u03-10": [
    "프레임 끝을 끌어 길이를 재요.",
    (a, b) =>
      b > a ? "떼어 낸 뒤가 원래보다 길어요." : `떼어 낸 길이 ${a - b}바이트`,
  ],
  "u03-11": [
    "한 칸에 8비트씩 묶어요.",
    (a, b) => `다시 풀면 ${a * 8} Mbps와 ${b * 8} Mbps`,
  ],
  "u03-12": [
    "쓰는 포트와 빈 포트를 나눠요.",
    (a, b) => `연결 ${a}곳 · 빈자리 ${b}곳`,
  ],
  "u03-13": [
    "마지막으로 본 포트를 눌러 저장해요.",
    (a, b) => `스위치 표  A → ${a}번 · B → ${b}번`,
  ],
  "u03-18": [
    "FF를 한 칸씩 쌓고 비트 수를 늘려요.",
    (a, b) => `FF ${a}개는 ${8 * a}비트 · 담은 양 ${b}비트`,
  ],
  "u04-02": [
    "불빛 모양을 00과 000부터 모아요.",
    (a, b) => `모은 모양 ${a}개 → ${b}개`,
  ],
  "u04-05": [
    "1이 놓인 자리의 점수를 더해요.",
    (a, b) => `점 사이에 넣을 두 수  ${a} . ${b}`,
  ],
  "u04-06": [
    "노트북에 카드를 달고 주소를 나눠 줘요.",
    (a, b, c) => `${a}대 · 카드 ${b}장에 주소 ${c}개`,
  ],
  "u04-08": [
    "기기 몫을 끌어 망과 합쳐 봐요.",
    (a, b, c) => `두 부분의 합 ${16 + a} · ${24 + b} · ${28 + c}비트`,
  ],
  "u04-18": [
    "봉투를 놓고 끝 봉투에 편지를 담아요.",
    (a, b) =>
      a ? `담은 편지 ${5 * (a - 1) + b}바이트` : "먼저 봉투를 하나 놓아요.",
  ],
  "u05-02": [
    "버전과 묶음을 읽고 헤더를 늘려요.",
    (a, b, c) => `버전 ${a} · ${b}묶음은 ${4 * b}바이트 · 설정 ${c}`,
  ],
  "u05-03": [
    "경계를 밀어 헤더와 내용을 나눠요.",
    (a, b) => `헤더 ${a / 4}묶음 · 내용 ${b}바이트`,
  ],
  "u05-05": [
    "라우터를 지날 때마다 TTL을 줄여요.",
    (a, b, c) => `남은 TTL  5 → ${a} → ${b} → ${c}`,
  ],
  "u05-14": [
    "주소를 늘리고 기기 몫을 남겨요.",
    (a, b) =>
      b > a
        ? "전체보다 기기용 주소가 많아요."
        : `기기에 주지 않은 주소 ${a - b}개`,
  ],
  "u05-15": [
    "주소 묶음과 비트 수를 함께 키워요.",
    (a, b) => `${b}비트로 ${2 ** b}가지 · 필요한 주소 ${a}개`,
  ],
  "u05-17": [
    "세 표지를 주소 끝 번호에 놓아요.",
    (a, b, c) => `망 .${a} → 첫 기기 .${b} → 전체 .${c}`,
  ],
  "u06-03": [
    "두 조각에 헤더를 각각 덧대요.",
    (a, b) =>
      a < 80 || b < 40
        ? "조각을 담을 자리부터 늘려요."
        : `헤더로 늘어난 양 ${a - 80} · ${b - 40}바이트`,
  ],
  "u06-06": [
    "바늘로 빌린 시간을 둘로 나눠요.",
    (a, b) => `지금 ${9 + a}시 · 반납까지 ${b}시간`,
  ],
  "u06-12": [
    "유선 주소 두 개의 끝 수를 찍어요.",
    (a, b) => `내 주소 .${a} → 게이트웨이 .${b}`,
  ],
  "u06-20": [
    "바늘을 돌려 왕복 시간을 재요.",
    (a, b) => `돌아온 시각 ${2 + a}ms · ${11 + b}ms`,
  ],
  "u07-07": [
    "새로 받을 수 있는 칸을 펴요.",
    (a, b) => `버퍼 안의 데이터 ${8 - a}칸 → ${8 - b}칸`,
  ],
  "u07-10": [
    "왕복과 차이를 두 바늘로 재요.",
    (a, b) => `왕복 ${a}ms · 두 길의 차이 ${b}ms`,
  ],
  "u07-12": [
    "받은 바이트 바로 뒤에 ACK를 놓아요.",
    (a, b) => `다음에 기다릴 번호 ${a} → ${b}`,
  ],
  "u07-13": [
    "상대의 SYN 다음 칸을 가리켜요.",
    (a, b) => `서버가 기다릴 번호 ${a} · 나는 ${b}`,
  ],
  "u07-14": [
    "조각을 놓고 끝 조각만 따로 채워요.",
    (a, b) =>
      a ? `사진 전체 ${8 * (a - 1) + b}바이트` : "먼저 조각을 하나 놓아요.",
  ],
  "u08-01": [
    "K와 그 다음 칸에 표지를 놓아요.",
    (a, b) => `K는 ${a}번 · 다음 요청은 ${b}번`,
  ],
  "u08-04": [
    "빠진 자리를 찾아 ACK를 옮겨요.",
    (a, b) =>
      a === 0 || b === 0
        ? "첫 바이트는 1번이에요."
        : `연속해서 받은 끝 번호 ${a - 1} → ${b - 1}`,
  ],
  "u08-11": [
    "장면이 드나든 뒤 빈칸을 표시해요.",
    (a, b, c) => `담긴 장면 ${6 - a} → ${6 - b} → ${6 - c}장`,
  ],
  "u08-14": [
    "같은 내용 앞에 머리글을 붙여요.",
    (a, b) =>
      a < 12 || b < 12
        ? "내용 12바이트부터 담아 봐요."
        : `머리글만 UDP ${a - 12} · TCP ${b - 12}바이트`,
  ],
  "u08-16": [
    "화면에 남길 위치 번호를 찍어요.",
    (a, b) => `표시할 위치 ${a}번 → ${b}번`,
  ],
  "u08-19": [
    "다음 시도까지 시계를 돌려요.",
    (a, b) => `세 번 기다린 시간 ${2 + a + b}초`,
  ],
  "u08-20": [
    "시계로 재생과 멈춤을 나눠요.",
    (a, b) => `필요한 장면 ${2 * a}장 · 멈춤 ${b}초`,
  ],
  "u09-05": [
    "주소를 기억할 남은 초를 돌려 맞춰요.",
    (a, b) => `처음부터 만료까지 ${12 + a}초 · ${24 + b}초`,
  ],
  "u09-17": [
    "요청을 쌓고 응답을 짝지어요.",
    (a, b) => `짝을 이룬 요청과 응답 ${Math.min(a, b)}쌍`,
  ],
  "u10-13": [
    "역할을 늘려 컴퓨터에 나눠요.",
    (a, b) => `역할 ${a}개를 컴퓨터 ${b}대에 배치`,
  ],
  "u10-14": [
    "시계를 돌려 두 경로를 비교해요.",
    (a, b) => (b > a ? "바꾼 뒤 시간이 더 길어요." : `줄어든 시간 ${a - b}초`),
  ],
  "u10-18": [
    "경로를 보호 구간과 평문으로 나눠요.",
    (a, b) => `전체 ${a + b}구간 중 TLS ${a}구간`,
  ],
  "u11-04": [
    "남은 장비와 멈춘 기능을 따로 놓아요.",
    (a, b) => `장비 ${a}대 작동 · 기능 ${b}개 멈춤`,
  ],
  "u11-07": [
    "초당 보낼 장면을 줄마다 채워요.",
    (a, b) =>
      b < a ? "바꾼 뒤 처리량이 줄었어요." : `교체로 늘어난 양 초당 ${b - a}장`,
  ],
  "u11-12": [
    "빠진 사본과 도착한 원본을 모아요.",
    (a, b) => `받은 사본 ${8 - a}개 · 원본 ${b}개`,
  ],
  "u11-14": [
    "프록시 앞뒤에 연결을 더해요.",
    (a, b) =>
      b < a
        ? "앞쪽 연결만 해도 합계보다 많아요."
        : `앞쪽 ${a}개 · 뒤쪽 ${b - a}개`,
  ],
  "u11-16": [
    "대신 접속할 때의 지연을 재요.",
    (a, b) =>
      a < b
        ? "늘어난 시간이 전체보다 길어요."
        : `직접 연결로 되짚으면 ${a - b}ms`,
  ],
  "u12-03": [
    "안과 밖의 주소를 따로 놓아요.",
    (a, b) => `공유기 안 ${a}개 → 밖 ${b}개`,
  ],
  "u12-06": [
    "출발지 주소와 포트 표지를 놓아요.",
    (a, b) => `IP ${a}종 · 포트 ${b}종`,
  ],
  "u12-08": [
    "장부를 쓸어 만료된 줄을 지워요.",
    (a, b) => `빈 줄 ${a}개 · 유지 중 ${b}개`,
  ],
  "u12-12": [
    "전달표의 세 숫자를 옮겨요.",
    (a, b, c) => `밖 ${a}번 → 안쪽 .${b}의 ${c}번 포트`,
  ],
  "u12-16": [
    "갱신 전과 후의 시계를 돌려요.",
    (a, b) => `처음 만료 ${8 + a}분째 → 갱신 뒤 ${b}분째`,
  ],
  "u12-19": [
    "중계소를 지나는 시간을 재요.",
    (a, b) =>
      a < b
        ? "늘어난 시간이 전체보다 길어요."
        : `중계 ${a}ms · 직접 가면 ${a - b}ms`,
  ],
  "u13-03": [
    "손님을 줄마다 나눠 보내요.",
    (a, b, c) => `손님 ${a + b + c}명 배정 · 대기 ${8 - a - b - c}명`,
  ],
  "u13-07": [
    "문을 닫은 만큼 가동률을 줄여요.",
    (a, b) => `중단 ${a}분 · 가동률 ${b}%`,
  ],
  "u13-08": [
    "두 장비가 맡을 일을 나란히 쌓아요.",
    (a, b) => `초당 처리량 ${a}건 → ${b}건`,
  ],
  "u13-09": [
    "남는 칸과 모자란 칸을 채워요.",
    (a, b) => `초당 받을 수 있는 양 ${9 + a}건 → ${9 - b}건`,
  ],
  "u13-12": [
    "아침과 점심에 서버를 배치해요.",
    (a, b) => `1분에 아침 ${4 * a}명 · 점심 ${4 * b}명 수용`,
  ],
  "u13-15": [
    "메모가 사라질 때까지 시간을 나눠요.",
    (a, b) =>
      a < 4
        ? `변경까지 ${4 - a}분 · 만료까지 ${b}분`
        : `변경 후 ${a - 4}분 · 만료까지 ${b}분`,
  ],
  "u14-03": [
    "지사가 늘면 전용선을 더 놓아요.",
    (a, b) =>
      b < a ? "처음보다 전용선이 줄었어요." : `추가한 전용선 ${b - a}개`,
  ],
  "u14-12": [
    "포장한 뒤의 크기와 초과량을 재요.",
    (a, b) => `포장 후 ${a + 12}바이트 · 90을 담으면 ${100 + b}`,
  ],
  "u14-13": [
    "터널을 놓고 양방향에 SA를 달아요.",
    (a, b) => `${a}쌍에 필요한 SA ${2 * a}개 · 배치 ${b}개`,
  ],
  "u14-17": [
    "지사 경유와 단축 시간을 비교해요.",
    (a, b) =>
      a < b ? "아낀 시간이 전체보다 길어요." : `바로 가는 시간 ${a - b}ms`,
  ],
  "u14-19": [
    "두 터널에 요청을 나눠 실어요.",
    (a, b) =>
      a < b
        ? "회사 요청이 전체보다 많아요."
        : `분할하면 터널 밖으로 ${a - b}건`,
  ],
  "u15-02": [
    "포트를 끄고 두 무리로 나눠요.",
    (a, b) => `끊김 ${a}대 · 연결 유지 ${b}대`,
  ],
  "u15-05": [
    "공유기를 쓸어 확인한 쪽에 옮겨요.",
    (a, b) => `확인 완료 ${a}대 · 조사 대기 ${b}대`,
  ],
  "u15-08": [
    "사람마다 처음 맞는 규칙을 찍어요.",
    (a, b, c) =>
      [a, b, c]
        .map((n) => (n === 3 ? "거절" : n ? "허용" : "미지정"))
        .join(" · "),
  ],
  "u15-10": [
    "장부에 들어갈 연결을 나눠요.",
    (a, b) => `장부 ${9 + a}/12칸 · 대기 ${b}건`,
  ],
};

const weights = [128, 64, 32, 16, 8, 4, 2, 1];
export default function MachineDesk({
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
  const id = m.id,
    clock = clocks[id],
    total = split[id],
    socketsCount = sockets[id];
  const binary = id === "u04-05",
    bulbs = id === "u01-02";
  const dispatch = id === "u13-03";
  const waiting = 8 - values.reduce((n, v) => n + Number(v), 0);
  const [cue, preview] = trials[id] ?? [
    "칸을 눌러 값을 맞춰요.",
    () => values.join(" · "),
  ];
  const [a, b, c] = values.map(Number);
  const ready = values.every(Boolean);
  const meter = !!total && !clock && values.some(Boolean);
  const numbered =
    socketsCount ||
    ["u07-12", "u07-13", "u08-01", "u12-12", "u05-17"].includes(id);
  const timeUnit =
    id === "u06-06"
      ? "시간"
      : ["u12-16", "u13-15"].includes(id)
        ? "분"
        : ["u08-19", "u08-20", "u09-05", "u10-14"].includes(id)
          ? "초"
          : "ms";
  return (
    <div className="machine-desk" data-running={running} data-clock={!!clock}>
      <div className="md-guide" role="status">
        {ready ? preview(a, b, c) : dispatch ? `${cue} 대기 ${waiting}명` : cue}
      </div>
      {meter && (
        <div className="md-share" aria-hidden="true">
          <i style={{ width: (a / total) * 100 + "%" }} />
        </div>
      )}
      <div className="md-case">
        {m.names.map((name, index) => {
          const max =
            clock ||
            total ||
            socketsCount ||
            (binary ? 255 : scales[id]?.[index] || 8);
          const value = Number(values[index]) || 0;
          const icon = iconFor(id, name);
          const capacity = dispatch ? Math.max(0, waiting + value) : max;
          function move(position: number) {
            if (running) return;
            const amount = Math.max(
              0,
              Math.min(capacity, Math.round(position)),
            );
            if (values[index] === String(amount)) return;
            const copy = values.slice();
            copy[index] = String(amount);
            if (total) copy[1 - index] = String(total - amount);
            change(copy);
          }
          function key(e: KeyboardEvent) {
            const targets: Record<string, number> = {
              Home: 0,
              End: max,
              ArrowLeft: value - 1,
              ArrowRight: value + 1,
              ArrowUp: value + 1,
              ArrowDown: value - 1,
              PageUp: value + 10,
              PageDown: value - 10,
            };
            if (e.key in targets) {
              e.preventDefault();
              move(targets[e.key]);
            }
          }
          function drag(e: PointerEvent<HTMLDivElement>) {
            if (running || !e.isPrimary) return;
            const down = e.type === "pointerdown";
            const el = e.currentTarget;
            if (down) {
              if (e.button !== 0) return;
              el.setPointerCapture(e.pointerId);
              el.focus({ preventScroll: true });
            } else if (!el.hasPointerCapture(e.pointerId)) return;
            const box = el.getBoundingClientRect();
            const x = Math.min(
                1,
                Math.max(0, (e.clientX - box.left) / box.width),
              ),
              y = Math.min(
                0.999,
                Math.max(0, (e.clientY - box.top) / box.height),
              );
            if (clock) {
              const angle = (Math.atan2(x - 0.5, 0.5 - y) * 180) / Math.PI;
              move((max * (angle + 145)) / 290);
            } else if (binary) {
              if (down) move(value ^ weights[Math.min(7, Math.floor(x * 8))]);
            } else if (bulbs && index === 0) {
              move(Math.floor(y * 4) * 8 + Math.max(1, Math.ceil(x * 8)));
            } else if (max <= 12) {
              const at = Math.max(1, Math.ceil(max * x));
              move(dispatch && down && at === value ? at - 1 : at);
            } else move(x * max);
          }
          const control = {
            role: "slider",
            tabIndex: running ? -1 : 0,
            "aria-label": name,
            "aria-valuemin": 0,
            "aria-valuemax": capacity,
            "aria-valuenow": value,
            "aria-valuetext": values[index]
              ? values[index] + (clock ? timeUnit : "")
              : "아직 설정하지 않음",
            onKeyDown: key,
            onPointerDown: drag,
            onPointerMove: drag,
          };
          const ratio = value / max;
          return (
            <div
              key={name}
              className="md-lane"
              data-pattern={id === "u04-02"}
              data-numbered={!!numbered}
            >
              <div className="md-label">
                <span>
                  {dispatch ? ["✿ ", "★ ", "☾ "][index] : ""}
                  {name}
                </span>
                <strong>
                  {values[index]
                    ? values[index] + (clock ? timeUnit : "")
                    : "–"}
                </strong>
              </div>
              {clock ? (
                <div {...control} className="md-clock">
                  <svg viewBox="0 0 120 108" aria-hidden="true">
                    <circle cx="60" cy="54" r="51" fill="#efbc62" />
                    <circle cx="60" cy="54" r="47" fill="#fff6d9" />
                    {Array.from({ length: max + 1 }, (_, n) => (
                      <path
                        key={n}
                        transform={
                          "rotate(" + (-145 + (n / max) * 290) + " 60 54)"
                        }
                        d={n % 5 === 0 ? "M60 10v10" : "M60 10v6"}
                        stroke={n <= value ? "#08776f" : "#8a7e64"}
                        strokeWidth={n % 5 === 0 ? 3 : 2}
                      />
                    ))}
                    <path
                      d="M55 56 L60 16 L65 56Z"
                      fill="#d34921"
                      transform={"rotate(" + (-145 + ratio * 290) + " 60 54)"}
                    />
                    <circle r="7" cx="60" cy="54" fill="#153e49" />
                    <text x="49" y="83" textAnchor="end">
                      0
                    </text>
                    <text x="71" y="83">
                      {max}
                    </text>
                  </svg>
                </div>
              ) : binary ? (
                <div {...control} className="md-cells md-switches">
                  {weights.map((w) => (
                    <span key={w} data-lit={!!(value & w)}>
                      {w}
                      <i />
                    </span>
                  ))}
                </div>
              ) : max <= 12 || bulbs ? (
                <div
                  {...control}
                  className={
                    "md-cells" +
                    (bulbs ? " md-lights" : "") +
                    (socketsCount ? " md-sockets" : "")
                  }
                  style={{
                    gridTemplateColumns:
                      "repeat(" + Math.min(max, bulbs ? 8 : 12) + ", 1fr)",
                  }}
                >
                  {Array.from({ length: max }, (_, n) => (
                    <span
                      key={n}
                      data-value={n + 1}
                      data-full={dispatch && n >= capacity}
                      data-lit={socketsCount ? n + 1 === value : n < value}
                    >
                      {socketsCount ? (
                        id === "u15-08" ? (
                          ["1 허용", "2 허용", "3 거절"][n]
                        ) : (
                          n + 1
                        )
                      ) : id === "u04-02" ? (
                        n.toString(2).padStart(index + 2, "0")
                      ) : id === "u03-18" && !index ? (
                        "FF"
                      ) : bulbs && index === 1 ? (
                        "8"
                      ) : icon ? (
                        <svg
                          className="md-item"
                          viewBox="0 0 20 20"
                          aria-hidden="true"
                        >
                          <path
                            d={icon}
                            fill={dispatch ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth="1.65"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : (
                        ""
                      )}
                    </span>
                  ))}
                  {id === "u03-13" && value > 0 && (
                    <i
                      className="md-wire"
                      style={{ width: ((value - 0.5) / max) * 100 + "%" }}
                    />
                  )}
                </div>
              ) : (
                <div className="md-track">
                  <button
                    type="button"
                    aria-label={name + " 하나 빼기"}
                    onClick={() => move(value - 1)}
                  >
                    −
                  </button>
                  <div {...control} className="md-rail">
                    <i style={{ width: ratio * 100 + "%" }} />
                    <b style={{ left: ratio * 100 + "%" }} />
                  </div>
                  <button
                    type="button"
                    aria-label={name + " 하나 더하기"}
                    onClick={() => move(value + 1)}
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
