import { useEffect, useMemo, useRef, useState } from "react";
import { experiment, initial, knobs, sims } from "./simulator.ts";
import type { Packet, SimResult } from "../simulation";
import "./simulator.css";

type Props = {
  index: number;
  actions: string[];
  onChange: (actions: string[]) => void;
  passed: number[];
  onZone: (zone: number) => void;
};
const positions: Record<string, [number, number]> = {
  pc: [72, 169],
  sw1: [220, 169],
  router: [365, 169],
  sw2: [513, 169],
  a: [674, 169],
  b: [674, 282],
  dns: [674, 56],
  peer: [582, 169],
};
function Glyph({ kind }: { kind: string }) {
  if (kind === "host")
    return (
      <g stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
        <path d="M-25 -24h50v34h-50z" fill="#172842" />
        <path d="M-20 -19h40V5h-40z" fill="currentColor" opacity=".3" />
        <path d="m-12 -13 6 5 -6 5m11 0h9M0 11v8m-14 0h28" fill="none" />
      </g>
    );
  if (kind === "server")
    return (
      <g stroke="currentColor" strokeWidth="2">
        {[-23, -8, 7].map((y) => (
          <g key={y} transform={"translate(0 " + y + ")"}>
            <rect x="-21" y="0" width="42" height="12" rx="3" fill="#172842" />
            <path d="M-15 6h15m9 0h2m2 0h2" />
          </g>
        ))}
      </g>
    );
  return (
    <g stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M-30 -7l10 -12h40l10 12V12h-60z" fill="#152d49" />
      <path d="M-30 -7h60" />
      <path d="M-30 -7l10 -12h40l10 12Z" fill="currentColor" opacity=".36" />
      {kind === "switch" ? (
        [0, 1, 2, 3, 4, 5].map((n) => (
          <rect
            key={n}
            x={-24 + n * 8.5}
            y="-1"
            width="5"
            height="6"
            fill="currentColor"
            stroke="none"
          />
        ))
      ) : (
        <path d="M-21 2h16m-5 -5 5 5 -5 5M21 2H5m5 -5 -5 5 5 5" fill="none" />
      )}
    </g>
  );
}
function MapPanel({
  result,
  step,
  name,
  selected,
  choose,
  offline,
  condition,
  pace,
}: {
  pace: number;
  condition: string;
  result: SimResult;
  step: number;
  name: string;
  selected?: string;
  choose: (id: string) => void;
  offline?: boolean;
}) {
  const frame = result.packets[Math.min(step, result.packets.length) - 1];
  const devices = frame?.snapshot ?? result.devices;
  const lan = devices.length === 3;
  const pos = (key: string) =>
    lan && key === "sw1"
      ? [370, 169]
      : lan && key === "pc"
        ? [146, 169]
        : positions[key];
  const byId = (id: string) => devices.find((d) => d.id === id)!.name;
  return (
    <div className="ns-map">
      <div className="ns-bar">
        <strong>{name}</strong>
        <span className="ns-condition">{condition}</span>
        <span>
          {frame ? frame.id + " / " + result.packets.length : "전송 없음"}
        </span>
      </div>
      <svg
        viewBox={
          lan
            ? "0 25 748 285"
            : devices.length === 5
              ? "-18 45 784 246"
              : "0 0 748 356"
        }
        aria-label={name + "의 장치와 연결"}
      >
        {frame && devices.length === 5 && (
          <text
            x="374"
            y="89"
            textAnchor="middle"
            fill="#bdeae7"
            fontSize="18"
            fontFamily="monospace"
          >
            {frame.kind === "arp" ? "ARP" : "IP"}　{frame.srcIp} → {frame.dstIp}
          </text>
        )}
        {result.links.map(({ a, b }) => {
          const [x, y] = pos(a),
            [u, v] = pos(b);
          const dir =
            frame?.fromDeviceId === a && frame.toDeviceId === b
              ? 1
              : frame?.fromDeviceId === b && frame.toDeviceId === a
                ? -1
                : 0;
          const off = offline && (a === "pc" || b === "pc");
          return (
            <g key={a + b}>
              <path
                d={"M" + x + " " + y + " L" + u + " " + v}
                stroke={dir ? "#6cf7d3" : off ? "#ff956d" : "#52728b"}
                strokeWidth={dir ? 4 : 2.5}
                strokeDasharray={off ? "8 8" : ""}
              />
              {dir !== 0 && (
                <g
                  transform={
                    "translate(" +
                    (x + u) / 2 +
                    "," +
                    (y + v) / 2 +
                    ") rotate(" +
                    ((Math.atan2(v - y, u - x) * 180) / Math.PI +
                      (dir < 0 ? 180 : 0)) +
                    ")"
                  }
                >
                  <circle
                    r="17"
                    fill="#1e524e"
                    stroke="#7affd9"
                    strokeWidth="2"
                  />
                  <path d="M-8 -9L10 0 -8 9Z" fill="#99ffe0" />
                  {pace > 0 && frame?.id === step && (
                    <circle key={step} className="ns-flight" r="7" fill="white">
                      <animate
                        attributeName="cx"
                        from={-Math.hypot(u - x, v - y) / 2 + 41}
                        to={Math.hypot(u - x, v - y) / 2 - 41}
                        dur={700 / pace + "ms"}
                        fill="freeze"
                      />
                    </circle>
                  )}
                </g>
              )}
              {off && (
                <text
                  x={(x + u) / 2}
                  y={y - 12}
                  fill="#ffb69e"
                  textAnchor="middle"
                  fontSize="17"
                >
                  끊김
                </text>
              )}
            </g>
          );
        })}
        {devices.map((d) => {
          const [x, y] = pos(d.id);
          const focus = selected === d.id;
          const active = frame?.toDeviceId === d.id;
          const color = active
            ? frame.blocked
              ? "#ff9e7a"
              : "#83ffe1"
            : focus
              ? "#ffd28a"
              : "#a9d6ff";
          const addr = d.interfaces[0].ip;
          return (
            <g
              key={d.id}
              className="ns-device"
              transform={"translate(" + x + "," + y + ")"}
              role="button"
              tabIndex={0}
              aria-label={name + " " + d.name + " 정보"}
              aria-pressed={focus}
              onClick={() => choose(d.id)}
              onKeyDown={(e) => {
                if (["Enter", " "].includes(e.key)) {
                  e.preventDefault();
                  choose(d.id);
                }
              }}
              color={color}
            >
              <rect
                x="-43"
                y="-38"
                width="86"
                height="72"
                rx="18"
                fill={active ? "#174349" : "#1d3552"}
                stroke={color}
                strokeOpacity={active || focus ? 1 : 0.24}
                strokeWidth={focus ? 4 : 2}
              />
              <Glyph kind={d.kind} />
              {d.kind !== "switch" && devices.length < 7 && (
                <text
                  y="89"
                  textAnchor="middle"
                  fontFamily="monospace"
                  fontSize={lan ? 20 : 17}
                  fill="#c7ddeb"
                >
                  {addr}
                </text>
              )}
              {lan && d.kind === "host" && (
                <text
                  y="-54"
                  textAnchor="middle"
                  fontFamily="monospace"
                  fontSize="17"
                  fill="#bfd8f0"
                >
                  {d.interfaces[0].mac}
                </text>
              )}
              <text
                y="60"
                textAnchor="middle"
                fill={color}
                fontWeight="650"
                fontSize="21"
              >
                {d.name}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="ns-current">
        {frame ? (
          <>
            <b>
              {byId(frame.fromDeviceId)} → {byId(frame.toDeviceId)}
            </b>
            <span>
              {frame.detail}
              {frame.blocked ? " · 차단됨" : ""}
            </span>
          </>
        ) : (
          <b>PC A에서 전송을 시작하지 못했어요.</b>
        )}
      </div>
    </div>
  );
}
function diagnosis(index: number, values: string[], result: SimResult) {
  if (index === 6 && !result.packets.length)
    return "PC A에서 멈췄어요. /24에서는 10.0.1과 10.0.2가 달라요. 두 주소가 어느 범위까지 같은지 비교해 보세요.";
  if (!result.packets.length)
    return values.includes("off")
      ? "PC A에서 멈췄어요. 링크가 켜졌는지 확인하세요."
      : "PC A가 경로를 찾지 못했어요. 네트워크 범위와 게이트웨이를 확인하세요.";
  if (index === 14 && values[0] === "separate")
    return "스위치 1이 요청을 받았지만 같은 VLAN에 다른 포트가 없어서 PC B로 보내지 못했어요.";
  if (index === 7 && values[0] !== "10.0.1.1")
    return "스위치 1을 지난 ARP 요청에 답이 없어요. 라우터의 PC 쪽 주소를 확인하세요.";
  if (index === 17 && values[0] !== "10.0.2.53")
    return "라우터가 .99의 MAC을 찾지 못해 이름 조회가 실패했어요. IP로 보낸 웹 요청은 성공합니다.";
  if ([11, 18].includes(index) && values[0] === "off")
    return "서버 A까지 도착했지만 80번 포트에서 연결을 거절했어요. TCP RST 응답을 찾아보세요.";
  if (result.drops.length)
    return "라우터가 관리 요청을 차단했어요. 웹 응답도 도착했는지 확인하세요.";
  return "";
}
export default function Simulator({ index, actions, onChange }: Props) {
  const spec = sims[index];
  const count = spec.controls.length;
  const configured = spec.controls.every((key, i) =>
    knobs[key].options.some(([v]) => v === actions[i]),
  );
  const values = configured ? actions.slice(0, count) : initial(index);
  const signature = values.join(",");
  const before = useMemo(() => experiment(index), [index]);
  const after = useMemo(() => experiment(index, values), [index, signature]);
  const end = Math.max(before.packets.length, after.packets.length);
  const proof =
    configured &&
    after.packets.some((p) => "frame:" + p.id === actions[count + 1])
      ? actions[count + 1]
      : undefined;
  const [step, seek] = useState(Number(proof?.split(":")[1]) || 1);
  const [playing, play] = useState(false);
  const [speed, rate] = useState(1);
  const [selection, inspect] = useState({ left: false, id: "" });
  const [terminal, show] = useState(false);
  const active = useRef<HTMLButtonElement>(null);
  const at = Math.min(end, step);
  const current = after.packets[Math.min(at, after.packets.length) - 1];
  const result = selection.left ? before : after;
  const snapshot = result.packets[Math.min(at, result.packets.length) - 1];
  const devices = snapshot?.snapshot ?? result.devices;
  const device =
    devices.find((d) => d.id === (selection.id || snapshot?.toDeviceId)) ??
    devices[0];
  const warning = diagnosis(index, values, after);
  const summary = (values?: string[]) =>
    spec.controls
      .map((k, i) => {
        const option =
          knobs[k].options.find(([v]) => v === values?.[i]) ??
          knobs[k].options[0];
        return option[1];
      })
      .join(" · ");
  const pace = playing ? speed : 0;
  function jump(n: number) {
    play(false);
    seek(n);
  }
  useEffect(() => {
    if (!playing) return;
    if (at >= end) {
      play(false);
      return;
    }
    const timer = window.setTimeout(() => seek(at + 1), 850 / speed);
    return () => clearTimeout(timer);
  }, [playing, at, end, speed]);
  useEffect(() => {
    if (actions.length === 0) {
      jump(1);
      inspect({ left: false, id: "" });
      show(false);
    }
  }, [actions.length]);
  useEffect(() => {
    const el = active.current;
    if (el && el.parentElement)
      el.parentElement.scrollTop =
        el.offsetTop - el.parentElement.clientHeight / 2 + el.clientHeight / 2;
  }, [current]);
  const choose = (left: boolean, id: string) => {
    play(false);
    inspect({ left, id });
    show(false);
  };
  const name = (key: string) => after.devices.find((d) => d.id === key)!.name;
  function selectPacket(p: Packet) {
    jump(p.id);
    inspect({ left: false, id: "" });
    show(false);
  }
  return (
    <div className="ns-lab">
      <div className="ns-head">
        <div>
          <strong>응용 과제</strong> {spec.task}
          <div>
            설정을 바꾸면 오른쪽 실험이 다시 시작돼요. 해당하는 전송을 고르고
            근거로 지정하세요.
          </div>
        </div>
        {spec.controls.map((k, i) => (
          <label key={k}>
            {knobs[k].label}
            <select
              value={values[i]}
              onChange={(e) => {
                const next = [...values];
                next[i] = e.target.value;
                onChange([...next, "run"]);
                jump(1);
                inspect({ left: false, id: "" });
                show(false);
              }}
            >
              {knobs[k].options.map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="ns-charts">
        <MapPanel
          name="기준 · 정상 구성"
          condition={summary()}
          pace={pace}
          result={before}
          step={at}
          selected={selection.left ? device.id : undefined}
          choose={(id) => choose(true, id)}
        />
        <MapPanel
          name="내 실험"
          condition={summary(values)}
          pace={pace}
          result={after}
          step={at}
          selected={!selection.left ? device.id : undefined}
          choose={(id) => choose(false, id)}
          offline={values[spec.controls.indexOf("link")] === "off"}
        />
      </div>
      <div className="ns-controls">
        <button onClick={() => jump(1)} aria-label="처음으로">
          ↺
        </button>
        <button onClick={() => jump(at - 1)} disabled={at <= 1}>
          이전
        </button>
        <button
          className="ns-fill"
          onClick={() => {
            if (at === end) seek(1);
            play(!playing);
          }}
        >
          {playing ? "Ⅱ 정지" : at === end ? "↻ 재생" : "▶ 재생"}
        </button>
        <button onClick={() => jump(at + 1)} disabled={at >= end}>
          다음
        </button>
        <input
          type="range"
          aria-label="전송 순서"
          min="1"
          max={end}
          value={at}
          onChange={(e) => jump(+e.target.value)}
        />
        <span>
          {at} / {end}
        </span>
        <select
          aria-label="재생 속도"
          value={speed}
          onChange={(e) => rate(+e.target.value)}
        >
          {[0.5, 1, 2, 4].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
        <button
          className="ns-fill"
          disabled={!current}
          onClick={() => {
            play(false);
            onChange([...values, "run", "frame:" + current?.id]);
          }}
        >
          {proof === "frame:" + current?.id
            ? "✓ 근거로 지정됨"
            : current
              ? current.id + "번을 근거로 지정"
              : "전송 기록 없음"}
        </button>
      </div>
      {warning && <div className="ns-alert">{warning}</div>}
      <div className="ns-charts ns-bottom">
        <section>
          <div className="ns-bar">
            <b>내 실험 · 전송 기록</b>
            <span>
              {proof
                ? "선택한 근거 " + proof.slice(6) + "번"
                : "기록을 눌러 이동"}
            </span>
          </div>
          <div className="ns-rows">
            {after.packets.map((p) => (
              <button
                key={p.id}
                ref={p === current ? active : null}
                aria-pressed={p === current}
                onClick={() => selectPacket(p)}
              >
                <b>
                  {proof === "frame:" + p.id ? "✓ " : ""}
                  {p.id}
                </b>
                <span>
                  {name(p.fromDeviceId)} → {name(p.toDeviceId)}
                </span>
                <span>
                  {p.detail}
                  {p.blocked ? " · 차단" : ""}
                </span>
              </button>
            ))}
            {!after.packets.length && <p>아직 전송 기록이 없어요.</p>}
          </div>
        </section>
        <section>
          <div className="ns-bar">
            <b>
              {selection.left ? "기준" : "내 실험"} · {device.name}{" "}
              {snapshot ? "· " + snapshot.id + "번 도착 직후" : ""}
            </b>
            <button onClick={() => show(!terminal)}>
              {terminal ? "장치 정보" : "전체 실행 출력"}
            </button>
          </div>
          <div className="ns-inspector">
            {terminal ? (
              <pre>
                {result.outputs
                  .map((x) => "$ " + x.command + "\n" + x.text)
                  .join("\n")}
                {result.firewallLogs.map((x) => "\n" + x.verdict + " " + x.pkt)}
              </pre>
            ) : (
              <>
                {snapshot && (
                  <div className="ns-address">
                    <div>
                      {snapshot.kind === "arp" ? "ARP" : "IP"}　{snapshot.srcIp}{" "}
                      → {snapshot.dstIp}
                    </div>
                    <div>
                      MAC　{snapshot.srcMac} → {snapshot.dstMac}
                    </div>
                  </div>
                )}
                {device.interfaces.map((row) => (
                  <div key={row.name}>
                    {row.name}　{device.kind === "switch" ? "" : row.ip + "　"}
                    {row.mac}
                  </div>
                ))}
                {device.table.map((row, i) => (
                  <div key={i}>
                    {row.replace(/^MAC (\d+)\|/, "VLAN $1 · MAC ")}
                  </div>
                ))}
                {!device.table.length && <div>테이블 항목 없음</div>}
              </>
            )}
          </div>
        </section>
      </div>
      <small>
        장치를 누르면 해당 단계의 주소와 테이블이 보여요. 두 실험을 전송 순서로
        비교하며 먼저 끝난 쪽은 마지막 상태를 유지해요. NetSim 가상망은 TCP를
        단순화하며 실제 지연, DNS 캐시, TLS는 재현하지 않아요.
      </small>
    </div>
  );
}
