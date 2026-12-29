import { route, subnet } from "./routes";
import { bandwidth, parity } from "./stream";
import { pixels, orGate, andGate, notGate, xor } from "./circuits";
import { tcp, buffer } from "./flow";
export type Board = {
  goal: string;
  rows?: string[][];
  error?: boolean;
  readout: string;
  hint: string;
  concept: string;
  solved: boolean;
  tiles: {
    label: string;
    lit: boolean;
    selected?: boolean;
    disabled?: boolean;
    fill?: number;
  }[];
};
function fault(hard: boolean, actions: number[]): Board {
  const end = hard ? 5 : 4;
  const broken = hard ? 4 : 2;
  const seen = new Set([0, end]);
  let left = 0,
    right = end;
  let answer: number | undefined;
  for (const i of actions) {
    if (!Number.isInteger(i) || i < 0 || i > end) continue;
    if (right === left + 1) {
      answer = i;
      if (answer === left) break;
    } else {
      seen.add(i);
      if (i < broken) left = Math.max(left, i);
      else right = Math.min(right, i);
    }
  }
  const ready = right === left + 1;
  const solved = answer === left;
  const numbers = Array.from({ length: end + 1 }, (_, i) => i);
  const status = numbers.map((i) =>
    !seen.has(i) ? "?" : i < broken ? "○" : "×",
  );
  return {
    goal: ready
      ? "신호가 닿은 마지막 장치를 누르세요."
      : "0번에서 보낸 신호예요. ?를 눌러 어디까지 닿았는지 알아봐요.",
    rows: [
      ["장치", ...numbers.map(String)],
      ["신호", ...status],
    ],
    error: answer !== undefined && !solved,
    readout: solved
      ? `${left}번과 ${right}번 사이를 고쳐요!`
      : answer !== undefined
        ? answer < left
          ? `${answer}번 뒤에도 ○가 있어요.`
          : `${answer}번까지는 신호가 안 와요. × 바로 앞을 봐요.`
        : ready
          ? "○ 바로 옆에 ×가 있는 곳을 찾았어요!"
          : `${left}번까지 도착 ○ · ${right}번은 안 옴 ×`,
    hint: ready
      ? "○와 ×가 붙어 있는 두 장치 중에서 ○를 눌러요."
      : `${left}번과 ${right}번 사이의 ?를 눌러요. 가운데를 먼저 보면 범위를 빨리 좁힐 수 있어요.`,
    concept: `여기서는 선 하나만 끊어졌어요. ${left}번까지 신호가 오고 바로 다음 ${right}번에 안 왔으니 두 장치를 잇는 선을 확인해요.`,
    solved,
    tiles: numbers.map((i) => ({
      label: i + " " + status[i],
      lit: status[i] === "○",
      selected: status[i] === "×",
      disabled: !ready && seen.has(i),
    })),
  };
}

function wifi(hard: boolean, actions: number[]): Board {
  const channels = [0, 0, hard ? 1 : 0, 0, 0];
  const locked = 2;
  for (const i of actions) {
    if (i !== locked && Number.isInteger(i) && i >= 0 && i < channels.length)
      channels[i] = (channels[i] + 1) % 3;
  }
  const names = "ABCDE";
  const pairs = hard
    ? ["AB", "BC", "CD", "DE", "EA"]
    : ["AB", "BC", "CD", "DE"];
  const clashes = pairs.filter(
    ([a, b]) => channels[names.indexOf(a)] === channels[names.indexOf(b)],
  );
  const values = [1, 6, 11];
  return {
    goal: hard
      ? "A와 E도 이웃이에요. 이웃의 채널을 다르게 맞춰요."
      : "한 줄로 선 공유기예요. 옆끼리 다른 채널을 써요.",
    rows: [
      ["이웃", ...pairs.map(([a, b]) => a + "·" + b)],
      [
        "채널",
        ...pairs.map((pair) => (clashes.includes(pair) ? "같음" : "다름")),
      ],
    ],
    readout: clashes.length
      ? `C는 ${values[channels[locked]]}번 고정 · ${clashes.length}쌍이 같은 채널이에요`
      : "이웃끼리 채널이 겹치지 않아요!",
    hint: hard
      ? "A와 E가 같다면 양쪽 이웃이 모두 쓰지 않는 세 번째 채널을 골라요."
      : "C는 바꿀 수 없어요. 왼쪽 B와 오른쪽 D부터 바꿔 봐요.",
    concept:
      "같은 채널로 가까이에서 보내면 서로 기다릴 수 있어요. 이 마을에서는 바로 옆에만 신호가 닿아서 멀리 떨어진 곳에서 같은 채널을 다시 써도 돼요.",
    solved: !clashes.length,
    tiles: channels.map((v, i) => ({
      label: (i === locked ? "🔒" : "") + names[i] + "·" + values[v],
      lit: !clashes.some((pair) => pair.includes(names[i])),
      fill: v + 1,
      disabled: i === locked,
    })),
  };
}
export const games = [
  pixels,
  orGate,
  andGate,
  notGate,
  xor,
  tcp,
  buffer,
  fault,
  route,
  subnet,
  bandwidth,
  parity,
  wifi,
];
