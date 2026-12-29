import { Network, type WireTransfer } from "./vendor/engine/network";
import { createDevice } from "./vendor/engine/factory";
import { IpDevice } from "./vendor/engine/ipdevice";
import { SwitchDevice } from "./vendor/engine/switch";
import { parseCidr, parseIp, ipToString, sameSubnet } from "./vendor/engine/ip";
import { Shell } from "./vendor/commands/shell";
import type { EthernetFrame } from "./vendor/engine/types";
import type { LessonVideo } from "../types";
import type { Link, Device } from "./vendor/engine/device";
export const preparedAddresses = (id: string) => /^n0[1-9]-/.test(id);
export type Controls = Record<string, string>;
export const defaults: Controls = {
  http_service: "on",
  link: "on",
  peer_address: "10.0.1.20/24",
  gateway: "10.0.1.1",
  dns_address: "10.0.2.53",
  record: "10.0.2.10",
  firewall: "allow",
  nat: "off",
  vlan: "same",
};
export const controlOptions: Record<
  string,
  { label: string; options: [string, string][] }
> = {
  http_service: {
    label: "서버 A의 웹 서비스",
    options: [
      ["on", "켜짐"],
      ["off", "꺼짐"],
    ],
  },
  nat: {
    label: "라우터의 출발지 주소 변환",
    options: [
      ["off", "NAT 끄기"],
      ["on", "NAT 켜기"],
    ],
  },
  vlan: {
    label: "PC B의 스위치 구역",
    options: [
      ["same", "PC A와 같은 VLAN"],
      ["separate", "PC A와 다른 VLAN"],
    ],
  },
  link: {
    label: "PC A의 연결",
    options: [
      ["on", "켜짐"],
      ["off", "꺼짐"],
    ],
  },
  peer_address: {
    label: "PC B의 IP와 마스크",
    options: [
      ["10.0.1.20/24", "10.0.1.20/24"],
      ["10.0.2.20/24", "10.0.2.20/24"],
    ],
  },
  gateway: {
    label: "PC A의 기본 게이트웨이",
    options: [
      ["10.0.1.1", "10.0.1.1"],
      ["10.0.2.1", "10.0.2.1"],
      ["none", "설정 없음"],
    ],
  },
  dns_address: {
    label: "PC A의 DNS 서버",
    options: [
      ["10.0.2.53", "10.0.2.53"],
      ["10.0.2.99", "10.0.2.99"],
    ],
  },
  record: {
    label: "ai.test의 A 레코드",
    options: [
      ["10.0.2.10", "10.0.2.10 · 서버 A"],
      ["10.0.2.20", "10.0.2.20 · 서버 B"],
    ],
  },
  firewall: {
    label: "라우터의 관리 포트 규칙",
    options: [
      ["allow", "9000번 허용"],
      ["block-admin", "9000번 차단"],
    ],
  },
};
export type PracticeQuestion = {
  kind: "choice"; id: string; prompt: string; difficulty?: "easy" | "medium"; answer?: string;
  choices: { id: string; text: string; feedback?: string }[];
} | {
  kind: "short"; id: string; prompt: string; difficulty?: "easy" | "medium"; answers?: string[]; feedback?: string;
};
export type Lesson = {
  id: string;
  unit: string;
  title: string;
  terms?: string[];
  scene_quizzes?: PracticeQuestion[][];
  mastery_revision?: string;
  pages?: {
    labs?: string[];
    title: string; paragraphs: string[]; terms: string[]; questions: PracticeQuestion[]; term_exclude?: string[];
    video?: LessonVideo;
    illustrations?: { src: string; title: string; alt: string; caption: string }[];
    diagram?: { nodes: { name: string; action: string; kind: string }[]; links: string[]; caption: string };
  }[];
  vocabulary?: { id: string; label: string; aliases: string[]; definition: string }[];
  compatible_versions?: string[];
  term_quizzes?: NonNullable<Lesson["quick_quiz"]>[];
  technical_title?: string;
  day?: number;
  book_sources?: string[];
  reading_sources?: { title: string; url: string }[];
  run_of_show?: string[];
  source_note?: string;
  memory?: {
    anchors: string[];
    recall: { id: string; prompt: string; reference: string; verify: string };
    sources?: { title: string; url: string; at: string }[];
  };
  completion_mode?: "observed_choice" | "picture_choice";
  observation_quiz?: {
    id: string; prompt: string; answer: string;
    choices: { id: string; text: string; feedback: string }[];
    sources?: { title: string; url: string; at: string }[];
  };
  quick_quiz?: {
    id: string; prompt: string; answer: string;
    choices: {id: string; text: string; feedback: string}[];
    sources?: {title: string; url: string; at: string}[];
  };
  further_reading?: { title: string; paragraphs: string[] };
  walkthrough?: { title: string; body: string }[];
  transfer?: { title: string; question: string; checklist: string[] };
  source: string;
  reading: string[];
  question: string;
  choices: string[];
  scenario: string;
  commands: string[];
  controls: string[];
  hint: string;
  explain: string;
  kind: string;
  figure?: string | null;
  goal?: Controls;
  answer?: number;
};
export type Packet = WireTransfer & {
  srcMac: string;
  dstMac: string;
  srcIp?: string;
  dstIp?: string;
  snapshot?: SimResult["devices"];
  blocked?: boolean;
  arpOperation?: "request" | "reply";
  detail: string;
  layer: string;
};
export type SimResult = {
  outputs: { command: string; text: string }[];
  packets: Packet[];
  devices: {
    id: string;
    name: string;
    kind: string;
    interfaces: { name: string; ip: string; mac: string }[];
    table: string[];
  }[];
  links: { a: string; b: string }[];
  drops: string[];
  firewallLogs: {
    device: string;
    rule: string;
    verdict: string;
    pkt: string;
  }[];
};
class ObservedNetwork extends Network {
  packets: Packet[] = [];
  arrivals = new Map<EthernetFrame, Packet[]>();
  trace = false;
  override emitWire(
    link: Link,
    from: Device,
    to: Device,
    frame: EthernetFrame,
  ) {
    super.emitWire(link, from, to, frame);
    const p = frame.payload;
    const l4 = p.kind === "ipv4" ? p.l4 : null;
    const app = l4 && l4.kind !== "icmp" ? l4.app : undefined;
    const extra = app?.kind === "dhcp" ? app.op.toUpperCase() :
      app?.kind === "dns-answer" && app.addr ? ipToString(app.addr) :
      app?.kind === "http-request" ? app.method + " " + app.path :
      app?.kind === "http-response" ? String(app.status) : "";
    const info = this.trace && extra ? " " + extra : "";
    this.packets.push({
      id: this.packets.length + 1,
      linkId: link.id,
      fromDeviceId: from.id,
      toDeviceId: to.id,
      kind: p.kind === "arp" ? "arp" : p.l4.kind,
      start: this.now,
      end: this.now + link.latency,
      srcMac: frame.srcMac,
      dstMac: frame.dstMac,
      srcIp: ipToString(p.kind === "arp" ? p.senderIp : p.src),
      dstIp: ipToString(p.kind === "arp" ? p.targetIp : p.dst),
      ...(p.kind === "arp" ? { arpOperation: p.op } : {}),
      layer:
        app?.kind ||
        (p.kind === "arp"
          ? "ARP"
          : p.l4.kind === "icmp"
            ? p.l4.msg.type === "echo-request"
              ? "ICMP 요청"
              : p.l4.msg.type === "echo-reply"
                ? "ICMP 응답"
                : "ICMP"
            : p.l4.kind.toUpperCase()),
      detail:
        p.kind === "arp"
          ? p.op === "request"
            ? `ARP 질문 · 찾는 IP ${ipToString(p.targetIp)}`
            : `ARP 응답 · ${ipToString(p.senderIp)}의 MAC 알림`
          : l4?.kind === "tcp"
            ? `TCP ${l4.srcPort} → ${l4.dstPort} ${l4.syn ? "SYN " : ""}${l4.ack ? "ACK " : ""}${l4.rst ? "RST " : ""}${app?.kind || ""}${info}`
            : l4?.kind === "udp"
              ? `UDP ${l4.srcPort} → ${l4.dstPort} ${app?.kind || ""}${info}`
              : `ICMP ${l4?.kind === "icmp" ? (l4.msg.type === "echo-request" ? "확인 요청 (echo-request)" : l4.msg.type === "echo-reply" ? "확인 응답 (echo-reply)" : l4.msg.type) : ""}`,
    });
    if (this.trace) {
      const queue = this.arrivals.get(frame) ?? [];
      queue.push(this.packets[this.packets.length - 1]);
      this.arrivals.set(frame, queue);
    }
  }
}
export function simulate(lesson: Pick<Lesson, "id" | "commands" | "scenario">, values: Controls, trace = false): SimResult {
  const c = { ...defaults, ...values };
  const net = new ObservedNetwork();
  net.trace = trace;
  const dev = (
    id: string,
    kind: "host" | "server" | "router" | "switch",
    name: string,
  ) => createDevice(net, kind, { id, name });
  const pc = dev("pc", "host", "PC A") as IpDevice;
  const sw = dev("sw1", "switch", "스위치 1");
  const ip = (s: string) => parseIp(s)!;
  const set = (d: Device, i: string, s: string) => {
    d.getInterface(i)!.ip = parseCidr(s);
  };
  set(pc, "eth0", "10.0.1.10/" + (c.prefix || "24"));
  net.connect(pc.id, sw.id);
  if (lesson.scenario === "lan") {
    const peer = dev("peer", "host", "PC B") as IpDevice;
    set(peer, "eth0", c.peer_address);
    if (c.card === "new") peer.interfaces[0].mac = net.nextMac();
    net.connect(peer.id, sw.id, {bIface: c.portB || "eth1"});
  }
  if (c.vlan === "separate") (sw as SwitchDevice).vlans.set("eth1", 2);
  const run = (d: IpDevice, command: string) => {
    let text = "";
    const task = new Shell(d).exec(
      command,
      {
        write: (s) => {
          text += s;
        },
      },
      () => {},
    );
    net.scheduler.advanceTo(net.now + 15000);
    task?.cancel();
    return text.replace(/\r/g, "");
  };
  const drops: string[] = [];
  net.onFwDrop = (id) => drops.push(id);
  if (lesson.scenario !== "lan") {
    const r = dev("router", "router", "라우터") as IpDevice;
    const sw2 = dev("sw2", "switch", "스위치 2");
    const a = dev("a", "server", "서버 A") as IpDevice;
    net.connect(sw.id, r.id);
    net.connect(r.id, sw2.id);
    net.connect(a.id, sw2.id);
    set(r, "eth0", "10.0.1.1/24");
    set(r, "eth1", "10.0.2.1/24");
    set(a, "eth0", (c.server || "10.0.2.10") + "/24");
    a.addRoute(0, 0, ip("10.0.2.1"));
    if (c.gateway !== "none") pc.addRoute(0, 0, ip(c.gateway));
    pc.nameserver = ip(c.dns_address);
    a.httpServer = {
      enabled: true,
      port: 80,
      body: "안녕하세요. 서버 A입니다.",
    };
    a.httpServer.enabled = c.http_service === "on";
    a.services.tcp.add(9000);
    a.services.udp.add(7000);
    if (
      lesson.commands.some((command) => command.includes("ai.test")) ||
      lesson.scenario === "dhcp"
    ) {
      const b = dev("b", "server", "서버 B") as IpDevice;
      const dns = dev("dns", "server", "DNS 서버") as IpDevice;
      net.connect(b.id, sw2.id);
      net.connect(dns.id, sw2.id);
      set(b, "eth0", "10.0.2.20/24");
      set(dns, "eth0", "10.0.2.53/24");
      for (const d of [b, dns]) d.addRoute(0, 0, ip("10.0.2.1"));
      b.httpServer = {
        enabled: true,
        port: 80,
        body: "안녕하세요. 서버 B입니다.",
      };
      dns.dnsServer = {
        enabled: true,
        records: new Map([["ai.test", ip(c.record)]]),
      };
    }
    if (lesson.scenario === "nat") {
      set(r, "eth1", "198.51.100.1/24");
      set(a, "eth0", "198.51.100.10/24");
      a.staticRoutes = [];
      a.addRoute(0, 0, ip("198.51.100.1"));
      if (c.nat === "on")
        run(r, "iptables -t nat -A POSTROUTING -o eth1 -j MASQUERADE");
    }
    if (c.firewall === "block-admin")
      run(r, "iptables -A FORWARD -p tcp --dport 9000 -j DROP");
    if (lesson.scenario === "dhcp") {
      pc.interfaces[0].ip = null;
      pc.staticRoutes = [];
      pc.nameserver = null;
      r.dhcpServer = {
        enabled: true,
        rangeStart: ip(c.lease || "10.0.1.100"),
        rangeEnd: ip("10.0.1.150"),
        router: ip("10.0.1.1"),
        dns: ip("10.0.2.53"),
        leases: new Map(),
      };
    }
  }
  // Early activities start with known neighbor addresses; ARP is introduced at n10.
  if (preparedAddresses(lesson.id)) {
    const hosts = [...net.devices.values()].filter(
      (d): d is IpDevice => d instanceof IpDevice,
    );
    for (const d of hosts)
      for (const iface of d.interfaces)
        if (iface.ip)
          for (const other of hosts)
            if (other !== d)
              for (const target of other.interfaces) {
                if (target.ip && sameSubnet(iface.ip.addr, target.ip.addr, iface.ip.prefix))
                  d.arpTable.set(target.ip.addr, {
                    mac: target.mac,
                    ifaceName: iface.name,
                    at: 0,
                  });
              }
  }
  pc.interfaces[0].up = c.link === "on";
  const snapshot = () => [...net.devices.values()].map((d) => ({
      id: d.id,
      name: d.name,
      kind: d.kind,
      interfaces: d.interfaces
        .filter((i) => i.link)
        .map((i) => ({
          name: i.name,
          ip: i.ip ? `${ipToString(i.ip.addr)}/${i.ip.prefix}` : "IP 미설정",
          mac: i.mac,
        })),
      table:
        d instanceof IpDevice
          ? [
              ...d.staticRoutes.map(
                (r) =>
                  `경로 ${ipToString(r.dest)}/${r.prefix} → ${r.via === null ? "직접 연결" : ipToString(r.via!)}${r.prefix === 0 ? " (기본 게이트웨이)" : ""}`,
              ),
              ...(d.nameserver ? [`DNS 서버 ${ipToString(d.nameserver)}`] : []),
              ...[...d.arpTable].map(
                ([addr, v]) =>
                  `ARP ${ipToString(addr)} → ${v.mac} (${v.ifaceName})`,
              ),
            ]
          : d instanceof SwitchDevice
            ? [...d.macTable].map(([mac, v]) => `MAC ${mac} → ${v.name}`)
            : [],
    }));
  // Capture after receipt (including MAC learning and DHCP), before the next
  // scheduler event. A broadcast can enqueue the same frame on several links.
  if (trace) for (const d of net.devices.values()) {
    const receive = d.receiveFrame.bind(d);
    d.receiveFrame = (iface, frame) => {
      const queue = net.arrivals.get(frame)!;
      const packet = queue.splice(queue.findIndex(p => p.toDeviceId === d.id), 1)[0];
      const before = drops.length;
      receive(iface, frame);
      packet.snapshot = snapshot();
      if (drops.length > before) packet.blocked = true;
    };
  }
  const outputs = lesson.commands.map((command) => {
    const actual =
      command === "ping-peer"
        ? `ping -c 1 ${c.peer_address.split("/")[0]}`
        : command;
    return { command: actual, text: run(pc, actual) };
  });
  return {
    outputs,
    packets: net.packets.slice(0, 500),
    drops,
    firewallLogs: [...net.devices.values()].flatMap((d) =>
      d instanceof IpDevice
        ? d.fwLog.map((log) => ({
            device: d.name,
            rule: log.rule,
            verdict: log.verdict,
            pkt: log.pkt,
          }))
        : [],
    ),
    devices: snapshot(),
    links: [...net.links.values()].map((l) => ({
      a: l.a.device.id,
      b: l.b.device.id,
    })),
  };
}
