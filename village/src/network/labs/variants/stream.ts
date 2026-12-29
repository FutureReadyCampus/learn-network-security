import type { Board } from "./board";

export function bandwidth(hard: boolean, actions: number[]): Board {
  const channels = ["정면", "측면", "관중", "현장음", "해설"];
  const levels = hard ? [2, 1, 3, 3, 1] : [1, 1, 3, 1, 1];
  const minimum = hard ? [3, 2, 1, 1, 2] : [2, 1, 1, 1, 2];
  for (const i of actions) {
    if (Number.isInteger(i) && i >= 0 && i < levels.length)
      levels[i] = (levels[i] % 3) + 1;
  }
  const limit = hard ? 9 : 8;
  const used = levels.reduce((sum, n) => sum + n, 0);
  const low = levels.findIndex((n, i) => n < minimum[i]);
  const solved = used <= limit && low === -1;
  const result =
    used > limit
      ? `${used - limit}만큼 줄여요`
      : low !== -1
        ? `${channels[low]}에 ${minimum[low] - levels[low]} 더 필요해요`
        : "다 보낼 수 있어요!";
  return {
    goal: `각자 필요한 만큼은 주고, 합계는 ${limit} Mbps 안에 맞춰요.`,
    rows: [
      ["방송", ...channels],
      ["최소", ...minimum.map(String)],
      ["지금", ...levels.map(String)],
    ],
    error: used > limit,
    readout: `합계 ${used} / ${limit} Mbps · ${result}`,
    hint: "최소보다 많이 쓰는 곳부터 줄여요. 남는 만큼 부족한 곳을 올릴 수 있어요.",
    concept:
      "영상과 소리가 통신선 하나를 같이 써요. 1초에 보낼 수 있는 양을 넘지 않게 나누면 장면도 해설도 밀리지 않아요.",
    solved,
    tiles: channels.map((name, i) => ({
      label: name + " " + levels[i],
      fill: levels[i],
      lit: levels[i] >= minimum[i],
    })),
  };
}

export function parity(hard: boolean, actions: number[]): Board {
  const blocks = hard ? ["?00", "1?1", "01?"] : ["1?1", "?01"];
  const checks = hard ? [1, 1, 1] : [0, 0];
  const counts = blocks.map(
    (block, i) => block.split("1").length - 1 + checks[i],
  );
  let index = 0;
  let choice: number | undefined;
  for (const i of actions) {
    if (index === blocks.length) break;
    if (i !== 3 && i !== 4) continue;
    choice = i - 3;
    if ((counts[index] + choice) % 2 === 0) {
      index++;
      choice = undefined;
    }
  }
  const solved = index === blocks.length;
  const row = Math.min(index, blocks.length - 1);
  if (solved) choice = counts[row] % 2;
  const data = blocks[row].replace(
    "?",
    choice === undefined ? "?" : String(choice),
  );
  const total = counts[row] + (choice ?? 0);
  const wrong = !solved && choice !== undefined;
  return {
    goal: "검사 칸까지 세어 1이 짝수 개가 되도록 ?를 채워요.",
    rows: [
      ["칸", "①", "②", "③", "검사"],
      ["값", ...data, String(checks[row])],
    ],
    error: wrong,
    readout: solved
      ? `${index}줄 복구 · 마지막 줄에 1이 ${total}개!`
      : `${row + 1}/${blocks.length}줄 · ${wrong ? choice + "을 넣으니 " : "현재 "}1이 ${total}개 · ${total % 2 ? "홀수" : "짝수"}`,
    hint: "1을 두 개씩 짝지어요. 혼자 남은 1이 있으면 1을 더 넣고, 모두 짝이 있으면 0을 넣어요.",
    concept:
      "보낸 사람이 1의 개수를 짝수로 맞춰 검사 칸을 붙였어요. 딱 한 칸의 값만 지워지고 나머지가 맞으면 다시 보내 달라고 하지 않아도 돼요.",
    solved,
    tiles: [
      ...data.split("").map((label) => ({
        label,
        lit: label === "1",
        disabled: true,
      })),
      ...[0, 1].map((bit) => ({
        label: bit + " 넣기",
        selected: wrong && choice === bit,
        lit: false,
      })),
    ],
  };
}
