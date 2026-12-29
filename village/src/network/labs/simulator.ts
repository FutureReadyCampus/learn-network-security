import catalog from "./catalog.json" with { type: "json" };
import {
  controlOptions,
  defaults,
  simulate,
  type Controls,
  type Packet,
} from "../simulation";

export const sims = catalog.slice(8) as Required<(typeof catalog)[number]>[];
export const knobs: typeof controlOptions = {
  ...controlOptions,
  peer: {
    label: "PC B 주소",
    options: [
      ["10.0.1.20", "10.0.1.20"],
      ["10.0.1.30", "10.0.1.30"],
    ],
  },
  subnetPeer: {
    label: "PC B 주소",
    options: [
      ["10.0.1.20", "10.0.1.20"],
      ["10.0.2.20", "10.0.2.20"],
    ],
  },
  count: {
    label: "확인 요청",
    options: [
      ["1", "한 번"],
      ["2", "두 번"],
    ],
  },
  card: {
    label: "PC B 네트워크 카드",
    options: [
      ["old", "기존 카드"],
      ["new", "새 카드"],
    ],
  },
  portB: {
    label: "PC B 연결 포트",
    options: [
      ["eth1", "eth1"],
      ["eth2", "eth2"],
    ],
  },
  server: {
    label: "서버 A 주소",
    options: [
      ["10.0.2.10", "10.0.2.10"],
      ["10.0.2.40", "10.0.2.40"],
    ],
  },
  prefix: {
    label: "두 PC의 네트워크 범위",
    options: [
      ["24", "/24"],
      ["16", "/16"],
    ],
  },
  lease: {
    label: "할당 시작 주소",
    options: [
      ["10.0.1.100", "10.0.1.100"],
      ["10.0.1.120", "10.0.1.120"],
    ],
  },
};

export function initial(index: number) {
  const faults: Controls = {
    link: "off",
    gateway: "none",
    dns_address: "10.0.2.99",
    http_service: "off",
  };
  return sims[index].controls.map(
    (k) =>
      (index !== 11 && index !== 20 && faults[k]) ||
      defaults[k] ||
      knobs[k].options[0][0],
  );
}

// Only the preset knows the commands. The client can choose finite values in
// a fixed order, never supply keys, addresses outside the list, or shell text.
export function experiment(index: number, values?: string[]) {
  const spec = sims[index];
  const c: Controls = {};
  if (values) {
    if (values.length !== spec.controls.length)
      throw Error("설정 수가 맞지 않아요");
    spec.controls.forEach((k, i) => {
      if (!knobs[k].options.some(([v]) => v === values[i]))
        throw Error("잘못된 실습 설정");
      c[k] = values[i];
    });
    if (index === 1) c.peer = "10.0.1.30";
    if (index === 6) c.peer = c.subnetPeer;
    if (index === 7 || index === 18) c.server = "10.0.2.40";
    if (index === 17) c.record = "10.0.2.20";
  }
  if (c.server) c.record = c.server;
  if (c.peer) c.peer_address = c.peer + "/" + (c.prefix || "24");
  const commands = spec.commands.map((cmd) =>
    cmd
      .replace("10.0.1.20", c.peer || "10.0.1.20")
      .replace(
        "10.0.2.10",
        index === 17 && values ? "10.0.2.20" : c.server || "10.0.2.10",
      )
      .replace("ping -c 1", "ping -c " + (c.count || "1")),
  );
  return simulate(
    { id: spec.preset, scenario: spec.scenario, commands },
    c,
    true,
  );
}

