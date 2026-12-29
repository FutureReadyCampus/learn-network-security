// The browser and the grader replay the same button presses. No state is trusted.
type Panel = {
  labels: string[];
  values: number[];
  task: string;
  readout: string;
  detail: string;
  hint: string;
  done: boolean;
  error?: boolean;
  grouped?: boolean;
  buffer?: {
    capacity: number;
    fill: number;
    threshold: number;
    trace: string[];
    arrivals: number[];
  };
};

const binary = (n: number) => n.toString(2).padStart(4, "0");
const toggle = (a: number[], n: number) =>
  a.reduce((v, i) => v ^ (1 << (n - i - 1)), 0);
const bits = (n: number, count: number) =>
  n.toString(2).padStart(count, "0").split("").map(Number);

function panel(zone: number, hard: boolean, a: number[]): Panel {
  const last = a.at(-1);
  if (zone === 0) {
    const grouped = a.filter((i) => i === 8).length % 2 === 1;
    const n = toggle(
        a.filter((i) => i < 8),
        8,
      ),
      goal = hard ? 165 : 13;
    const byte = binary(n >> 4) + (grouped ? " " : "") + binary(n & 15);
    return {
      labels: ["128", "64", "32", "16", "8", "4", "2", "1"],
      values: bits(n, 8),
      task: hard
        ? "165를 만든 뒤 네 칸씩 묶으세요. 16진수 A5가 되나요?"
        : "스위치를 켜서 13을 만들고 네 칸씩 묶으세요. 8부터 켜 보세요.",
      readout:
        byte +
        "  =  " +
        n +
        (grouped
          ? "  ·  0x" + n.toString(16).toUpperCase().padStart(2, "0")
          : ""),
      detail:
        "켠 자리의 수만 더해요. 8개의 비트가 1바이트예요. 화면에는 같은 값을 2진수, 10진수, 16진수(0x)로 보여 줘요. 비트 네 칸이 16진수 한 자리예요.",
      hint: hard
        ? "A는 10이에요. 왼쪽 네 칸으로 1010을, 오른쪽은 5를 표현해 보세요."
        : "13에서 8을 빼면 5가 남아요. 5를 더 작은 두 수로 나눠 보세요.",
      grouped,
      done: n === goal && grouped,
    };
  }
  if (zone === 1) {
    const input = hard ? 13 : 11;
    const mask = toggle(
      a.filter((i) => i < 4),
      4,
    );
    const stage = toggle(
      a.filter((i) => i >= 4).map((i) => i - 4),
      2,
    );
    const selected = input & mask,
      inverted = stage & 2 ? selected ^ 15 : selected;
    const out = stage & 1 ? inverted ^ 3 : inverted;
    return {
      labels: hard ? ["8", "4", "2", "1", "NOT", "XOR"] : ["8", "4", "2", "1"],
      values: [...bits(mask, 4), ...(hard ? bits(stage, 2) : [])],
      task: hard
        ? "1101에서 맨 왼쪽 비트만 남기고 NOT과 XOR을 켜서 0100을 만드세요."
        : "1011에서 오른쪽 두 번째 자리만 남기세요. 목표 출력은 0010이에요.",
      readout:
        binary(input) + " AND " + binary(mask) + " → " + binary(selected),
      detail:
        selected === (hard ? 8 : 2) && mask !== selected
          ? "출력은 맞지만 입력이 0인 자리도 통과시켜요. 필요한 자리만 켜세요."
          : hard
            ? "NOT " +
              (stage & 2 ? "켜짐" : "꺼짐") +
              " → " +
              binary(inverted) +
              " · XOR 0011 " +
              (stage & 1 ? "켜짐" : "꺼짐") +
              " → " +
              binary(out) +
              ". NOT은 모두 뒤집고, XOR은 0011의 1인 자리만 뒤집어요."
            : "각 스위치가 마스크의 한 자리예요. AND는 입력과 마스크가 모두 1일 때만 1을 남겨요.",
      hint: "남길 자리의 스위치만 켜세요. 입력이 0인 자리도 마스크가 1이면 다른 입력에서 그 자리가 통과해요.",
      error: selected === (hard ? 8 : 2) && mask !== selected,
      done: hard ? mask === 8 && stage === 3 && out === 4 : mask === 2,
    };
  }
  if (zone === 2) {
    let running = 0,
      paired = false;
    for (const i of a) {
      if (i === 0) running |= running & 2 ? 1 : 2;
      else running &= ~(i === 1 ? 2 : 1);
      if (running === 3) paired = true;
    }
    return {
      labels: ["실행", "41 종료", "42 종료"],
      values: [0, ...bits(running, 2)],
      task: hard
        ? "같은 앱을 두 번 실행한 뒤 PID 41만 종료하세요. 다른 작업은 계속 실행돼야 해요."
        : "저장된 플레이어를 한 번 실행해 보세요. 어떤 번호가 생기나요?",
      readout:
        "PID 41 " +
        (running & 2 ? "실행 중" : "없음") +
        " · 42 " +
        (running & 1 ? "실행 중" : "없음"),
      detail:
        "프로그램 파일은 하나예요. 실행할 때마다 여기서는 별도 프로세스가 생겨요. PID는 실행 중인 각 프로세스를 구분하는 번호예요.",
      hint: "실습용 실행 자리는 두 개예요. 둘 다 실행한 상태에서 하나만 종료해 보세요.",
      done: hard ? paired && running === 1 : running === 2,
    };
  }
  if (zone === 3 || zone === 4) {
    const kernel = zone === 3;
    const labels = kernel
      ? ["직접 접근", "시스템 호출", "드라이버"]
      : ["전송", "네트워크", "데이터 링크", "물리"];
    const order = kernel
      ? hard
        ? [1, 2]
        : [0, 1, 2]
      : hard
        ? [3, 2, 1, 0]
        : [0, 1, 2, 3];
    const steps = kernel
      ? hard
        ? ["앱의 수신 요청", "커널의 수신 처리", "장치 데이터 전달"]
        : ["앱에서 장치로", "직접 접근 거부", "커널에 요청 접수", "장치로 전달"]
      : hard
        ? ["신호", "프레임", "IP 패킷", "TCP 세그먼트", "앱 데이터"]
        : ["앱 데이터", "TCP 세그먼트", "IP 패킷", "프레임", "신호"];
    let pos = hard && !kernel ? 2 : 0,
      wrong = false;
    for (const i of a) {
      wrong = order[pos] !== i;
      if (!wrong) pos++;
    }
    return {
      labels,
      values: labels.map((_, i) => Number(order.slice(0, pos).includes(i))),
      task: kernel
        ? hard
          ? "이번에는 수신 요청이에요. 앱이 장치에 직접 접근하지 않고 커널에 일을 맡기게 하세요."
          : "앱에서 장치에 직접 접근해 본 뒤, 운영체제를 거쳐 다시 보내세요."
        : hard
          ? "물리 → 데이터 링크 → ? → 전송. 수신 도중 빠진 계층을 연결하고 앱 데이터까지 풀어 보세요."
          : "앱 데이터를 전송할 수 있게 OSI 4층부터 1층까지 차례로 처리하세요.",
      readout: steps[pos] + "  ·  " + pos + " / " + order.length,
      detail: kernel
        ? wrong
          ? "이 경로로는 진행할 수 없어요. " +
            (hard
              ? "사용자 모드 앱은 시스템 호출로 요청해요."
              : "직접 접근 거부를 먼저 관찰하고, 시스템 호출 뒤 드라이버로 이어 보세요.")
          : "사용자 모드 앱은 시스템 호출로 커널에 일을 요청해요. 여기서는 커널이 드라이버를 통해 장치를 다뤄요."
        : (wrong ? "이 계층은 현재 단위를 처리할 차례가 아니에요. " : "") +
          "OSI는 통신 역할을 일곱 층으로 나눠요. 여기선 7 응용·6 표현·5 세션을 앱으로 묶어요. 4 전송(TCP), 3 네트워크(IP), 2 데이터 링크(이더넷)가 정보를 붙이고 1 물리에서 신호를 보내요.",
      hint: kernel
        ? "직접 접근은 거부돼요. 시스템 호출로 권한이 있는 커널에 요청한 뒤 드라이버를 사용하세요."
        : "4 전송 · 3 네트워크 · 2 데이터 링크 · 1 물리. 물리 계층은 비트와 신호를 다뤄요.",
      error: wrong || (kernel && last === 0),
      done: pos === order.length,
    };
  }
  if (zone === 5) {
    let fill = 0,
      capacity = 3,
      threshold = 1,
      slow = false;
    const play = hard ? 2 : 1;
    const played = last === play;
    for (const i of a) {
      if (i === 0) fill = (fill + 1) % (capacity + 1);
      if (hard && i === 1) slow = !slow;
      if (i === play + 1) {
        capacity = (capacity % 3) + 1;
        fill = Math.min(fill, capacity);
        threshold = Math.min(threshold, capacity);
      }
      if (i === play + 2) threshold = (threshold % capacity) + 1;
    }
    const arrivals = hard ? [1, 0, 1, 0, 1, 0, 1, 0] : [1, 0, 0, 1];
    const waiting = fill + arrivals[0] < threshold;
    let balance = fill,
      missed = 0;
    const trace = arrivals.map((v, i) => {
      balance = Math.min(capacity, balance + v);
      if (!slow || i % 2 === 0) {
        if (!balance) {
          missed++;
          return "끊김";
        }
        balance--;
      }
      return String(balance);
    });
    return {
      labels: [
        "미리 채우기",
        ...(hard ? ["속도 전환"] : []),
        "재생",
        "용량 변경",
        "시작 기준",
      ],
      values: [
        Number(fill > 0),
        ...(hard ? [Number(slow)] : []),
        Number(played),
        Number(capacity !== 3),
        Number(threshold !== 1),
      ],
      buffer: {
        arrivals,
        capacity,
        fill,
        threshold,
        trace: played && !waiting ? trace : [],
      },
      task: hard
        ? "계속 느리게 들어오는 영상이에요. 8초 동안 한 번도 끊기지 않게 재생하세요."
        : "영상이 2초 동안 도착하지 않아요. 먼저 재생해 보고, 버퍼를 채워 끊김을 없애세요.",
      readout:
        "버퍼 " +
        fill +
        "/" +
        capacity +
        " · " +
        (slow ? "2초" : "1초") +
        "에 1개 · " +
        (played ? (waiting ? "시작 대기" : "끊김 " + missed + "회") : "대기"),
      detail:
        "초마다 도착하는 조각 수  " +
        arrivals.join(" · ") +
        ". " +
        (played && waiting
          ? "첫 도착 후에도 시작 기준에 못 미쳐요. 더 모아 두거나 기준을 낮추세요."
          : played
            ? "재생 후 남은 양  " + trace.join(" → ")
            : "첫 도착 후 시작 기준을 채워야 바로 재생돼요. 버퍼가 꽉 찬 뒤 한 번 더 채우면 비워요."),
      hint: hard
        ? "2초에 하나씩 오는데 1초마다 하나를 쓰면 버퍼도 언젠가 비어요. 소비 속도를 바꿔 보세요."
        : "도착하지 않는 두 번을 버티려면 재생 전에 영상 조각 두 개를 모아 두세요.",
      error: played && (waiting || missed > 0),
      done: played && !waiting && missed === 0,
    };
  }
  if (zone === 6) {
    let selected = -1;
    for (const i of a) if (i !== 2) selected = i;
    const connected = selected === Number(hard);
    return {
      labels: ["랜선", "무선 연결", "전송"],
      values: [
        Number(selected === 0),
        Number(selected === 1),
        Number(last === 2 && connected),
      ],
      task: hard
        ? "랜선을 뽑고 Wi-Fi를 켰어요. 이용 가능한 다른 방식으로 같은 사진을 보내세요."
        : "공유기의 Wi-Fi를 껐어요. 책상에 있는 랜선으로 사진을 보내세요.",
      readout:
        (selected < 0 ? "연결 미선택" : selected === 0 ? "이더넷" : "Wi-Fi") +
        " · " +
        (last === 2 ? (connected ? "사진 도착" : "전송 실패") : "대기"),
      detail:
        "사진을 전송한다는 목적은 같아요. 신호를 케이블로 보내는 이더넷과 전파로 보내는 Wi-Fi는 서로 다른 구현이에요.",
      hint: "사용할 수 있는 연결 방식을 먼저 선택하고 전송을 누르세요.",
      error: last === 2 && !connected,
      done: last === 2 && connected,
    };
  }
  let running = false,
    access = false,
    mask = 0,
    fill = 0;
  for (const i of a) {
    if (i === 0) running = true;
    if (i === 1 && running) access = true;
    if (i === 2) mask ^= 2;
    if (i === 3) mask ^= 1;
    if (i === 4 && access) fill = Math.min(2, fill + 1);
  }
  const goal = hard ? 1 : 3;
  const problem = !running
    ? "플레이어를 실행하세요."
    : !access
      ? "시스템 호출로 영상 입력을 요청하세요."
      : mask !== goal
        ? "채널 선택을 확인하세요."
        : fill < (hard ? 2 : 1)
          ? "도착이 멈추는 시간만큼 버퍼를 채우세요."
          : "생중계를 시작하세요.";
  const ready = access && mask === goal && fill >= (hard ? 2 : 1);
  return {
    labels: ["실행", "시스템 호출", "소리", "영상", "버퍼 채우기", "생중계"],
    values: [
      Number(running),
      Number(access),
      ...bits(mask, 2),
      Number(fill > 0),
      Number(last === 5 && ready),
    ],
    task: hard
      ? "무음 중계로 바뀌었어요. 영상만 보내고 2초의 입력 중단을 버티세요."
      : "플레이어에서 소리와 영상을 함께 보내세요. 1초 동안 입력이 끊겨도 중계가 계속돼야 해요.",
    readout:
      (access ? "입력 연결" : running ? "앱 실행 중" : "앱 정지") +
      " · " +
      bits(mask, 2).join("") +
      " · 버퍼 " +
      fill +
      "초",
    detail:
      last === 5 && ready
        ? "입력 중단을 버텼어요. 채널 마스크와 버퍼가 함께 작동했어요."
        : (last === 5 ? "중계 실패. " : "") +
          problem +
          " 왼쪽 비트는 소리, 오른쪽은 영상이에요.",
    hint: "실행한 프로세스가 커널에 요청하면 입력을 받을 수 있어요. 필요한 채널을 켜고 버퍼에 1초씩 모으세요.",
    error: last === 5 && !ready,
    done: last === 5 && ready,
  };
}

export function puzzleState(zone: number, actions: string[]) {
  if (
    !Number.isInteger(zone) ||
    zone < 0 ||
    zone > 7 ||
    !Array.isArray(actions) ||
    actions.length > 128
  )
    return null;
  let hard = false,
    a: number[] = [];
  let state = panel(zone, hard, a);
  for (const action of actions) {
    if (action === "next" && state.done && !hard) {
      hard = true;
      a = [];
    } else if (
      !state.done &&
      typeof action === "string" &&
      /^[0-8]$/.test(action) &&
      (Number(action) < state.labels.length || (zone === 0 && action === "8"))
    ) {
      a.push(Number(action));
    } else return null;
    state = panel(zone, hard, a);
  }
  return { ...state, hard };
}

export function gradePuzzle(index: number, actions: string[]): boolean {
  const state = puzzleState(index, actions);
  return !!state?.hard && state.done;
}
