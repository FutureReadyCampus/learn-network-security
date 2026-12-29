import type { Board } from "./board";

export function tcp(hard: boolean, actions: number[]): Board {
  const start = hard ? 11 : 1;
  // Each ASCII character in these captions occupies one byte.
  const parts = hard ? ["VI", "C", "TO", "RY", "!"] : [..."START"];
  const order = hard ? [2, 4, 3, 0, 1] : [1, 0, 4, 3, 2];
  const seq = parts.map((_, i) => start + parts.slice(0, i).join("").length);
  let selected = -1;
  for (const i of actions) {
    if (!Number.isInteger(i) || i < 0 || i >= order.length) continue;
    if (selected < 0) selected = i;
    else {
      [order[selected], order[i]] = [order[i], order[selected]];
      selected = -1;
    }
  }
  let caption = "";
  const tiles = order.map((part, i) => {
    const lit = part === i && seq[part] === start + caption.length;
    if (lit) caption += parts[part];
    return {
      label: `${seq[part]}번 ${parts[part]}`,
      lit,
      selected: selected === i,
    };
  });
  const solved = tiles.every((t) => t.lit);
  const next = start + caption.length;
  return {
    goal: `${start}번부터 글자가 이어지게 자막 조각을 줄 세워요.`,
    rows: [
      ["첫 번호", ...order.map((i) => String(seq[i]))],
      ["글자", ...order.map((i) => parts[i])],
      ["길이", ...order.map((i) => parts[i].length + "칸")],
    ],
    readout: solved
      ? `전광판에 뜬 자막 · ${caption}`
      : `자막 ${caption || "…"} · ${selected < 0 ? next + "번 차례" : "바꿀 짝을 눌러요"}`,
    hint: hard
      ? "VI는 11번과 12번 두 칸을 써요. 바로 뒤에는 13번 조각이 와요."
      : "1번을 맨 왼쪽에 놓아요. 앞에 빈 번호가 있으면 뒤의 글자는 기다려요.",
    concept: `TCP는 데이터 한 칸(바이트)마다 번호를 붙여요. 앞번호가 채워지자 뒤에 기다리던 글자까지 이어져요. 완성된 자막은 ${caption}예요.`,
    solved,
    tiles,
  };
}

export function buffer(hard: boolean, actions: number[]): Board {
  const arrivals = hard ? [1, 0, 0, 2, 0] : [1, 0, 2, 0, 0];
  const start = actions.at(-1);
  let stored = 0,
    played = 0;
  let error = "";
  const playback: string[] = [];
  const tiles = arrivals.map((incoming, i) => {
    let state = "대기";
    if (error) state = "—";
    else {
      stored += incoming;
      if (stored > 2) {
        state = "넘침";
        error = `${i + 1}초에 3개가 돼요. 더 일찍 재생해요.`;
      } else if (start !== undefined && i >= start && played < 3) {
        if (stored === 0) {
          state = "끊김";
          error = `${i + 1}초에 꺼낼 게 없어요. 더 늦게 시작해요.`;
        } else {
          stored--;
          played++;
          state = "▶ " + played;
        }
      } else if (played === 3) state = "끝";
    }
    playback.push(state);
    return {
      label: `${i + 1}초`,
      lit: state.startsWith("▶"),
      selected: start === i,
      fill: Math.min(2, stored),
    };
  });
  const solved = !error && played === 3;
  return {
    goal: "언제 시작해야 세 장면이 1초에 하나씩 쭉 나올까요?",
    rows: [
      ["시간", ...arrivals.map((_, i) => i + 1 + "초")],
      ["도착", ...arrivals.map((n) => "+" + n)],
      ["재생", ...playback],
    ],
    error: start !== undefined && !!error,
    readout:
      start === undefined
        ? "두 칸에 받아요. 시작할 시간을 눌러요."
        : error || `${start + 1}초에 시작 · ${played}/3장면 재생`,
    hint: "먼저 도착한 만큼 넣고, 그다음 한 개를 꺼내요. 첫 장면은 두 번째 장면이 오기 딱 1초 전에 꺼내 봐요.",
    concept:
      "버퍼는 영상이 재생될 때까지 장면을 잠깐 담아 두는 곳이에요. 먼저 온 한 장면을 아껴 두니까 새 장면이 오지 않는 순간에도 재생할 수 있었어요.",
    tiles,
    solved,
  };
}
