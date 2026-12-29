import { hasTiles, StoryTiles } from "./StoryTiles";
import type { Mission } from "./rules.mjs";

function Note({ x, y }: { x: number; y: number }) {
  return (
    <g
      className="move"
      style={{ transform: "translate(" + x + "px," + y + "px)" }}
    >
      <rect
        x="-20"
        y="-14"
        width="40"
        height="28"
        rx="4"
        fill="#fff6cf"
        stroke="#8b541e"
        strokeWidth="2"
      />
      <path
        d="M-19 -12L0 2L19 -12"
        fill="none"
        stroke="#ec8b2e"
        strokeWidth="3"
      />
    </g>
  );
}
function Dial({ turn, hour = 0 }: { turn: number; hour?: number }) {
  return (
    <g>
      <circle r="30" fill="#fffcde" stroke="#ba7242" strokeWidth="4" />
      <path
        className="move"
        style={{ transform: "rotate(" + turn + "deg)" }}
        d="M0 -22V0"
        fill="none"
        stroke="#243e50"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        className="move"
        d="M0 0V-16"
        stroke="#243e50"
        strokeWidth="5"
        strokeLinecap="round"
        style={{ transform: "rotate(" + (hour * 30 + turn / 12) + "deg)" }}
      />
      <circle r="4" fill="#db613a" />
    </g>
  );
}
function Gate({
  open,
  beat,
  roof,
}: {
  open: boolean;
  beat: number;
  roof: string;
}) {
  return (
    <>
      <path
        d="M-70 184V68H60V184"
        fill="none"
        stroke="#fff1bc"
        strokeWidth="18"
      />
      <g
        className="move"
        style={{ transform: open ? "translateX(59px) scaleX(.08)" : "none" }}
      >
        <path
          d="M-63 180V93M-34 180V93M-5 180V93M24 180V93M53 180V93M-67 110H57M-67 165H57"
          stroke="#204963"
          strokeWidth="8"
        />
      </g>
      <rect x="-91" y="44" width="171" height="48" rx="12" fill={roof} />
      <g transform="translate(-5 67) scale(.77)">
        <Dial hour={7} turn={beat < 2 ? 0 : 360} />
      </g>
      {[0, 1].map((i) => (
        <circle
          key={i}
          cx={i ? 45 : -55}
          cy="67"
          r="10"
          fill={(i ? open : beat > 0) ? "#98ffad" : "#653722"}
          stroke="#ffefbc"
          strokeWidth="3"
        />
      ))}
      <g
        className="move"
        style={{
          transform:
            beat === 0
              ? "translate(-126px,144px) rotate(-25deg)"
              : "translate(-68px,116px)",
          opacity: beat === 3 ? 0 : 1,
        }}
      >
        <rect
          x="-17"
          y="-12"
          width="34"
          height="24"
          rx="4"
          fill="#ffe678"
          stroke="#d67724"
          strokeWidth="2"
        />
        <path
          d="M-10 0H10"
          stroke="#a44a26"
          strokeDasharray="3 2"
          strokeWidth="6"
        />
      </g>
    </>
  );
}
function Route({ scene, beat }: { scene: string; beat: number }) {
  const broken = scene === "repair" && beat < 2,
    blocked = scene === "drop" && beat >= 2;
  return (
    <>
      <path
        d="M-76 132L0 73L70 132"
        stroke="#dce9da"
        strokeWidth="8"
        fill="none"
        strokeDasharray={broken ? "9 12" : undefined}
      />
      {[-75, 0, 70].map((x, i) => (
        <g
          key={x}
          transform={"translate(" + x + " " + (i === 1 ? 73 : 132) + ")"}
        >
          <rect
            x="-23"
            y="-22"
            width="46"
            height="44"
            rx="11"
            fill="#244057"
            stroke="#f7e9be"
            strokeWidth="4"
          />
          <circle
            r="9"
            fill={
              blocked && i === 1
                ? "#ff6a57"
                : !broken && beat > i && (!blocked || i < 2)
                  ? "#83f8ac"
                  : "#49728b"
            }
          />
        </g>
      ))}
      <Note
        x={broken ? -75 : blocked ? -29 : [-75, -39, 0, 70][beat]}
        y={broken ? 102 : blocked ? 92 : [101, 70, 40, 100][beat]}
      />
      {(blocked || broken) && (
        <g transform={broken ? "translate(-37 102)" : "translate(34 102)"}>
          <circle r="18" fill="#c93d36" />
          <path d="M-8 -8L8 8M-8 8L8 -8" stroke="white" strokeWidth="5" />
        </g>
      )}
    </>
  );
}
function Lights({ id, beat }: { id: string; beat: number }) {
  const score = id === "u01-08",
    single = ["u01-01", "u01-05", "u01-06"].includes(id);
  const lit = single
    ? id === "u01-01"
      ? beat >= 2
      : beat === 1 || beat === 2
    : false;
  return (
    <>
      <rect
        x="-84"
        y="52"
        width="155"
        height="109"
        rx="17"
        fill="#173951"
        stroke="#e4a045"
        strokeWidth="6"
      />
      {(single ? [0] : [0, 1, 2]).map((i) => {
        const on = single ? lit : score ? beat >= 2 && i !== 1 : beat > i;
        return (
          <g
            key={i}
            transform={"translate(" + (single ? -6 : i * 48 - 55) + " 95)"}
          >
            <circle
              className="move"
              r="47"
              fill="url(#light)"
              opacity={on ? 1 : 0}
            />
            <circle
              r={single ? 23 : 16}
              fill={on ? "#fff8ac" : "#487184"}
              stroke="#ffddb0"
              strokeWidth="3"
            />
            <text
              y="45"
              textAnchor="middle"
              fill="white"
              fontSize="18"
              fontWeight="bold"
            >
              {score ? [4, 2, 1][i] : Number(on)}
            </text>
          </g>
        );
      })}
      {score && beat === 3 && (
        <text
          x="-5"
          textAnchor="middle"
          y="43"
          fill="#153a4a"
          fontSize="23"
          fontWeight="bold"
        >
          4 + 1 = 5
        </text>
      )}
    </>
  );
}
function Mask({ beat }: { beat: number }) {
  return (
    <>
      <rect
        x="-87"
        y="59"
        width="160"
        height="99"
        rx="13"
        fill="#244059"
        stroke="#fff1c7"
        strokeWidth="5"
      />
      {[-53, -7, 39].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy="107"
          r="12"
          fill={i === 2 ? "#567488" : "#ffcf54"}
        />
      ))}
      <path
        className="move"
        style={{
          transform: "translateY(" + (beat < 2 ? -55 : 0) + "px)",
          opacity: beat ? 1 : 0,
        }}
        d="M-82 68H68V150H-82Z M-70 107a17 17 0 1 0 34 0a17 17 0 1 0 -34 0 M22 107a17 17 0 1 0 34 0a17 17 0 1 0 -34 0"
        fillRule="evenodd"
        fill="#b5634b"
      />
      <circle
        cx="-53"
        cy="107"
        r="36"
        fill="url(#light)"
        opacity={beat === 3 ? 1 : 0}
      />
    </>
  );
}
export function SceneObjects({
  mission: m,
  beat,
  roof,
}: {
  mission: Mission;
  beat: number;
  roof: string;
}) {
  const { scene, id } = m;
  if (hasTiles(id)) return <StoryTiles id={id} beat={beat} />;
  if (id === "u06-09")
    return (
      <>
        <path
          d="M-85 180L-61 46H51L78 180"
          fill="none"
          stroke="#6b5243"
          strokeWidth="10"
          strokeLinecap="round"
        />
        {[0, 1].map((i) => (
          <g key={i} transform={"translate(" + (i ? 24 : -34) + " 46)"}>
            <g
              className="move"
              style={{
                transform: i === 0 && beat === 3 ? "rotate(12deg)" : "none",
                opacity: i && beat >= 2 ? 0.38 : 1,
              }}
            >
              <path d="M-16 0V92M16 0V92" stroke="#4f4d44" strokeWidth="4" />
              <rect
                x="-23"
                y="90"
                width="46"
                height="11"
                rx="4"
                fill={i ? "#255ea5" : "#e42e27"}
              />
            </g>
          </g>
        ))}
        <text
          x="-35"
          y="118"
          fontSize="30"
          textAnchor="middle"
          fill="#172e36"
          fontWeight="bold"
        >
          {["?", "↓", "♥", "✓"][beat]}
        </text>
      </>
    );
  if (id === "u07-01" || id === "u13-05") {
    const phone = id === "u07-01";
    return (
      <>
        <rect x="-72" y="39" width="130" height="142" rx="24" fill="#283f53" />
        <rect x="-63" y="50" width="112" height="110" rx="15" fill="#fff7cf" />
        <circle cy="171" cx="-7" r="6" fill="#72d9ab" />
        <g key={beat} className="tile-value">
          {phone && beat < 2 ? (
            <path
              d="M-38 75l15 -6 10 17 -9 10Q-15 108 0 112L8 103L25 112L18 126Q-33 123 -38 75"
              fill={beat === 0 ? "#578490" : "#207a4f"}
            />
          ) : phone ? (
            <g>
              <rect
                x="-43"
                y="87"
                width="72"
                height="28"
                rx="12"
                fill="#ce8236"
              />
              <path d="M-45 96Q-3 41 31 96" fill="#ffcb75" />
              <circle cx="-8" cy="75" r="12" fill="#e94952" />
              <path
                d="M-17 66l9 4 10-5"
                stroke="#29875c"
                strokeWidth="7"
                fill="none"
              />
            </g>
          ) : (
            <g>
              <path d="M-24 90H12L-6 122Z" fill="#cc8739" />
              <circle
                cx="-6"
                cy={beat < 2 ? 79 : 91}
                r="20"
                fill="#f7868e"
                className="move"
              />
              {beat >= 2 && (
                <path
                  d="M15 72q-10-5 0-15M25 74q-10-5 0-15"
                  stroke="#cc6144"
                  fill="none"
                  strokeWidth="3"
                />
              )}
            </g>
          )}
          <text
            x="-7"
            y="145"
            fontSize="19"
            textAnchor="middle"
            fill="#183546"
            fontWeight="bold"
          >
            {
              (phone
                ? ["전화", "연결됨", "딸기빵?", "남았나요?"]
                : ["영업 중", "주문", "기계 점검", "기다려요"])[beat]
            }
          </text>
        </g>
      </>
    );
  }
  switch (scene) {
    case "gate":
    case "stop":
      return (
        <Gate beat={beat} open={scene === "gate" && beat === 3} roof={roof} />
      );
    case "clock":
      return (
        <g transform="translate(-7 104) scale(2.1)">
          <Dial
            hour={id === "u06-06" ? 10 : 0}
            turn={id === "u06-06" ? (beat ? 360 : 0) : beat * 90}
          />
          <circle cy="38" r="5" fill={beat === 3 ? "#ffdb43" : "#385361"} />
        </g>
      );
    case "route":
    case "drop":
    case "repair":
      return <Route scene={scene} beat={beat} />;
    case "switch":
      return <Lights id={id} beat={beat} />;
    case "shield":
      return <Mask beat={beat} />;
    case "mail":
      return (
        <>
          <rect x="-16" y="96" width="22" height="94" rx="6" fill="#73442e" />
          <rect x="-72" y="51" width="127" height="98" rx="28" fill="#e85a39" />
          <rect x="-60" y="83" width="103" height="12" rx="6" fill="#7c3028" />
          <Note x={[-119, -61, -7, -7][beat]} y={[142, 40, 70, 119][beat]} />
          <path
            className="move"
            d="M34 70V17H62V38H35"
            fill="#ffe277"
            stroke="#923832"
            strokeWidth="4"
            style={{
              transformOrigin: "34px 70px",
              transform: beat === 3 ? "none" : "rotate(90deg)",
            }}
          />
        </>
      );
    case "search":
    case "copy":
      return (
        <>
          {[0, 1].map((i) => (
            <g
              key={i}
              className="move"
              style={{
                transform:
                  "translate(" +
                  (-78 + i * (beat ? 77 : 0)) +
                  "px," +
                  (70 - i * 10) +
                  "px)",
                opacity: !beat && i ? 0 : 1,
              }}
            >
              <rect
                width="68"
                height="92"
                rx="7"
                fill="#fff5d5"
                stroke={i ? roof : "#284862"}
                strokeWidth="4"
              />
              {[20, 40, 60].map((y) => (
                <path
                  key={y}
                  d={"M10 " + y + "h47"}
                  strokeWidth="7"
                  stroke={
                    beat === 3 && i === 1 && y === 40 ? "#119b63" : "#b4a491"
                  }
                />
              ))}
            </g>
          ))}
          {scene === "search" ? (
            <g
              className="move"
              style={{
                transform:
                  "translate(" +
                  [-77, -46, 26, 35][beat] +
                  "px," +
                  [112, 92, 77, 100][beat] +
                  "px)",
              }}
            >
              <path d="M12 15L31 40" stroke="#14384e" strokeWidth="12" />
              <circle
                r="23"
                stroke="#14384e"
                strokeWidth="6"
                fill="#a5e9ff66"
              />
            </g>
          ) : (
            <path
              className="move"
              opacity={beat >= 2 ? 1 : 0}
              d="M-62 113l12 13 24-29"
              fill="none"
              stroke="#119b63"
              strokeWidth="7"
            />
          )}
        </>
      );
    case "music":
    case "screen":
      return (
        <>
          <path d="M-10 134V179M-51 179H32" stroke="#284056" strokeWidth="15" />
          <rect
            x="-96"
            y="42"
            width="172"
            height="109"
            rx="14"
            fill="#223b50"
          />
          <rect
            x="-86"
            y="52"
            width="152"
            height="88"
            rx="6"
            fill={beat ? roof : "#2c5063"}
          />
          {scene === "music" ? (
            <g
              className="move"
              style={{
                transform: "translateY(" + -beat * 13 + "px)",
                opacity: beat ? 1 : 0,
              }}
              fill="#ffeb87"
            >
              <path
                d="M-29 113V77L21 67V104"
                fill="none"
                stroke="#ffeb87"
                strokeWidth="9"
              />
              <ellipse cx="-36" cy="115" rx="13" ry="10" />
              <ellipse cx="14" cy="105" rx="13" ry="10" />
            </g>
          ) : (
            <path d="M-26 67L16 96L-26 122Z" fill="#fff8e3" />
          )}
          <path
            className="move"
            d="M-75 128h132"
            stroke="#fff4a8"
            strokeWidth="6"
            strokeDasharray="132"
            strokeDashoffset={132 - 44 * beat}
          />
        </>
      );
  }
  return null;
}
