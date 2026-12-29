import { isRabbit } from "./cast";
import { useEffect, useRef, useState } from "react";
import type { Mission } from "./rules.mjs";
import { SceneObjects } from "./SceneObjects";

export default function Picture({ mission: m }: { mission: Mission }) {
  const { id, scene, beats } = m;
  const text = m.story[0];
  const [beat, show] = useState(0);
  const [manual, setManual] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [playing, play] = useState(!manual);
  const host = useRef<HTMLDivElement>(null);
  const [view, setView] = useState("loading");
  const playback = useRef({ beat, playing, manual });
  playback.current = { beat, playing, manual };
  useEffect(() => {
    let stopped = false,
      close: (() => void) | undefined;
    function fallback() {
      if (!stopped) {
        close?.();
        close = undefined;
        setView("flat");
      }
    }
    import("./storyWorld")
      .then(({ mountWorld }) => {
        if (stopped || !host.current) return;
        close = mountWorld(host.current, m, () => playback.current, fallback);
        setView("3d");
      })
      .catch((error) => {
        console.warn("3D 그림을 열 수 없어 기본 그림을 표시합니다.", error);
        fallback();
      });
    return () => {
      stopped = true;
      close?.();
    };
  }, [m]);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setManual(motion.matches);
      play(!motion.matches);
    };
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (view === "loading" || !playing || manual || beat === 3) return;
    const timer = window.setTimeout(
      () => show(beat + 1),
      Math.max(1900, beats[beat].length * 145),
    );
    return () => clearTimeout(timer);
  }, [beat, beats, manual, playing, view]);
  function control() {
    if (beat === 3) {
      show(0);
      play(!manual);
    } else if (manual) show(beat + 1);
    else play(!playing);
  }
  const action =
    beat === 3
      ? "다시 보기"
      : manual
        ? "다음 그림"
        : playing
          ? "잠깐 멈추기"
          : "이어서 보기";
  const lit = scene === "lamp" && beat === 3;
  const access =
    scene === "gate" &&
    !["u06-09", "u07-01", "u15-13"].includes(id) &&
    beat === 3;
  const playerX = access
    ? 323
    : scene === "lamp"
      ? [182, 201, 243, 265][beat]
      : [181, 195, 205, 214][beat];
  const unit = Number(id.slice(1, 3)),
    n = Number(id.slice(-2));
  const rain = text.includes("비 오"),
    night =
      id === "u01-05" ? beat < 2 : rain || /저녁|밤|잠들|머리맡/.test(text);
  const roof = ["#db553c", "#308878", "#975ebb", "#cf533c", "#26779c"][
    (unit + n) % 5
  ];
  const sky = night ? ["#283961", "#7d8fbd"] : ["#85d5ec", "#ffefbe"];
  const indoors =
    !night && /교실|도서관|책장|서점|공책|안내서|책상|수업|그림책/.test(text);
  const water = !night && /바다|강가|호수|선착장|수영장|배를 타/.test(text);
  const city =
    !night &&
    /가게|건물|아파트|도시|버스|병원|식당|문구점|길거리|우체국|빵집/.test(text);
  const parcel = /편지|보냈|쪽지|묶음|사진|우체|장바구니|배달/.test(text);

  return (
    <div
      className="story-strip"
      data-beat={beat}
      data-view={view}
      data-scene={scene}
      data-paused={!playing || manual}
    >
      <div className="stage">
        {view !== "flat" ? (
          <div className="picture viewport" ref={host} aria-hidden="true" />
        ) : (
          <svg
            className="picture"
            viewBox="0 0 600 250"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="sky" x2="0" y2="1">
                <stop stopColor={sky[0]} />
                <stop offset="1" stopColor={sky[1]} />
              </linearGradient>
              <radialGradient id="light">
                <stop stopColor="#fff2a0" />
                <stop offset="1" stopColor="#ffdb52" stopOpacity="0" />
              </radialGradient>
              <g id="pine">
                <rect
                  x="-5"
                  y="-34"
                  height="35"
                  width="10"
                  rx="3"
                  fill="#733c2b"
                />
                <path
                  d="M0 -118 Q-13 -114 -38 -35 Q-40 -13 0 -18 Q43 -18 38 -37 Q14 -118 0 -118"
                  fill="#177369"
                />
                <path
                  d="M0 -118 Q-13 -114 -38 -35 Q-40 -13 0 -18"
                  fill="#43ab77"
                />
              </g>
            </defs>
            <rect width="600" height="250" fill="url(#sky)" />
            <circle
              className="move"
              style={{ transform: "translateX(" + beat * 12 + "px)" }}
              cx="121"
              cy="52"
              r="29"
              fill="#ffefaa"
            />
            {night ? (
              <>
                {Array.from({ length: 17 }, (_, i) => (
                  <circle
                    key={i}
                    cx={(i * 137) % 600}
                    cy={10 + ((i * 47) % 100)}
                    r={1 + (i % 2)}
                    fill="#fff6ce"
                  />
                ))}
              </>
            ) : (
              <path
                d="M34 76q0-18 24-17q15-38 46 0q25 0 25 17M432 63q0-20 29-21q18-33 47 1q31-2 31 20"
                fill="#fff9e8"
              />
            )}
            <path
              d="M0 120 Q80 55 220 137 Q310 67 410 136 Q530 58 600 130 V250H0"
              fill={night ? "#42587c" : "#85c399"}
            />
            <path
              d="M0 165Q260 128 600 169V250H0"
              fill={night ? "#33646b" : "#98ce68"}
            />
            {indoors ? (
              <g>
                <rect width="600" height="250" fill="#ffebbe" />
                <rect y="175" width="600" height="75" fill="#db9c6a" />
                <rect
                  x="120"
                  y="17"
                  width="151"
                  height="124"
                  rx="8"
                  fill="#a6e0ef"
                  stroke="#eeb579"
                  strokeWidth="9"
                />
                <circle cx="155" cy="61" r="20" fill="#fff293" />
                <path
                  d="M195 17V141M120 80H271"
                  stroke="#fff7dc"
                  strokeWidth="7"
                />
                {[15, 494].map((x) => (
                  <g key={x} transform={"translate(" + x + " 27)"}>
                    <rect width="91" height="144" rx="6" fill="#a45f3d" />
                    {[0, 1, 2].map((y) => (
                      <g key={y} transform={"translate(5 " + y * 46 + ")"}>
                        <rect y="4" width="81" height="40" fill="#7d442f" />
                        {[0, 1, 2, 3, 4].map((i) => (
                          <rect
                            key={i}
                            x={4 + i * 15}
                            y={9 + 4 * (i % 3)}
                            width="13"
                            height={35 - 4 * (i % 3)}
                            rx="2"
                            fill={
                              ["#90c89f", "#eb8657", "#ffe297"][(i + y) % 3]
                            }
                          />
                        ))}
                      </g>
                    ))}
                  </g>
                ))}
              </g>
            ) : water ? (
              <g>
                <rect y="128" width="600" height="120" fill="#49aecc" />
                <path d="M0 197Q220 140 600 174V250H0Z" fill="#ffdc93" />
                <g
                  className="move"
                  style={{
                    transform: "translate(" + (80 + beat * 24) + "px,123px)",
                  }}
                >
                  <path d="M-35 0H35L22 15H-17Z" fill="#bf5137" />
                  <path d="M0 -58L28 -5H0Z" fill="#fffbe2" />
                  <path d="M-5 -45L-27 -6H-5Z" fill="#ffbc35" />
                </g>
              </g>
            ) : city ? (
              <g>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <g
                    key={i}
                    transform={
                      "translate(" +
                      i * 80 +
                      " " +
                      (30 + ((i + n) % 3) * 27) +
                      ")"
                    }
                  >
                    <rect
                      width="74"
                      height="150"
                      fill={["#84a9b8", "#e5a56b", "#ce8478"][(i + n) % 3]}
                    />
                    {[0, 1, 2, 3, 4, 5].map((j) => (
                      <rect
                        key={j}
                        x={(j % 2) * 32 + 8}
                        y={Math.floor(j / 2) * 40 + 10}
                        width="25"
                        height="26"
                        rx="4"
                        fill="#ffefb5"
                      />
                    ))}
                  </g>
                ))}
                <path d="M0 158H600V250H0Z" fill="#d3c9b1" />
              </g>
            ) : (
              [10, 65, 136, 493, 552, 599].map((x, i) => (
                <use
                  key={x}
                  href="#pine"
                  transform={
                    "translate(" +
                    x +
                    " " +
                    (175 + (i % 2) * 25) +
                    ") scale(" +
                    (0.72 + ((i + n) % 3) * 0.28) +
                    ")"
                  }
                />
              ))
            )}
            <path
              d="M339 173H403L542 250H153Z"
              fill={night ? "#99857a" : "#ffcf8e"}
            />
            <g transform="translate(386 0)">
              {scene !== "lamp" ? (
                <SceneObjects mission={m} beat={beat} roof={roof} />
              ) : (
                <>
                  <rect
                    x="-74"
                    y="85"
                    width="155"
                    height="98"
                    rx="5"
                    fill="#ffdb99"
                  />
                  <rect x="56" y="85" width="25" height="98" fill="#df9564" />
                  <path d="M-80 94L-16 32L51 94" fill="#ffdb99" />
                  <path d="M-16 32H33L98 94H48Z" fill={roof} />
                  <path
                    d="M-87 94L-16 29L53 94H94"
                    fill="none"
                    stroke={roof}
                    strokeWidth="15"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <rect
                    x="-42"
                    y="110"
                    width="51"
                    height="73"
                    rx="9"
                    fill="#27515a"
                  />
                  <circle cx="-2" cy="153" r="4" fill="#ffc94e" />
                  <path
                    d="M-48 182H15"
                    stroke="#fff7d2"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  <rect
                    x="19"
                    y="116"
                    width="30"
                    height="36"
                    rx="3"
                    fill={night ? "#ffd451" : "#97dceb"}
                    stroke="#fff4d0"
                    strokeWidth="5"
                  />
                  <path
                    d="M34 116V152M19 134H49"
                    stroke="#fff4d0"
                    strokeWidth="4"
                  />
                  <circle cx="-16" cy="87" r="12" fill="#553738" />

                  <circle
                    className="move"
                    cx="-16"
                    cy="87"
                    r="75"
                    fill="url(#light)"
                    opacity={lit ? 1 : 0}
                  />
                  <circle
                    className="move"
                    cx="-16"
                    cy="87"
                    r="8"
                    fill={lit ? "#fff9ac" : "#415067"}
                  />
                  <rect
                    x="15"
                    y="154"
                    width="10"
                    height="13"
                    rx="3"
                    fill="#fff1ce"
                  />
                  <circle
                    cx="-52"
                    cy="114"
                    r="6"
                    fill={beat >= 2 ? "#72fa98" : "#213548"}
                  />
                  <path
                    className="move"
                    d="M-52 113L-144 139L-80 190Z"
                    fill="#72fa98"
                    opacity={beat === 2 ? 0.38 : 0}
                  />
                  <ellipse
                    className="move"
                    cx="-77"
                    cy="200"
                    rx="126"
                    ry="40"
                    fill="url(#light)"
                    opacity={lit ? 1 : 0}
                  />
                </>
              )}
            </g>
            {rain &&
              Array.from({ length: 68 }, (_, i) => (
                <path
                  className="rain"
                  style={{ animationDelay: -(i % 7) * 0.12 + "s" }}
                  key={i}
                  d={"M" + i * 9 + " " + ((i * 61) % 217) + "l-5 13"}
                  stroke="#d2edff"
                  strokeWidth="2"
                  opacity=".6"
                />
              ))}

            <g
              className="move walker"
              style={{
                transform:
                  "translate(" +
                  playerX +
                  "px,206px) scale(" +
                  (access ? 0.81 : 1) +
                  ")",
              }}
            >
              <ellipse rx="60" ry="10" fill="#422d46" opacity=".2" />
              {isRabbit(m) ? (
                <g>
                  <circle cx="-28" cy="-26" r="15" fill="white" />
                  <ellipse cy="-32" rx="26" ry="30" fill="#da905d" />
                  <ellipse cx="6" cy="-29" rx="20" ry="22" fill="#fff1dd" />
                  {[-1, 1].map((side) => (
                    <g key={side}>
                      <ellipse
                        cx={side * 13}
                        cy="-6"
                        rx="12"
                        ry="7"
                        fill="#fff1dd"
                      />
                      <g
                        transform={
                          "translate(" +
                          side * 12 +
                          " -98) rotate(" +
                          (side * 15 + (beat === 2 ? 12 : 0)) +
                          ")"
                        }
                      >
                        <ellipse cy="-16" rx="11" ry="29" fill="#da905d" />
                        <ellipse cy="-16" rx="7" ry="23" fill="#ffaea0" />
                      </g>
                    </g>
                  ))}
                  <path
                    d="M-21 -53Q-3 -42 21 -53M-9 -46L-19 -28"
                    stroke="#079c91"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <ellipse cy="-79" rx="40" ry="32" fill="#da905d" />
                  <path d="M6 -109L-2 -76H15Z" fill="#fff1dd" />
                  {[-1, 1].map((side) => (
                    <g key={side}>
                      <ellipse
                        cx={5 + side * 23}
                        cy="-71"
                        rx="7"
                        ry="4"
                        fill="#ff9989"
                      />
                      <g className="eyes">
                        <ellipse
                          cx={6 + side * 15}
                          cy="-80"
                          rx="5"
                          ry="6"
                          fill="#39222a"
                        />
                        <circle
                          cx={5 + side * 15}
                          cy="-82"
                          r="2"
                          fill="white"
                        />
                      </g>
                      <ellipse
                        cx={6 + side * 6}
                        cy="-68"
                        rx="11"
                        ry="9"
                        fill="#fff1dd"
                      />
                    </g>
                  ))}
                  <ellipse cx="6" cy="-72" rx="4" ry="3" fill="#7b3938" />
                  <path
                    d="M-1 -66q4 5 7 0q4 5 7 0"
                    fill="none"
                    stroke="#683234"
                    strokeWidth="2"
                  />
                </g>
              ) : (
                <>
                  {" "}
                  <path
                    d="M-13 -27V-4H-3M12 -27V-4H23"
                    stroke="#263d55"
                    strokeWidth="13"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <rect
                    x="-36"
                    y="-60"
                    width="40"
                    height="36"
                    rx="9"
                    fill={roof}
                  />
                  <rect
                    x="-23"
                    y="-65"
                    width="49"
                    height="45"
                    rx="12"
                    fill={
                      ["#0e8a82", "#a7515d", "#405c94", "#6e518c"][unit % 4]
                    }
                  />
                  <rect
                    x="-33"
                    y="-114"
                    width="71"
                    height="60"
                    rx="23"
                    fill="#503239"
                  />
                  <rect
                    x="-23"
                    y="-97"
                    width="62"
                    height="43"
                    rx="17"
                    fill="#ffbf88"
                  />
                  <circle cx="-23" cy="-112" r="14" fill="#503239" />
                  <circle cx="27" cy="-112" r="14" fill="#503239" />{" "}
                  <g className="eyes" fill="#392c36">
                    <circle cx="2" cy="-79" r="4" />
                    <circle cx="26" cy="-79" r="4" />
                  </g>
                  <path
                    d="M9 -69q5 6 10 0"
                    fill="none"
                    stroke="#9b4132"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </>
              )}
              <g
                className="move"
                style={{ transform: beat === 1 ? "translateY(-9px)" : "none" }}
              >
                {parcel ? (
                  <g>
                    {rain && (
                      <g stroke="#9f5121" strokeWidth="4" fill="none">
                        <path d="M12 -52C12 -73 35 -73 35 -52 M35 -52C35 -73 53 -73 53 -52" />
                      </g>
                    )}
                    <rect
                      x="6"
                      y="-57"
                      width="53"
                      height="36"
                      rx="4"
                      fill="#e88d3b"
                    />
                    <rect x="28" y="-57" width="9" height="36" fill="#ffde86" />
                  </g>
                ) : (
                  <g>
                    <rect
                      x="8"
                      y="-57"
                      width="49"
                      height="35"
                      rx="5"
                      fill="#27475a"
                    />
                    <rect
                      x="13"
                      y="-52"
                      width="39"
                      height="23"
                      rx="2"
                      fill="#90ede3"
                    />
                    <path
                      d="M21 -41H45M21 -36H35"
                      stroke="#237a79"
                      strokeWidth="3"
                    />
                  </g>
                )}
                <circle
                  cx="9"
                  cy="-34"
                  r="9"
                  fill={isRabbit(m) ? "#fff1dd" : "#ffbf88"}
                />
              </g>
            </g>
            {[31, 100, 163, 461, 518, 586].map((x, i) => (
              <g
                key={x}
                transform={"translate(" + x + " " + (224 - (i % 2) * 20) + ")"}
              >
                <path d="M0 12V0" stroke="#287a62" strokeWidth="4" />
                <circle r="7" fill={i % 2 ? "#ffe86a" : "#fff9d4"} />
                <circle r="3" fill="#eb7846" />
              </g>
            ))}
          </svg>
        )}
      </div>
      <button
        className="play-strip"
        onClick={control}
        aria-label={action + " · " + (beat + 1) + " / 4 · " + beats[beat]}
      >
        <span className="ticks" aria-hidden="true">
          {beats.map((_, i) => (
            <i key={i} data-active={beat >= i} />
          ))}
        </span>
        <span>{beats[beat]}</span>
        <b aria-hidden="true">
          {beat === 3 ? "↻" : manual ? "›" : playing ? "Ⅱ" : "▶"}
        </b>
      </button>
    </div>
  );
}
