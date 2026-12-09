// Style sampler: the same tiny story ("traffic arrives, the app scales 0 -> 3 -> 0") drawn in
// eight Lemo-Opuscar film styles, so Ajay can pick looks for the next videos.
// Each segment is SEG frames. Style names and numbers follow github.com/lemomo-ai/lemo-opuscar.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate, Easing } from "remotion";

export const SEG = 135; // 4.5 s at 30 fps
const INTRO = 75;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.inOut(Easing.cubic);
const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const HAND = '"Caveat", cursive';
const MONO = '"DejaVu Sans Mono", monospace';

const replicas = (t) => (t < 30 ? 0 : t < 42 ? 1 : t < 52 ? 2 : t < 95 ? 3 : t < 104 ? 2 : t < 113 ? 1 : 0);
const flowing = (t) => t >= 18 && t < 92;
const p = (t, a, b) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
// positions of request dots along a path 0..1
const dots = (t, n = 6, speed = 0.035) =>
  flowing(t) ? Array.from({ length: n }, (_, i) => ((t - 18) * speed + i / n) % 1) : [];
const lerp = (a, b, k) => a + (b - a) * k;

const Label = ({ num, name, uses, dark }) => {
  const t = useCurrentFrame();
  const o = interpolate(t, [4, 16, SEG - 12, SEG - 2], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 60, bottom: 50, opacity: o, fontFamily: FONT, display: "flex", gap: 18, alignItems: "center",
      background: dark ? "rgba(0,0,0,.55)" : "rgba(255,255,255,.85)", color: dark ? "#fff" : "#15232d", padding: "14px 26px", borderRadius: 14 }}>
      <div style={{ fontSize: 34, fontWeight: 800, color: "#e39b2d" }}>#{num}</div>
      <div style={{ fontSize: 40, fontWeight: 800 }}>{name}</div>
      <div style={{ fontSize: 28, opacity: 0.75 }}>{uses}</div>
    </div>
  );
};

/* 44 Blueprint: white line work on Prussian blue, drafting order, dimension line, one red stamp. */
const Blueprint = () => {
  const t = useCurrentFrame();
  const n = replicas(t);
  const draw = (a, b, len) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - p(t, a, b)) });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 40% 40%, #2A58A6, #18336B 75%)" }}>
      <svg width="1920" height="1080">
        <defs><pattern id="g" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#E7F0F9" strokeOpacity=".12" /></pattern></defs>
        <rect width="1920" height="1080" fill="url(#g)" />
        <g stroke="#E7F0F9" fill="none" strokeWidth="3">
          <line x1="200" y1="470" x2="1700" y2="470" strokeDasharray="30 10 6 10" strokeOpacity=".5" style={draw(0, 14, 1500)} />
          <rect x="220" y="390" width="260" height="160" style={draw(4, 18, 840)} />
          <rect x="860" y="330" width="380" height="280" style={draw(8, 24, 1320)} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={1380} y={300 + i * 120} width="220" height="90" strokeWidth="3"
              style={{ opacity: n > i ? 1 : 0.15, strokeDasharray: n > i ? "none" : "8 8" }} />
          ))}
          <line x1="480" y1="470" x2="860" y2="470" style={draw(10, 22, 380)} />
          <line x1="1240" y1="470" x2="1380" y2="470" style={draw(12, 24, 140)} />
          {/* dimension line */}
          <g opacity={p(t, 20, 30)}>
            <line x1="1640" y1="300" x2="1640" y2={300 + Math.max(n, 0.3) * 120 - 30} />
            <line x1="1620" y1="300" x2="1660" y2="300" />
          </g>
        </g>
        {dots(t).map((k, i) => <circle key={i} cx={lerp(480, 860, k)} cy="470" r="9" fill="#E7F0F9" />)}
        <g fill="#E7F0F9" fontFamily={MONO} fontSize="34">
          <text x="230" y="380" opacity={p(t, 10, 20)}>FIG. 1 · TRAFFIC</text>
          <text x="870" y="320" opacity={p(t, 14, 24)}>CONTAINER APP</text>
          {[0, 1, 2].map((i) => <text key={i} x="1395" y={355 + i * 120} fontSize="30" opacity={n > i ? 1 : 0.25}>REPLICA {i + 1}</text>)}
          <text x="1660" y="250" opacity={p(t, 20, 30)}>N = {n}</text>
          <text x="1300" y="960" fontSize="28" opacity={p(t, 6, 18)}>DRAWN BY CLOUDFUMES · REV. B</text>
        </g>
        <g opacity={p(t, 116, 122)} transform="translate(900 760) rotate(-8)">
          <rect x="0" y="0" width="520" height="110" rx="10" fill="none" stroke="#D2373C" strokeWidth="8" />
          <text x="260" y="75" textAnchor="middle" fill="#D2373C" fontFamily={FONT} fontWeight="800" fontSize="58">SCALED TO ZERO</text>
        </g>
      </svg>
      <Label num="44" name="Blueprint" uses="engineering · architecture" dark />
    </AbsoluteFill>
  );
};