export function gradeSim(index: number, actions: string[]): boolean {
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= sims.length ||
    !Array.isArray(actions)
  )
    return false;
  const { controls } = sims[index];
  if (
    actions.length !== controls.length + 2 ||
    actions[controls.length] !== "run"
  )
    return false;
  const values = actions.slice(0, controls.length);
  if (controls.some((k, i) => !knobs[k].options.some(([v]) => v === values[i])))
    return false;
  const result = experiment(index, values);
  const { packets } = result;
  const p = packets.find((x) => "frame:" + x.id === actions.at(-1));
  if (!p?.snapshot) return false;
  const from = p.fromDeviceId,
    to = p.toDeviceId;
  const reply = p.layer === "ICMP 응답",
    request = p.layer === "ICMP 요청";
  const arrival = (q: Packet) =>
    q.layer === "http-response" && q.toDeviceId === "pc";
  const table = p.snapshot.find((d) => d.id === to)!.table;
  switch (index) {
    case 0:
      return from === "peer" && reply && p.srcIp === "10.0.1.30";
    case 1:
      return to === "pc" && reply && p.srcIp === "10.0.1.30";
    case 2:
      return (
        reply &&
        to === "pc" &&
        p ===
          packets.filter(
            (x) => x.toDeviceId === "pc" && x.layer === "ICMP 응답",
          )[1]
      );
    case 3:
      return (
        values[0] === "new" &&
        request &&
        to === "peer" &&
        p.dstMac === p.snapshot.find((d) => d.id === "peer")!.interfaces[0].mac
      );
    case 4:
      return (
        from === "peer" &&
        to === "sw1" &&
        table.some((t) => t.endsWith(p.srcMac + " → eth2"))
      );
    case 5:
      return (
        request && from === "router" && to === "sw2" && p.dstIp === "10.0.2.40"
      );
    case 6:
      return (
        reply && to === "pc" && p.srcIp === "10.0.2.20" && values[1] === "16"
      );
    case 7:
      return (
        reply &&
        to === "pc" &&
        p.srcIp === "10.0.2.40" &&
        table.some((t) => t.includes("기본 게이트웨이"))
      );
    case 8:
      return (
        request &&
        to === "router" &&
        p.dstIp === "10.0.2.40" &&
        p.dstMac ===
          p.snapshot.find((d) => d.id === "router")!.interfaces[0].mac
      );
    case 9:
      return (
        p.arpOperation === "reply" &&
        p.srcIp === "10.0.1.1" &&
        to === "pc" &&
        table.some((t) => t.includes(p.srcMac)) &&
        packets.some((x) => x.dstIp === "10.0.2.40" && x.toDeviceId === "a")
      );
    case 10:
      return (
        to === "pc" &&
        p.layer === "dhcp" &&
        p.detail.includes("ACK") &&
        p.snapshot.find((d) => d.id === "pc")!.interfaces[0].ip ===
          "10.0.1.120/24"
      );
    case 11:
      return (
        to === "pc" &&
        p.detail.startsWith("TCP 80 ") &&
        p.detail.includes("RST")
      );
    case 12:
      return (
        to === "pc" && p.detail.includes("SYN ACK") && p.srcIp === "10.0.2.40"
      );
    case 13:
      return (
        to === "a" &&
        p.detail.includes("→ 7000") &&
        p.kind === "udp" &&
        p.dstIp === "10.0.2.40"
      );
    case 14:
      return (
        to === "sw1" &&
        request &&
        values[0] === "separate" &&
        !packets.some((x) => x.toDeviceId === "peer")
      );
    case 15:
      return (
        request &&
        from === "router" &&
        to === "sw2" &&
        p.srcIp === "198.51.100.1"
      );
    case 16:
      return to === "b" && p.layer === "http-request";
    case 17:
      return (
        to === "pc" &&
        p.layer === "dns-answer" &&
        packets.some((x) => x.toDeviceId === "b" && x.layer === "http-request")
      );
    case 18:
      return p === packets.find(arrival) && p.srcIp === "10.0.2.40";
    case 19:
      return from === "b" && to === "sw2" && p.layer === "http-response";
    case 20:
      return (
        !!p.blocked &&
        to === "router" &&
        p.detail.includes("→ 9000") &&
        packets.some(arrival)
      );
    default:
      return false;
  }
}
