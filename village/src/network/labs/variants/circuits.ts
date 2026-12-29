import type { Board } from "./board";

function switches(count: number, actions: number[]) {
  const bits = Array<number>(count).fill(0);
  for (const i of actions) {
    if (Number.isInteger(i) && i >= 0 && i < count) bits[i] ^= 1;
  }
  return bits;
}

export function pixels(hard: boolean, actions: number[]): Board {
  const rows = hard ? ["101", "010", "101"] : ["010", "111", "010"];
  const target = rows.join("");
  const bits = switches(9, actions);
  const last = actions.at(-1);
  const names = ["윗줄", "가운데 줄", "아랫줄"];
  const solved = bits.join("") === target;
  return {
    goal: "받은 숫자를 보고 1인 칸만 켜세요. 어떤 그림이 나올까요?",
    rows: rows.map((row, i) => [names[i], ...row]),
    readout: solved
      ? `숫자 아홉 개가 ${hard ? "×" : "+"} 모양이 됐어요!`
      : last == null
        ? "0은 꺼짐, 1은 켜짐이에요."
        : `${names[Math.floor(last / 3)]} ${(last % 3) + 1}번째 칸을 ${bits[last] ? "켰어요" : "껐어요"}. ${bits[last] === Number(target[last]) ? "받은 값과 같아요." : "받은 값과 달라요."}`,
    hint: "윗줄부터 왼쪽에서 오른쪽으로 읽어요. 1인 칸만 켜세요. 잘못 켠 칸은 다시 누르면 꺼져요.",
    concept:
      "화면을 이루는 작은 점 하나를 픽셀이라고 해요. 이 전광판에서는 픽셀 하나를 0이나 1 한 자리로 나타내요. 이 한 자리가 비트예요.",
    solved,
    tiles: bits.map((bit) => ({ label: String(bit), lit: bit === 1 })),
  };
}

export function xor(hard: boolean, actions: number[]): Board {
  const start = hard ? "01101" : "11000";
  const target = hard ? "11000" : "10010";
  const mask = switches(start.length, actions);
  const result = mask.map((flip, i) => Number(start[i]) ^ flip);
  const last = actions.at(-1);
  const solved = result.join("") === target;
  return {
    goal: "가로등을 눌러 결과를 목표와 같게 만드세요.",
    rows: [
      ["처음", ...start],
      ["뒤집기", ...mask.map(String)],
      ["결과", ...result.map(String)],
      ["목표", ...target],
    ],
    readout: solved
      ? "바꿀 자리만 골라 불빛을 바꿨어요!"
      : last == null
        ? "뒤집기 값이 0이면 그대로, 1이면 반대로 바뀌어요."
        : `${last + 1}번째 · ${start[last]} XOR ${mask[last]} = ${result[last]} · 두 수가 ${result[last] ? "달라서 켜져요." : "같아서 꺼져요."}`,
    hint: "처음과 목표를 한 칸씩 비교해요. 서로 다르면 뒤집기를 1로, 같으면 0으로 맞춰요.",
    concept:
      "두 비트가 같으면 0, 다르면 1이 되는 계산을 XOR이라고 해요. ‘뒤집기’ 줄처럼 어느 자리를 바꿀지 표시한 숫자 묶음을 마스크라고 해요.",
    solved,
    tiles: result.map((bit) => ({ label: String(bit), lit: bit === 1 })),
  };
}

function lamps(
  actions: number[],
  inputs: [string, string][],
  rule: (a: number, b: number) => number,
  goal: string,
  hint: string,
  concept: string,
): Board {
  const bits = switches(5, actions);
  const target = bits.map((_, i) =>
    rule(Number(inputs[0][1][i]), Number(inputs[1]?.[1][i] ?? 0)),
  );
  const solved = bits.every((bit, i) => bit === target[i]);
  const last = actions.at(-1);
  return {
    goal,
    rows: [
      ...inputs.map(([label, row]) => [label, ...row]),
      ["내 불빛", ...bits.map(String)],
    ],
    readout: solved
      ? "다섯 곳 모두 규칙에 맞게 불을 켜고 껐어요!"
      : last == null
        ? "1은 ‘예’, 0은 ‘아니요’예요. 한 칸씩 위에서 아래로 읽어요."
        : `${last + 1}번째 · ${inputs.map(([label, row]) => label + " " + row[last]).join(" · ")} → ${bits[last] === target[last] ? "맞아요!" : target[last] ? "켜야 해요." : "꺼야 해요."}`,
    hint,
    concept,
    solved,
    tiles: bits.map((bit) => ({ label: String(bit), lit: bit === 1 })),
  };
}

export function orGate(hard: boolean, actions: number[]): Board {
  return lamps(
    actions,
    [
      ["사람", hard ? "01011" : "10100"],
      ["버튼", hard ? "11000" : "00110"],
    ],
    (a, b) => a | b,
    "사람이 있거나 버튼을 누른 현관에 불을 켜세요.",
    "두 줄 중 한 곳에라도 1이 있으면 켜요. 둘 다 1이어도 켜요.",
    "사람이 없어도 버튼을 누르면 켜져요. 두 값 중 하나라도 1이면 결과가 1이 되는 계산을 OR이라고 해요.",
  );
}

export function andGate(hard: boolean, actions: number[]): Board {
  return lamps(
    actions,
    [
      ["표 있음", hard ? "01101" : "10110"],
      ["자리 있음", hard ? "11011" : "00111"],
    ],
    (a, b) => a & b,
    "표도 있고 빈자리도 있는 곳만 입장 표시등을 켜세요.",
    "표가 있어도 빈자리가 없으면 못 들어가요. 두 줄 모두 1인 칸을 찾아요.",
    "표와 빈자리가 모두 있어야 들어갈 수 있어요. 두 값이 모두 1일 때만 결과가 1이 되는 계산을 AND라고 해요.",
  );
}

export function notGate(hard: boolean, actions: number[]): Board {
  return lamps(
    actions,
    [["사용 중", hard ? "01100" : "10011"]],
    (a) => 1 - a,
    "아무도 쓰지 않는 자리에만 불을 켜세요.",
    "사용 중이 1이면 누가 앉아 있어요. 0이면 빈자리니까 불을 켜요.",
    "누가 쓰는 자리는 끄고 빈자리는 켰어요. 0을 1로, 1을 0으로 바꾸는 계산을 NOT이라고 해요.",
  );
}