/* 45 Isometric Infographic: floating board, three tones per face, one hue per role. */
const iso = (x, y, z = 0) => [960 + (x - y) * 0.866 * 70, 470 + (x + y) * 0.5 * 70 - z * 70];
const Cube = ({ x, y, h, c, k }) => {
  const [r, l, d] = c;
  const pts = (arr) => arr.map((a) => iso(...a).join(",")).join(" ");
  const z = h * k;
  return (
    <g opacity={k > 0 ? 1 : 0}>
      <polygon points={pts([[x, y + 1, 0], [x + 1, y + 1, 0], [x + 1, y + 1, z], [x, y + 1, z]])} fill={l} />
      <polygon points={pts([[x + 1, y, 0], [x + 1, y + 1, 0], [x + 1, y + 1, z], [x + 1, y, z]])} fill={d} />
      <polygon points={pts([[x, y, z], [x + 1, y, z], [x + 1, y + 1, z], [x, y + 1, z]])} fill={r} />
    </g>
  );
};
const IsoInfo = () => {
  const t = useCurrentFrame();
  const n = replicas(t);
  const board = [[-4, -3, 0], [5, -3, 0], [5, 4, 0], [-4, 4, 0]].map((a) => iso(...a).join(",")).join(" ");
  const sideL = [[-4, 4, 0], [5, 4, 0], [5, 4, -0.5], [-4, 4, -0.5]].map((a) => iso(...a).join(",")).join(" ");
  const sideR = [[5, -3, 0], [5, 4, 0], [5, 4, -0.5], [5, -3, -0.5]].map((a) => iso(...a).join(",")).join(" ");
  const grow = (i) => interpolate(t, [30 + i * 11, 38 + i * 11, 96 + (2 - i) * 9, 102 + (2 - i) * 9], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#F3EEE4" }}>
      <svg width="1920" height="1080">
        <g transform={`translate(0 ${interpolate(t, [0, 20], [60, 0], { ...clamp, easing: ease })})`} opacity={p(t, 0, 14)}>
          <ellipse cx="960" cy="820" rx="560" ry="80" fill="#231A2C" opacity=".12" />
          <polygon points={sideL} fill="#B9A98F" /><polygon points={sideR} fill="#9C8C74" />
          <polygon points={board} fill="#E9E2D3" />
          <Cube x={-3} y={0} h={1} k={1} c={["#9DC3E6", "#6F9CC7", "#557DA3"]} />
          <Cube x={0} y={0} h={1.6} k={1} c={["#F2B880", "#D98E4C", "#B8703A"]} />
          {[0, 1, 2].map((i) => <Cube key={i} x={3} y={-2 + i * 2} h={1} k={grow(i)} c={["#9ED9B4", "#5FB585", "#46946A"]} />)}
          {dots(t, 5).map((k, i) => { const [x, y] = iso(lerp(-2, 0, k), 0.5, 0.15); return <circle key={i} cx={x} cy={y} r="10" fill="#557DA3" />; })}
        </g>
        <g fontFamily={FONT} fill="#231A2C">
          <text x="250" y="200" fontSize="56" fontWeight="800" opacity={p(t, 8, 20)}>Requests → app → replicas</text>
          <text x="250" y="270" fontSize="40" opacity={p(t, 14, 26)}>Replicas running: <tspan fill="#46946A" fontWeight="800">{n}</tspan></text>
        </g>
      </svg>
      <Label num="45" name="Isometric Infographic" uses="process explainers" />
    </AbsoluteFill>
  );
};

