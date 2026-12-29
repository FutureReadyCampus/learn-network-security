import type { Board } from "./board";

export function route(hard: boolean, actions: number[]): Board {
  const links = hard
    ? ["AB", "CB", "BD", "CD", "AC"]
    : ["AB", "CD", "AC", "BC", "BD"];
  const delays = hard ? [7, 2, 2, 6, 3] : [1, 2, 4, 1, 5];
  const limit = hard ? 7 : 4;
  const path = ["A"];
  const costs: number[] = [];
  let elapsed = 0;
  let error = "";
  const tiles = links.map(([a, b], i) => ({
    label: `${a}→${b}·${delays[i]}`,
    lit: false,
  }));
  for (const i of actions) {
    if (!links[i]) continue;
    const [start, end] = links[i];
    if (start !== path.at(-1)) {
      error = `${path.at(-1)}에서 시작해야 해요`;
      break;
    }
    tiles[i].lit = true;
    path.push(end);
    elapsed += delays[i];
    costs.push(delays[i]);
    if (elapsed > limit) {
      error = `${elapsed - limit}ms 늦어요`;
      break;
    }
  }
  const solved = !error && path.at(-1) === "D";
  return {
    goal: `화살표의 숫자를 더해요. A에서 D까지 ${limit}ms 안에 가요.`,
    rows: [
      ["지난 길", path.join(" → ")],
      [
        "걸린 시간",
        `${costs.length > 1 ? costs.join(" + ") + " = " : ""}${elapsed} ms`,
      ],
    ],
    error: !!error,
    readout: error
      ? error + " · 한 수 취소로 돌아가요"
      : solved
        ? "제때 도착했어요!"
        : `지금 ${path.at(-1)} · 남은 시간 ${limit - elapsed}ms`,
    hint: "1ms는 1초를 1,000개로 나눈 한 조각이에요. 화살표가 하나 더 있어도 합이 작으면 빨리 가요.",
    concept: `세 구간을 지나도 ${elapsed}ms밖에 안 걸렸어요. 두 구간인 A → B → D는 ${delays[0] + delays[links.indexOf("BD")]}ms예요. 빨리 가려면 시간의 합을 비교해요.`,
    solved,
    tiles: tiles.map((tile) => ({ ...tile, disabled: !!error || tile.lit })),
  };
}

export function subnet(hard: boolean, actions: number[]): Board {
  const camera = hard ? 20 : 10;
  const prefix = hard ? 28 : 29;
  const size = 2 ** (32 - prefix);
  const first = Math.floor(camera / size) * size;
  const last = first + size - 1;
  const addresses = hard ? [30, 16, 32, 17, 22] : [8, 9, 14, 15, 16];
  const tiles = addresses.map((ip) => ({ label: "." + ip, lit: false }));
  for (const i of actions) {
    if (tiles[i]) tiles[i].lit = !tiles[i].lit;
  }
  const usable = (ip: number) => ip > first && ip < last;
  const picked = addresses.filter((_, i) => tiles[i].lit);
  const invalid = picked.find((ip) => !usable(ip));
  const target = addresses.filter(usable).length;
  const solved = invalid === undefined && picked.length === target;
  const reason =
    invalid === first
      ? "묶음의 이름"
      : invalid === last
        ? "모두에게 보내는 주소"
        : "다른 망의 주소";
  return {
    goal: `카메라 10.0.0.${camera}/${prefix}와 같은 망의 기기 주소를 모두 골라요.`,
    rows: [
      ["구분", "처음", "기기용", "끝"],
      ["주소", "." + first, `.${first + 1} ~ .${last - 1}`, "." + last],
    ],
    error: invalid !== undefined,
    readout:
      invalid !== undefined
        ? `.${invalid} · ${reason} · 다시 눌러 빼요.`
        : `${picked.length}/${target}개 선택 · ${size}개씩 묶어요`,
    hint: `앞의 10.0.0은 같아요. /${prefix}는 끝 숫자를 0부터 ${size}개씩 묶어요. 양 끝을 뺀 안쪽 숫자만 골라요.`,
    concept: `.${first}부터 .${last}까지가 같은 망이에요. 첫 주소는 망의 이름, 끝 주소는 모두에게 보내는 주소라서 기기는 그 사이만 써요.`,
    solved,
    tiles,
  };
}