/* 67 Dark Tech Keynote: black stage, one accent, the lone giant number. */
const Keynote = () => {
  const t = useCurrentFrame();
  const n = replicas(t);
  const sweep = interpolate(t, [0, 40], [-600, 2400], clamp);
  return (
    <AbsoluteFill style={{ background: "#050607", fontFamily: FONT, color: "#f2f4f5", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${sweep - 300}px, rgba(255,255,255,.06) ${sweep}px, transparent ${sweep + 300}px)` }} />
      <div style={{ fontSize: 44, opacity: p(t, 4, 16), letterSpacing: 2, color: "#8a9399" }}>Replicas, right now</div>
      <div style={{ fontSize: 420, fontWeight: 800, lineHeight: 1, color: n > 0 ? "#B7F34A" : "#f2f4f5", textShadow: n > 0 ? "0 0 60px rgba(183,243,74,.45)" : "none", transform: `scale(${0.9 + 0.1 * p(t, 0, 14)})` }}>{n}</div>
      <div style={{ display: "flex", gap: 24, marginTop: 30 }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 160, height: 6, borderRadius: 3, background: n > i ? "#B7F34A" : "#22272b" }} />)}
      </div>
      <div style={{ fontSize: 46, marginTop: 50, opacity: p(t, 112, 122) }}>Nothing running. Nothing to pay.</div>
      <Label num="67" name="Dark Tech Keynote" uses="launches · big numbers" dark />
    </AbsoluteFill>
  );
};

/* 69 Sci-fi Hologram HUD: one hue, hairlines, dot grid, brackets; accent only on locked values. */
const Hud = () => {
  const t = useCurrentFrame();
  const n = replicas(t);
  const H = "#5fd4ff";
  const scan = (t * 9) % 1080;
  const Bracket = ({ x, y, w, h }) => (
    <g stroke={H} strokeWidth="3" fill="none">
      <path d={`M${x} ${y + 30}V${y}H${x + 30}M${x + w - 30} ${y}H${x + w}V${y + 30}M${x + w} ${y + h - 30}V${y + h}H${x + w - 30}M${x + 30} ${y + h}H${x}V${y + h - 30}`} />
    </g>
  );
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #0b2433, #03090e 75%)" }}>
      <svg width="1920" height="1080">
        <defs><pattern id="d" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform={`translate(${-t * 0.6} 0)`}><circle cx="2" cy="2" r="2" fill={H} opacity=".18" /></pattern></defs>
        <rect width="1920" height="1080" fill="url(#d)" />
        <line x1="0" x2="1920" y1={scan} y2={scan} stroke={H} opacity=".15" />
        <g opacity={p(t, 0, 12)}>
          <Bracket x={760} y={360} w={400} h={260} />
          <rect x="800" y="400" width="320" height="180" fill={H} fillOpacity=".08" stroke={H} strokeOpacity=".6" />
          <text x="960" y="500" textAnchor="middle" fill={H} fontFamily={MONO} fontSize="36">hello-api</text>
          {[0, 1, 2].map((i) => {
            const on = n > i;
            return (
              <g key={i} opacity={on ? 1 : 0.2}>
                <circle cx={1450} cy={330 + i * 160} r="56" fill="none" stroke={on ? "#ffd166" : H} strokeWidth="3" strokeDasharray={on ? "none" : "6 8"} transform={`rotate(${t * 3} 1450 ${330 + i * 160})`} />
                <text x={1530} y={342 + i * 160} fill={on ? "#ffd166" : H} fontFamily={MONO} fontSize="32">R{i + 1} {on ? "ONLINE" : "IDLE"}</text>
                <line x1="1160" y1="490" x2="1394" y2={330 + i * 160} stroke={H} strokeOpacity=".4" />
              </g>
            );
          })}
          {dots(t, 6, 0.04).map((k, i) => <rect key={i} x={lerp(240, 800, k)} y={486} width="18" height="8" fill={H} />)}
          <text x="240" y="440" fill={H} fontFamily={MONO} fontSize="32">INBOUND REQ/S {flowing(t) ? 180 + ((t * 7) % 40) : 0}</text>
        </g>
        <g fontFamily={MONO} fill={H} fontSize="30" opacity=".8">
          <text x="80" y="100">CLOUDFUMES // SCALE MONITOR</text>
          <text x="1500" y="100">T+{(t / 30).toFixed(1)}s</text>
          <text x="760" y="680" fill={n === 3 ? "#ffd166" : H} fontSize="40">REPLICAS LOCKED: {n}</text>
        </g>
      </svg>
      <Label num="69" name="Sci-fi Hologram HUD" uses="spec walkthroughs" dark />
    </AbsoluteFill>
  );
};

/* 15 Whiteboard Explainer: marker strokes drawn in order, three marker colours, one accent. */
const Whiteboard = () => {
  const t = useCurrentFrame();
  const n = replicas(t);
  const ink = "#23262c", blue = "#2a5cb3", acc = "#d97757";
  const d = (a, b, len) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - p(t, a, b)) });
  return (
    <AbsoluteFill style={{ background: "#fbfbf8" }}>
      <svg width="1920" height="1080">
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7">
          <path d="M300 420 q-10 90 6 170 q120 8 230 -4 q10 -90 -4 -170 q-120 -6 -232 4z" stroke={ink} style={d(0, 14, 900)} />
          <path d="M860 360 q-8 140 4 280 q170 10 330 -6 q8 -140 -6 -280 q-160 -8 -328 6z" stroke={ink} style={d(6, 22, 1300)} />
          <path d="M540 500 C640 480, 760 520, 858 500" stroke={blue} style={d(14, 24, 340)} />
          <path d="M840 488 l22 12 -24 12" stroke={blue} style={d(22, 26, 70)} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={1480} cy={340 + i * 150} r="58" stroke={n > i ? acc : "#c9c9c4"} strokeDasharray={n > i ? "none" : "10 14"} />
          ))}
          <path d="M1190 500 L1410 340 M1190 500 L1410 490 M1190 500 L1410 640" stroke={blue} strokeWidth="4" style={d(24, 34, 700)} />
        </g>
        <g fontFamily={HAND} fontWeight="700" fill={ink}>
          <text x="330" y="520" fontSize="56" opacity={p(t, 10, 16)}>users</text>
          <text x="930" y="520" fontSize="64" opacity={p(t, 18, 26)}>your app</text>
          <text x="1560" y="190" fontSize="60" fill={acc} opacity={p(t, 28, 34)}>replicas = {n}</text>
          <text x="760" y="860" fontSize="70" fill={acc} opacity={p(t, 114, 122)}>quiet → scales to zero!</text>
        </g>
        {dots(t, 4).map((k, i) => <circle key={i} cx={lerp(560, 840, k)} cy={500 - Math.sin(k * Math.PI) * 14} r="10" fill={blue} />)}
      </svg>
      <Label num="15" name="Whiteboard Explainer" uses="explainers · courses" />
    </AbsoluteFill>
  );
};

/* 73 Circuit Board: green mask, gold traces, amber current is the only saturated colour. */
const Circuit = () => {
  const t = useCurrentFrame();
  const n = replicas(t);
  const paths = [
    "M200 540 H700 L760 480 H1050",
    "M1250 520 H1380 L1460 440 V330 H1600",
    "M1250 540 H1600",
    "M1250 560 H1380 L1460 640 V750 H1600",
  ];
  return (
    <AbsoluteFill style={{ background: "#05190F" }}>
      <svg width="1920" height="1080">
        <rect x="80" y="120" width="1760" height="840" rx="24" fill="#1C6A44" opacity=".55" />
        <g fill="none" strokeLinecap="round">
          {paths.map((d, i) => <path key={i} d={d} stroke="#4AA977" strokeWidth="22" />)}
          {paths.map((d, i) => <path key={"g" + i} d={d} stroke="#D9B25B" strokeWidth="12" />)}
          {/* current pulses */}
          {flowing(t) && <path d={paths[0]} stroke="rgb(255,190,84)" strokeWidth="12" strokeDasharray="40 120" strokeDashoffset={-t * 14} style={{ filter: "drop-shadow(0 0 10px rgb(255,190,84))" }} />}
          {[1, 2, 3].map((i) => n >= i && <path key={"c" + i} d={paths[i]} stroke="rgb(255,190,84)" strokeWidth="12" strokeDasharray="40 120" strokeDashoffset={-t * 14} style={{ filter: "drop-shadow(0 0 10px rgb(255,190,84))" }} />)}
        </g>
        <rect x="1050" y="430" width="200" height="220" rx="10" fill="#0b0f0d" stroke="#D9B25B" strokeWidth="4" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="1600" y={[280, 490, 700][i]} width="160" height="100" rx="8" fill="#0b0f0d" stroke="#D9B25B" strokeWidth="4" />
            <circle cx="1740" cy={[300, 510, 720][i]} r="10" fill={n > i ? "rgb(255,190,84)" : "#3a3a2a"} style={{ filter: n > i ? "drop-shadow(0 0 12px rgb(255,190,84))" : "none" }} />
          </g>
        ))}
        <g fill="#F2EEE1" fontFamily={MONO} fontSize="34" letterSpacing="3">
          <text x="200" y="500">IN · REQUESTS</text>
          <text x="1070" y="420">APP</text>
          <text x="1590" y="250">REPLICAS {n}/3</text>
        </g>
      </svg>
      <Label num="73" name="Circuit Board" uses="systems · data flow" dark />
    </AbsoluteFill>
  );
};

/* 62 CRT ASCII Terminal: amber phosphor, everything is glyphs on a character grid, scanlines. */
const Crt = () => {
  const t = useCurrentFrame();
  const n = replicas(t);
  const log = [
    [6, "$ watch az containerapp replica list"],
    [20, "> inbound traffic detected"],
    [30, "> scale 0 -> 1"],
    [44, "> scale 1 -> 2"],
    [54, "> scale 2 -> 3"],
    [96, "> traffic stopped, cool-down"],
    [116, "> scale 1 -> 0   [idle, $0]"],
  ].filter(([at]) => t >= at);
  const bar = (i) => (n > i ? "[#######]" : "[.......]");
  const lines = [
    "+------------+        +------------+",
    `|  REQUESTS  | ${flowing(t) ? ">>>".slice(0, 1 + (t % 3)).padEnd(3, " ") + "-".repeat(4) : "-------"}> |  HELLO-API |`,
    "+------------+        +------------+",
    "",
    `  replicas: ${bar(0)} ${bar(1)} ${bar(2)}   n=${n}`,
    "",
    ...log.map(([, s]) => s),
  ];
  return (
    <AbsoluteFill style={{ background: "#0a0603", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 1700, height: 900, borderRadius: 60, background: "radial-gradient(circle, #1d1006, #090502 80%)", boxShadow: "inset 0 0 120px rgba(0,0,0,.9)", padding: "90px 110px", fontFamily: MONO, fontSize: 40, lineHeight: 1.45, color: "#ffb347", textShadow: "0 0 8px rgba(255,170,60,.8)", whiteSpace: "pre", overflow: "hidden", position: "relative" }}>
        {lines.join("\n")}{Math.floor(t / 10) % 2 ? "█" : ""}
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 2px, transparent 2px 5px)" }} />
      </div>
      <Label num="62" name="CRT ASCII Terminal" uses="developer tools" dark />
    </AbsoluteFill>
  );
};

/* 97 Transit Map: 45/90 degree lines, stops as replicas, requests as trains. */
const Transit = () => {
  const t = useCurrentFrame();
  const n = replicas(t);
  const cols = ["#E4572E", "#2E86AB", "#3BB273"];
  const lines = ["M260 540 H860 L1060 340 H1600", "M260 540 H1600", "M260 540 H860 L1060 740 H1600"];
  const draw = (i) => ({ strokeDasharray: 1600, strokeDashoffset: 1600 * (1 - p(t, 26 + i * 10, 46 + i * 10)) * (n > i || t < 95 ? 1 : 1) });
  return (
    <AbsoluteFill style={{ background: "#F5F1E8" }}>
      <svg width="1920" height="1080">
        <g fill="none" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round">
          {lines.map((d, i) => <path key={i} d={d} stroke={cols[i]} opacity={n > i ? 1 : 0.18} style={draw(i)} />)}
        </g>
        <circle cx="260" cy="540" r="34" fill="#fff" stroke="#1d1d1b" strokeWidth="10" />
        <circle cx="860" cy="540" r="34" fill="#fff" stroke="#1d1d1b" strokeWidth="10" />
        {[340, 540, 740].map((y, i) => <circle key={i} cx="1600" cy={y} r="30" fill="#fff" stroke={cols[i]} strokeWidth="10" opacity={n > i ? 1 : 0.25} />)}
        {dots(t, 3, 0.03).map((k, i) => <rect key={i} x={lerp(260, 820, k) - 24} y="526" width="48" height="28" rx="14" fill="#fff" stroke="#1d1d1b" strokeWidth="4" />)}
        <g fontFamily={FONT} fontSize="40" fontWeight="700" fill="#1d1d1b">
          <text x="200" y="620">Users</text>
          <text x="800" y="620">Ingress</text>
          {["Replica 1", "Replica 2", "Replica 3"].map((s, i) => <text key={i} x="1650" y={[352, 552, 752][i]} opacity={n > i ? 1 : 0.3}>{s}</text>)}
          <text x="200" y="220" fontSize="56" fontWeight="800">Lines open with traffic, close when it's quiet</text>
        </g>
      </svg>
      <Label num="97" name="Transit Map" uses="networks · routing" />
    </AbsoluteFill>
  );
};

const Intro = () => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#15232d", color: "#fff", fontFamily: FONT, justifyContent: "center", padding: "0 160px" }}>
      <div style={{ fontSize: 44, color: "#e39b2d", fontWeight: 700, opacity: p(t, 0, 12) }}>CloudFumes · style sampler</div>
      <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.05, marginTop: 18, opacity: p(t, 6, 20) }}>One story, eight looks</div>
      <div style={{ fontSize: 48, marginTop: 30, opacity: p(t, 14, 28), color: "rgba(255,255,255,.8)" }}>Traffic arrives, the app scales 0 → 3 → 0</div>
    </AbsoluteFill>
  );
};

export const STYLES = [Blueprint, IsoInfo, Keynote, Hud, Whiteboard, Circuit, Crt, Transit];
export const SAMPLER_FRAMES = INTRO + STYLES.length * SEG;
export const Sampler = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={INTRO}><Intro /></Sequence>
    {STYLES.map((S, i) => <Sequence key={i} from={INTRO + i * SEG} durationInFrames={SEG}><S /></Sequence>)}
  </AbsoluteFill>
);
