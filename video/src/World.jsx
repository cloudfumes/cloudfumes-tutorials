// Two illustrated looks that sit next to the Explainer shots in one video.
//   xstory   "Story World": flat illustrated scenes with a cast (Meera, shoppers, a kitchen crew), night/room/kitchen sets.
//   xdiagram "One Diagram": one big diagram on paper, drawn piece by piece, with a camera that moves around it.
// Both read the same spec: els = [{id, k: kind, x, y, s, ...props}], initial = [ids],
// and line cues: show: [ids], set: {id: {prop: value}} (x, y, s, value animate), cam: {x, y, z}.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, staticFile } from "remotion";

const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const HAND = '"Caveat", cursive';
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const p = (f, a, b) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

const PAL = {
  orange: "#f97316", teal: "#14b8a6", blue: "#3b82f6", purple: "#8b5cf6", red: "#ef4444", green: "#22c55e",
  yellow: "#facc15", grey: "#94a3b8", white: "#ffffff", pink: "#f472b6", brown: "#a16207", navy: "#1e3a8a",
};
const c = (k) => PAL[k] || k || PAL.blue;
const INK = "#111827";

const Theme = React.createContext({ paper: false, label: "#fff" });

/* ---------- timing helpers ---------- */
const shownAt = (s, id) => {
  if ((s.initial || []).includes(id)) return 0;
  for (const q of s.cues || []) if ((q.show || []).includes(id)) return q.at;
  return null;
};
const NUM = ["x", "y", "s", "value", "rot", "op", "x2", "y2"];
function propsAt(s, el, f) {
  let cur = { ...el }, prev = null, changed = 0;
  for (const q of s.cues || []) {
    const patch = q.set && q.set[el.id];
    if (patch && f >= q.at) { prev = { ...cur }; cur = { ...cur, ...patch }; changed = q.at; }
  }
  if (prev) {
    const t = p(f - changed, 0, 18);
    for (const k of NUM) if (typeof cur[k] === "number" && typeof prev[k] === "number") cur[k] = prev[k] + (cur[k] - prev[k]) * t;
    cur._since = f - changed;
  }
  return cur;
}
function camAt(s, f) {
  let cur = s.cam || { x: 960, y: 540, z: 1 }, prev = cur, at = 0;
  for (const q of s.cues || []) if (q.cam && f >= q.at) { prev = cur; cur = { x: 960, y: 540, z: 1, ...q.cam }; at = q.at; }
  const t = p(f - at, 0, 32);
  return { x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t, z: prev.z + (cur.z - prev.z) * t };
}

/* ---------- shared bits ---------- */
const Label = ({ t, y = 0, size = 30, color }) => {
  const th = React.useContext(Theme);
  if (!t) return null;
  const w = String(t).length * size * 0.56 + 30;
  return (
    <g transform={`translate(0 ${y})`}>
      {th.paper ? null : <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.35} rx={size * 0.4} fill="rgba(10,15,30,.72)" />}
      <text x={0} y={size * 0.12} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize={size} fill={color || th.label}>{t}</text>
    </g>
  );
};
const Wrap = ({ text, width, size, lh = 1.2, ...rest }) => {
  // naive word wrap for SVG text
  const words = String(text).split(" "); const lines = []; let line = "";
  const max = Math.max(4, Math.floor(width / (size * 0.52)));
  for (const w of words) { if ((line + " " + w).trim().length > max) { lines.push(line.trim()); line = w; } else line += " " + w; }
  if (line.trim()) lines.push(line.trim());
  const off = -((lines.length - 1) * size * lh) / 2;
  return <text {...rest} fontSize={size}>{lines.map((l, i) => <tspan key={i} x={rest.x || 0} y={(rest.y || 0) + off + i * size * lh + size * 0.35}>{l}</tspan>)}</text>;
};

/* ---------- illustration kinds (all drawn around 0,0) ---------- */
const Person = ({ e, f }) => {
  const body = c(e.color || "blue"), skin = e.skin || "#e0ac69", hair = e.hair || "#2b1d14";
  const bob = Math.sin((f + (e.seed || 0) * 13) / 18) * 2.5;
  const mood = e.mood || "neutral";
  const eyeY = -72;
  return (
    <g transform={`translate(0 ${bob})`}>
      {/* legs */}
      <rect x={-30} y={80} width={24} height={60} rx={10} fill="#1f2937" stroke={INK} strokeWidth="4" />
      <rect x={6} y={80} width={24} height={60} rx={10} fill="#1f2937" stroke={INK} strokeWidth="4" />
      {/* body */}
      <path d="M-50 90 Q-52 -4 0 -12 Q52 -4 50 90 Z" fill={body} stroke={INK} strokeWidth="4" />
      {/* arms */}
      {e.prop === "laptop" ? (
        <g>
          <path d="M-46 30 Q-30 60 -10 58" stroke={body} strokeWidth="18" fill="none" strokeLinecap="round" />
          <path d="M46 30 Q30 60 10 58" stroke={body} strokeWidth="18" fill="none" strokeLinecap="round" />
          <g transform="translate(0 66)"><rect x={-58} y={-40} width={116} height={70} rx={8} fill="#cbd5e1" stroke={INK} strokeWidth="4" transform="skewX(-8)" /><rect x={-70} y={28} width={140} height={12} rx={5} fill="#94a3b8" stroke={INK} strokeWidth="4" /><circle cx={0} cy={-6} r={8} fill="#fff" opacity=".8" /></g>
        </g>
      ) : e.prop === "phone" ? (
        <g><path d="M-46 30 Q-50 70 -46 90" stroke={body} strokeWidth="18" fill="none" strokeLinecap="round" /><path d="M46 30 Q40 10 24 -4" stroke={body} strokeWidth="18" fill="none" strokeLinecap="round" /><rect x={14} y={-40} width={26} height={44} rx={6} fill="#111827" stroke={INK} strokeWidth="3" /></g>
      ) : e.prop === "note" ? (
        <g><path d="M-46 30 Q-50 70 -46 90" stroke={body} strokeWidth="18" fill="none" strokeLinecap="round" /><path d="M46 30 Q66 20 78 0" stroke={body} strokeWidth="18" fill="none" strokeLinecap="round" /><rect x={62} y={-46} width={56} height={46} rx={4} fill="#fde68a" stroke={INK} strokeWidth="3" transform="rotate(8 90 -23)" /></g>
      ) : (
        <g><path d="M-46 30 Q-56 70 -48 92" stroke={body} strokeWidth="18" fill="none" strokeLinecap="round" /><path d="M46 30 Q56 70 48 92" stroke={body} strokeWidth="18" fill="none" strokeLinecap="round" /></g>
      )}
      {/* head */}
      <circle cx={0} cy={-62} r={44} fill={skin} stroke={INK} strokeWidth="4" />
      {e.hairStyle === "long" ? <path d="M-46 -60 Q-50 -112 0 -110 Q50 -112 46 -60 L46 -20 Q36 -50 30 -86 Q0 -70 -30 -86 Q-36 -50 -46 -20 Z" fill={hair} stroke={INK} strokeWidth="4" />
        : e.hairStyle === "bun" ? <g><circle cx={0} cy={-114} r={18} fill={hair} stroke={INK} strokeWidth="4" /><path d="M-44 -66 Q-46 -108 0 -106 Q46 -108 44 -66 Q24 -88 -44 -66 Z" fill={hair} stroke={INK} strokeWidth="4" /></g>
        : e.prop === "chef" ? <g><rect x={-34} y={-130} width={68} height={34} fill="#fff" stroke={INK} strokeWidth="4" /><circle cx={-22} cy={-132} r={18} fill="#fff" stroke={INK} strokeWidth="4" /><circle cx={0} cy={-140} r={20} fill="#fff" stroke={INK} strokeWidth="4" /><circle cx={22} cy={-132} r={18} fill="#fff" stroke={INK} strokeWidth="4" /></g>
        : <path d="M-44 -66 Q-46 -112 0 -108 Q46 -112 44 -66 Q20 -92 -10 -84 Q-30 -80 -44 -66 Z" fill={hair} stroke={INK} strokeWidth="4" />}
      {/* face */}
      {mood === "sleep" ? <g stroke={INK} strokeWidth="4" strokeLinecap="round"><path d={`M-24 ${eyeY + 4} q8 6 16 0`} fill="none" /><path d={`M8 ${eyeY + 4} q8 6 16 0`} fill="none" /></g>
        : <g fill={INK}><circle cx={-16} cy={eyeY} r={mood === "shock" ? 7 : 5} /><circle cx={16} cy={eyeY} r={mood === "shock" ? 7 : 5} /></g>}
      {mood === "happy" || mood === "sleep" ? <path d="M-14 -44 Q0 -32 14 -44" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        : mood === "worried" ? <g><path d="M-14 -38 Q0 -48 14 -38" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M-28 -88 l14 4 M28 -88 l-14 4" stroke={INK} strokeWidth="4" strokeLinecap="round" /></g>
        : mood === "shock" ? <ellipse cx={0} cy={-40} rx={9} ry={11} fill={INK} />
        : <path d="M-12 -42 L12 -42" stroke={INK} strokeWidth="4" strokeLinecap="round" />}
      {mood === "worried" ? <path d="M40 -96 q6 12 0 18 q-6 -6 0 -18" fill="#7dd3fc" stroke={INK} strokeWidth="2" /> : null}
      {mood === "sleep" ? [0, 1, 2].map((i) => { const t = ((f / 40) + i / 3) % 1; return <text key={i} x={50 + t * 50} y={-110 - t * 70} fontFamily={HAND} fontWeight="700" fontSize={30 + t * 20} fill="#e2e8f0" opacity={1 - t}>z</text>; }) : null}
      <Label t={e.label} y={180} size={30} />
    </g>
  );
};

const Crowd = ({ e, f }) => {
  const cols = ["blue", "pink", "green", "purple", "yellow", "teal", "orange", "red"];
  const n = e.n || 5;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${(i - (n - 1) / 2) * 70} ${(i % 2) * 26}) scale(.5)`}>
          <Person e={{ color: cols[(i + (e.seed || 0)) % cols.length], hair: i % 3 ? "#2b1d14" : "#6b4423", hairStyle: i % 2 ? "long" : "short", skin: ["#e0ac69", "#c68642", "#8d5524", "#f1c27d"][i % 4], mood: e.mood || "happy", prop: e.phones ? "phone" : null, seed: i }} f={f} />
        </g>
      ))}
      <Label t={e.label} y={140} size={28} />
    </g>
  );
};

const Server = ({ e, f }) => {
  const st = e.state || "ok";
  const dead = st === "dead";
  const blink = (i) => (Math.floor((f + i * 7) / (st === "hot" ? 4 : 14)) % 2 === 0);
  return (
    <g>
      {st === "hot" ? [0, 1, 2].map((i) => { const t = ((f / 30) + i / 3) % 1; return <path key={i} d={`M${-40 + i * 40} ${-120 - t * 60} q10 -15 0 -30 q-10 -15 0 -30`} stroke="#f97316" strokeWidth="5" fill="none" opacity={1 - t} />; }) : null}
      <rect x={-80} y={-110} width={160} height={220} rx={14} fill={dead ? "#374151" : "#475569"} stroke={INK} strokeWidth="5" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={-62} y={-92 + i * 50} width={124} height={36} rx={6} fill={dead ? "#1f2937" : "#334155"} stroke={INK} strokeWidth="3" />
          <circle cx={-44} cy={-74 + i * 50} r={6} fill={dead ? "#4b5563" : st === "hot" ? (blink(i) ? "#ef4444" : "#7f1d1d") : (blink(i) ? "#22c55e" : "#14532d")} />
          <rect x={-28} y={-77 + i * 50} width={70} height={6} rx={3} fill={dead ? "#374151" : "#64748b"} />
        </g>
      ))}
      {dead ? <g><path d="M-36 -36 L36 36 M36 -36 L-36 36" stroke="#ef4444" strokeWidth="14" strokeLinecap="round" /><path d="M-36 -36 L36 36 M36 -36 L-36 36" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity=".3" /></g> : null}
      <Label t={e.label} y={160} size={30} />
    </g>
  );
};

const Phone = ({ e }) => {
  const err = e.state === "error";
  if (e.state === "brb") return (
    <g>
      <rect x={-75} y={-140} width={150} height={280} rx={24} fill="#111827" stroke={INK} strokeWidth="5" />
      <rect x={-64} y={-122} width={128} height={244} rx={12} fill="#fef3c7" />
      <text x={0} y={-30} textAnchor="middle" fontFamily={HAND} fontWeight="700" fontSize="30" fill="#92400e">We'll be</text>
      <text x={0} y={8} textAnchor="middle" fontFamily={HAND} fontWeight="700" fontSize="30" fill="#92400e">right back</text>
      <path d="M-30 50 q30 -24 60 0" stroke="#92400e" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Label t={e.label} y={190} size={28} />
    </g>
  );
  return (
    <g>
      <rect x={-75} y={-140} width={150} height={280} rx={24} fill="#111827" stroke={INK} strokeWidth="5" />
      <rect x={-64} y={-122} width={128} height={244} rx={12} fill={err ? "#f1f5f9" : "#fff7ed"} />
      {err ? (
        <g><circle cx={0} cy={-20} r={34} fill="#ef4444" /><text x={0} y={-6} textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="46" fill="#fff">!</text>
          <text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="17" fill="#334155">{(e.msg || ["Can't reach", "Kartly"])[0]}</text>
          <text x={0} y={68} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="17" fill="#334155">{(e.msg || ["Can't reach", "Kartly"])[1]}</text></g>
      ) : (
        <g><rect x={-64} y={-122} width={128} height={36} rx={10} fill="#f97316" /><text x={0} y={-97} textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="20" fill="#fff">Kartly</text>
          <rect x={-52} y={-74} width={104} height={30} rx={8} fill="#ef4444" /><text x={0} y={-53} textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="18" fill="#fff">SALE</text>
          {[0, 1].map((r) => [0, 1].map((k) => <rect key={`${r}${k}`} x={-52 + k * 56} y={-34 + r * 74} width={48} height={64} rx={8} fill={["#fde68a", "#bfdbfe", "#bbf7d0", "#fbcfe8"][r * 2 + k]} stroke="#e2e8f0" />))}</g>
      )}
      <Label t={e.label} y={190} size={28} />
    </g>
  );
};

const Laptop = ({ e, f }) => {
  const scr = e.screen || "code";
  return (
    <g>
      <rect x={-130} y={-90} width={260} height={170} rx={12} fill="#cbd5e1" stroke={INK} strokeWidth="5" />
      <rect x={-114} y={-76} width={228} height={142} rx={6} fill={scr === "err" ? "#450a0a" : "#0f172a"} />
      {scr === "code" ? [0, 1, 2, 3, 4].map((i) => <rect key={i} x={-100 + (i % 2) * 20} y={-62 + i * 24} width={[120, 90, 150, 70, 110][i]} height={10} rx={5} fill={["#f97316", "#14b8a6", "#93c5fd", "#c4b5fd", "#14b8a6"][i]} />) : null}
      {scr === "ok" ? <g><circle cx={0} cy={-6} r={40} fill="#22c55e" /><path d="M-18 -6 l12 14 l26 -28" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g> : null}
      {scr === "err" ? <g><circle cx={0} cy={-6} r={40} fill="#ef4444" /><path d="M-16 -22 l32 32 M16 -22 l-32 32" stroke="#fff" strokeWidth="10" strokeLinecap="round" /></g> : null}
      <path d="M-160 80 L160 80 L140 108 L-140 108 Z" fill="#94a3b8" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <Label t={e.label} y={160} size={30} />
    </g>
  );
};

const Meter = ({ e }) => {
  const w = e.w || 260, v = Math.max(0, Math.min(100, e.value ?? 30));
  const col = v < 50 ? "#22c55e" : v < 80 ? "#facc15" : "#ef4444";
  return (
    <g>
      <rect x={-w / 2} y={-16} width={w} height={32} rx={16} fill="#1f2937" stroke={INK} strokeWidth="4" />
      <rect x={-w / 2 + 5} y={-11} width={(w - 10) * v / 100} height={22} rx={11} fill={col} />
      <Label t={e.label} y={58} size={26} />
    </g>
  );
};

const Clock = ({ e }) => { const w = Math.max(220, String(e.t).length * 40 + 50); return (
  <g>
    <rect x={-w / 2} y={-50} width={w} height={100} rx={18} fill="#0b1020" stroke={INK} strokeWidth="5" />
    <text x={0} y={22} textAnchor="middle" fontFamily={MONO} fontWeight="700" fontSize="62" fill={c(e.color || "red")}>{e.t}</text>
  </g>
); };

const Block = ({ e }) => {
  const th = React.useContext(Theme);
  const w = e.w || 300, h = e.h || 110, col = c(e.c || "blue");
  const solid = e.fill === "solid", dash = e.fill === "dash";
  const tc = solid ? "#fff" : th.paper ? INK : "#fff";
  return (
    <g>
      <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} rx={18} fill={INK} opacity={dash ? 0 : 0.85} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={solid ? col : dash ? "transparent" : th.paper ? "#fff" : "#1e293b"} stroke={dash ? col : INK} strokeWidth={dash ? 5 : 5} strokeDasharray={dash ? "18 12" : ""} />
      {!solid && !dash ? <rect x={-w / 2} y={-h / 2} width={14} height={h} rx={7} fill={col} /> : null}
      {e.t ? <Wrap text={e.t} width={w - 40} size={e.size || 40} x={0} y={e.sub ? -14 : 0} textAnchor="middle" fontFamily={FONT} fontWeight="800" fill={dash ? col : tc} /> : null}
      {e.sub ? <text x={0} y={h / 2 - 22} textAnchor="middle" fontFamily={FONT} fontSize={e.subSize || 26} fill={solid ? "rgba(255,255,255,.85)" : th.paper ? "#475569" : "#cbd5e1"}>{e.sub}</text> : null}
      {e.label ? <Label t={e.label} y={h / 2 + 46} size={28} /> : null}
    </g>
  );
};

const Chip = ({ e }) => {
  const col = c(e.c || "teal"), size = e.size || 32;
  const w = String(e.t).length * size * 0.6 + 50;
  return (
    <g>
      <rect x={-w / 2 + 4} y={-size + 4} width={w} height={size * 1.8} rx={size * 0.9} fill={INK} />
      <rect x={-w / 2} y={-size} width={w} height={size * 1.8} rx={size * 0.9} fill={col} stroke={INK} strokeWidth="4" />
      <text x={0} y={size * 0.32} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize={size} fill={e.c === "yellow" || e.c === "white" ? INK : "#fff"}>{e.t}</text>
    </g>
  );
};

const Container = ({ e }) => {
  const w = e.w || 520, h = e.h || 260, col = c(e.c || "orange");
  const items = e.items || [];
  return (
    <g>
      <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={10} fill={INK} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={col} stroke={INK} strokeWidth="5" />
      {Array.from({ length: Math.floor(w / 34) }, (_, i) => <line key={i} x1={-w / 2 + 20 + i * 34} y1={-h / 2 + 14} x2={-w / 2 + 20 + i * 34} y2={h / 2 - 14} stroke="rgba(0,0,0,.18)" strokeWidth="6" />)}
      <rect x={-w / 2} y={-h / 2} width={w} height={20} fill="rgba(0,0,0,.15)" />
      {e.t ? <text x={0} y={-h / 2 + 62} textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="40" fill="#fff" stroke={INK} strokeWidth="1.5">{e.t}</text> : null}
      {items.map((it, i) => {
        const cols = items.length > 2 ? 2 : items.length; const r = Math.floor(i / cols), k = i % cols;
        const cw = (w - 60) / cols; const cx = -w / 2 + 30 + cw * k + cw / 2; const cy = (e.t ? -h / 2 + 120 : -h / 2 + 70) + r * 76;
        const tw = Math.min(cw - 16, String(it.t).length * 19 + 40);
        return <g key={i}><rect x={cx - tw / 2} y={cy - 28} width={tw} height={56} rx={28} fill="#fff" stroke={INK} strokeWidth="4" /><text x={cx} y={cy + 11} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="30" fill={c(it.c || "navy")}>{it.t}</text></g>;
      })}
      <Label t={e.label} y={h / 2 + 50} size={30} />
    </g>
  );
};

const Cargo = ({ e }) => {
  const kind = e.kind || "sack";
  return (
    <g>
      {kind === "sack" ? <path d="M-40 50 Q-56 -10 -26 -40 L-16 -56 L16 -56 L26 -40 Q56 -10 40 50 Z" fill="#d6b88a" stroke={INK} strokeWidth="5" /> : null}
      {kind === "barrel" ? <g><rect x={-36} y={-52} width={72} height={104} rx={20} fill="#a16207" stroke={INK} strokeWidth="5" /><line x1={-36} y1={-20} x2={36} y2={-20} stroke={INK} strokeWidth="5" /><line x1={-36} y1={20} x2={36} y2={20} stroke={INK} strokeWidth="5" /></g> : null}
      {kind === "crate" ? <g><rect x={-46} y={-46} width={92} height={92} rx={6} fill="#ca8a04" stroke={INK} strokeWidth="5" /><path d="M-46 -46 L46 46 M46 -46 L-46 46" stroke={INK} strokeWidth="4" /></g> : null}
      {kind === "box" ? <g><rect x={-50} y={-36} width={100} height={72} rx={6} fill="#e7c48d" stroke={INK} strokeWidth="5" /><line x1={-50} y1={-10} x2={50} y2={-10} stroke={INK} strokeWidth="3" /></g> : null}
    </g>
  );
};

const Ship = ({ e, f }) => {
  const w = e.w || 700; const rock = Math.sin(f / 24) * 1.5;
  return (
    <g transform={`rotate(${rock})`}>
      <path d={`M${-w / 2} -20 L${w / 2} -20 L${w / 2 - 60} 70 L${-w / 2 + 40} 70 Z`} fill="#1e3a8a" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <rect x={w / 2 - 150} y={-110} width={90} height={90} rx={8} fill="#f1f5f9" stroke={INK} strokeWidth="5" />
      <rect x={-w / 2} y={-26} width={w} height={14} fill="#ef4444" stroke={INK} strokeWidth="3" />
    </g>
  );
};

const Crane = () => (
  <g>
    <rect x={-20} y={-260} width={40} height={300} fill="#facc15" stroke={INK} strokeWidth="5" />
    <rect x={-20} y={-270} width={320} height={34} fill="#facc15" stroke={INK} strokeWidth="5" />
    <line x1={240} y1={-236} x2={240} y2={-140} stroke={INK} strokeWidth="4" />
    <path d="M226 -140 h28 v14 h-28 z" fill="#475569" stroke={INK} strokeWidth="3" />
  </g>
);

const star = (r1, r2) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? r2 : r1; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(" ");
const Cutter = ({ e }) => (
  <g>
    <polygon points={star(100, 46)} fill="none" stroke={INK} strokeWidth="22" strokeLinejoin="round" />
    <polygon points={star(100, 46)} fill="none" stroke="#cbd5e1" strokeWidth="12" strokeLinejoin="round" />
    <rect x={-50} y={-14} width={100} height={28} rx={14} fill="#f97316" stroke={INK} strokeWidth="5" />
    <Label t={e.label} y={150} size={34} />
  </g>
);
const Cookie = ({ e }) => (
  <g opacity={e.eaten ? 0.25 : 1}>
    <polygon points={star(70, 32)} fill="#e7a95c" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
    {[[-12, -10], [14, 4], [-4, 18], [6, -26]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#7c2d12" />)}
    <Label t={e.label} y={112} size={26} />
  </g>
);

const Note = ({ e }) => (
  <g transform={`rotate(${e.rot ?? -4})`}>
    <rect x={-(e.w || 260) / 2 + 6} y={-(e.h || 170) / 2 + 8} width={e.w || 260} height={e.h || 170} fill={INK} opacity=".7" />
    <rect x={-(e.w || 260) / 2} y={-(e.h || 170) / 2} width={e.w || 260} height={e.h || 170} fill="#fde68a" stroke={INK} strokeWidth="4" />
    <rect x={-30} y={-(e.h || 170) / 2 - 12} width={60} height={22} fill="rgba(255,255,255,.6)" />
    <Wrap text={e.t} width={(e.w || 260) - 30} size={e.size || 46} x={0} y={0} textAnchor="middle" fontFamily={HAND} fontWeight="700" fill="#7c2d12" />
  </g>
);

const Loop = ({ e, f }) => {
  const th = React.useContext(Theme);
  const r = e.r || 150, col = c(e.c || "yellow"), spin = e.still ? 0 : f * 1.6;
  const arc = (a0, a1) => { const p0 = [Math.cos(a0) * r, Math.sin(a0) * r], p1 = [Math.cos(a1) * r, Math.sin(a1) * r]; return `M${p0[0]} ${p0[1]} A${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`; };
  return (
    <g>
      <circle r={r} fill={th.paper ? "#fff" : "#0f172a"} stroke={INK} strokeWidth="5" />
      <g transform={`rotate(${spin})`}>
        {[0, 1, 2].map((i) => { const a0 = (i * 2 * Math.PI) / 3 + 0.25, a1 = a0 + 1.5; const ax = Math.cos(a1) * r, ay = Math.sin(a1) * r; const ang = (a1 * 180) / Math.PI + 90;
          return <g key={i}><path d={arc(a0, a1)} stroke={col} strokeWidth="14" fill="none" strokeLinecap="round" /><path d="M-16 -12 L16 0 L-16 12 Z" fill={col} transform={`translate(${ax} ${ay}) rotate(${ang})`} /></g>; })}
      </g>
      {e.t ? <text x={0} y={e.sub ? -8 : 12} textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize={e.size || 38} fill={th.paper ? INK : "#fff"}>{e.t}</text> : null}
      {e.sub ? <text x={0} y={34} textAnchor="middle" fontFamily={FONT} fontSize="26" fill={th.paper ? "#475569" : "#cbd5e1"}>{e.sub}</text> : null}
      <Label t={e.label} y={r + 52} size={30} />
    </g>
  );
};

const Pod = ({ e }) => {
  const col = c(e.c || "teal"), z = e.size || 70;
  return (
    <g opacity={e.ghost ? 0.9 : 1}>
      {e.ghost ? <rect x={-z / 2} y={-z / 2} width={z} height={z} rx={z * 0.22} fill="transparent" stroke="#ef4444" strokeWidth="5" strokeDasharray="10 8" />
        : <g><rect x={-z / 2 + 5} y={-z / 2 + 6} width={z} height={z} rx={z * 0.22} fill={INK} /><rect x={-z / 2} y={-z / 2} width={z} height={z} rx={z * 0.22} fill={col} stroke={INK} strokeWidth="4" /><rect x={-z * 0.28} y={-z * 0.28} width={z * 0.56} height={z * 0.2} rx={z * 0.1} fill="rgba(255,255,255,.55)" /></g>}
      <Label t={e.label} y={z / 2 + 34} size={24} />
    </g>
  );
};

const Group = ({ e }) => {
  const th = React.useContext(Theme);
  const w = e.w || 500, h = e.h || 300, col = c(e.c || "grey");
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={28} fill={`${col}14`} stroke={col} strokeWidth="5" strokeDasharray="20 14" />
      {e.t ? <g transform={`translate(${-w / 2 + 30} ${-h / 2})`}><rect x={-10} y={-24} width={String(e.t).length * 17 + 30} height={44} rx={10} fill={th.paper ? "#f6f1e7" : "#0f172a"} /><text x={5} y={8} fontFamily={MONO} fontWeight="700" fontSize="28" fill={col}>{e.t}</text></g> : null}
    </g>
  );
};

const Arrow = ({ e, f, at }) => {
  const t = p(f - at, 0, 20);
  const col = c(e.c || "grey");
  const x2 = e.x2 - e.x, y2 = e.y2 - e.y;
  const mx = x2 / 2 + (e.bend || 0) * -y2 / Math.max(1, Math.hypot(x2, y2)) * 100, my = y2 / 2 + (e.bend || 0) * x2 / Math.max(1, Math.hypot(x2, y2)) * 100;
  const d = `M0 0 Q${mx} ${my} ${x2} ${y2}`;
  const len = Math.hypot(x2, y2) * 1.15 + 10;
  const ang = (Math.atan2(y2 - my, x2 - mx) * 180) / Math.PI;
  const dots = e.flow ? [0, 0.33, 0.66].map((o) => (f / 45 + o) % 1) : [];
  const pt = (u) => [(1 - u) * (1 - u) * 0 + 2 * (1 - u) * u * mx + u * u * x2, 2 * (1 - u) * u * my + u * u * y2];
  return (
    <g>
      <path d={d} fill="none" stroke={col} strokeWidth="9" strokeLinecap="round" strokeDasharray={e.dashed ? "4 22" : len} strokeDashoffset={e.dashed ? 0 : len * (1 - t)} opacity={e.dashed ? t : 1} />
      {t > 0.92 ? <path d="M-26 -18 L6 0 L-26 18 Z" fill={col} stroke={INK} strokeWidth="3" strokeLinejoin="round" transform={`translate(${x2} ${y2}) rotate(${ang})`} /> : null}
      {t > 0.95 ? dots.map((u, i) => { const [x, y] = pt(u); return <circle key={i} cx={x} cy={y} r={10} fill={c(e.dot || "orange")} stroke={INK} strokeWidth="3" />; }) : null}
      {e.t && t > 0.9 ? <Label t={e.t} y={0} size={28} /> : null}
    </g>
  );
};

const Hand = ({ e }) => {
  const th = React.useContext(Theme);
  return <text x={0} y={0} textAnchor={e.anchor || "middle"} fontFamily={HAND} fontWeight="700" fontSize={e.size || 70} fill={c(e.c || (th.paper ? "orange" : "yellow"))} transform={`rotate(${e.rot ?? -3})`} stroke={th.paper ? "none" : INK} strokeWidth={th.paper ? 0 : 1.5} paintOrder="stroke">{e.t}</text>;
};
const Txt = ({ e }) => {
  const th = React.useContext(Theme);
  return <text x={0} y={0} textAnchor={e.anchor || "middle"} fontFamily={e.mono ? MONO : FONT} fontWeight={e.weight || 800} fontSize={e.size || 44} fill={e.c ? c(e.c) : th.paper ? INK : "#fff"}>{e.t}</text>;
};
const Mark = ({ e }) => e.ok
  ? <g><circle r={44} fill="#22c55e" stroke={INK} strokeWidth="5" /><path d="M-20 0 l13 15 l28 -30" stroke="#fff" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
  : <g><circle r={44} fill="#ef4444" stroke={INK} strokeWidth="5" /><path d="M-17 -17 l34 34 M17 -17 l-34 34" stroke="#fff" strokeWidth="11" strokeLinecap="round" /></g>;

const Bubble = ({ e }) => {
  const w = e.w || 420, h = e.h || 120;
  return (
    <g>
      <path d={`M${-w / 2} ${-h / 2} h${w} v${h} h${-w * 0.6} l-40 46 l6 -46 h${-w * 0.4 + 34} z`} transform="translate(0 0)" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <Wrap text={e.t} width={w - 40} size={e.size || 38} x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight="800" fill={INK} />
    </g>
  );
};

const Counter = ({ e, f }) => {
  const w = e.w || 1200;
  return (
    <g>
      <rect x={-w / 2} y={-30} width={w} height={150} rx={10} fill="#64748b" stroke={INK} strokeWidth="5" />
      <rect x={-w / 2} y={-40} width={w} height={22} rx={6} fill="#cbd5e1" stroke={INK} strokeWidth="4" />
      {[-0.3, 0, 0.3].map((u, i) => <g key={i} transform={`translate(${u * w} -46)`}>{[0, 1, 2].map((j) => <path key={j} d={`M${-24 + j * 24} 0 q-8 -${24 + 8 * Math.sin((f + j * 9 + i * 5) / 5)} 0 -${36 + 10 * Math.sin((f + j * 7) / 6)} q8 18 0 36`} fill={j === 1 ? "#facc15" : "#f97316"} stroke={INK} strokeWidth="2" />)}</g>)}
    </g>
  );
};

const Stack = ({ e }) => {
  // vertical stack of layers, drawn bottom-up: rows listed top to bottom
  const th = React.useContext(Theme);
  const w = e.w || 300; let y = 0;
  const rows = e.rows || [];
  const total = rows.reduce((s, r) => s + (r.h || 70) + 10, 0) - 10;
  return (
    <g transform={`translate(0 ${-total / 2})`}>
      {rows.map((r, i) => { const h = r.h || 70; const yy = y; y += h + 10; return (
        <g key={i}><rect x={-w / 2 + 5} y={yy + 6} width={w} height={h} rx={12} fill={INK} /><rect x={-w / 2} y={yy} width={w} height={h} rx={12} fill={c(r.c || "grey")} stroke={INK} strokeWidth="4" />
          <text x={0} y={yy + h / 2 + 11} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize={r.size || 30} fill={r.c === "yellow" ? INK : "#fff"}>{r.t}</text></g>); })}
      <Label t={e.label} y={total + 52} size={30} />
      {th.paper ? null : null}
    </g>
  );
};


const Truck = ({ e }) => {
  const w = e.w || 360, h = e.h || 170, col = c(e.c || "orange");
  const dx = e.go ? Math.min(e.max ?? 99999, (e._since || 0) * (e.speed || 0)) : 0;
  return (
    <g transform={`translate(${dx} 0)`}>
      <rect x={-w / 2} y={-h - 30} width={w} height={h} rx={8} fill={col} stroke={INK} strokeWidth="5" />
      {Array.from({ length: Math.floor(w / 30) }, (_, i) => <line key={i} x1={-w / 2 + 16 + i * 30} y1={-h - 20} x2={-w / 2 + 16 + i * 30} y2={-40} stroke="rgba(0,0,0,.18)" strokeWidth="5" />)}
      {e.t ? <text x={0} y={-h / 2 - 18} textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize={e.size || 48} fill="#fff" stroke={INK} strokeWidth="1.5">{e.t}</text> : null}
      <rect x={-w / 2 - 10} y={-32} width={w + 20} height={22} fill="#334155" stroke={INK} strokeWidth="4" />
      <path d={`M${w / 2 + 10} -10 v-90 h70 l40 50 v40 z`} fill="#e2e8f0" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <rect x={w / 2 + 30} y={-88} width={36} height={30} rx={4} fill="#7dd3fc" stroke={INK} strokeWidth="3" />
      {[-w / 2 + 40, w / 2 - 40, w / 2 + 70].map((x, i) => <circle key={i} cx={x} cy={-4} r={22} fill="#111827" stroke="#475569" strokeWidth="6" />)}
      <Label t={e.label} y={50} size={28} />
    </g>
  );
};


/* ---------- Flow look: real Kubernetes icons, thin wires, moving requests ---------- */
const STATE = { ready: "#16a34a", warming: "#f59e0b", fail: "#dc2626", off: "#94a3b8" };
const Icon = ({ e, f }) => {
  const sz = e.size || 150;
  const st = e.state ? STATE[e.state] : null;
  const pulse = e.state === "warming" ? 0.5 + 0.5 * Math.sin(f / 5) : 1;
  return (
    <g opacity={e.state === "off" ? 0.35 : 1}>
      {st ? <circle r={sz * 0.62} fill="none" stroke={st} strokeWidth="7" opacity={pulse} /> : null}
      <image href={staticFile(`k8s/${e.icon}.svg`)} x={-sz / 2} y={-sz / 2} width={sz} height={sz} />
      {e.t ? <text y={sz * 0.62 + 40} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize={e.ts || 30} fill={INK}>{e.t}</text> : null}
      {e.sub ? <text y={sz * 0.62 + 76} textAnchor="middle" fontFamily={MONO} fontWeight="600" fontSize={24} fill="#475569">{e.sub}</text> : null}
      {e.badge ? (
        <g transform={`translate(${sz * 0.5} ${-sz * 0.5})`}>
          <rect x={-8} y={-26} width={String(e.badge).length * 17 + 28} height={44} rx={22} fill={st || "#0f172a"} />
          <text x={6} y={6} fontFamily={MONO} fontWeight="800" fontSize={26} fill="#fff">{e.badge}</text>
        </g>
      ) : null}
    </g>
  );
};
const Wire = ({ e, f, at }) => {
  const t = p(f - at, 0, 16);
  const x2 = e.x2 - e.x, y2 = e.y2 - e.y;
  const L = Math.hypot(x2, y2);
  const col = e.on ? (e.c ? c(e.c) : "#334155") : "#cbd5e1";
  const n = e.n || 3, speed = e.speed || 40;
  const dots = e.on ? Array.from({ length: n }, (_, i) => (f / speed + i / n) % 1) : [];
  const ang = (Math.atan2(y2, x2) * 180) / Math.PI;
  return (
    <g>
      <line x1={0} y1={0} x2={x2 * t} y2={y2 * t} stroke={col} strokeWidth={e.w || 6} strokeLinecap="round" strokeDasharray={e.dashed ? "14 14" : "none"} />
      {t > 0.95 && !e.noHead ? <path d="M-20 -13 L4 0 L-20 13 Z" fill={col} transform={`translate(${x2} ${y2}) rotate(${ang})`} /> : null}
      {t > 0.95 ? dots.map((u, i) => (
        <rect key={i} x={x2 * u - 11} y={y2 * u - 11} width={22} height={22} rx={6} fill={c(e.dot || "orange")} transform={`rotate(${ang} ${x2 * u} ${y2 * u})`} />
      )) : null}
      {e.t && t > 0.9 ? <g transform={`translate(${x2 / 2 + (e.tx || 0)} ${y2 / 2 + (e.ty ?? -30)})`}><rect x={-(String(e.t).length * 8.6 + 16)} y={-22} width={String(e.t).length * 17.2 + 32} height={38} rx={10} fill="#fff" stroke="#e2e8f0" strokeWidth="2" /><text y={6} textAnchor="middle" fontFamily={MONO} fontWeight="700" fontSize={24} fill={e.on ? col : "#64748b"}>{e.t}</text></g> : null}
    </g>
  );
};
const Zone = ({ e }) => {
  const w = e.w || 500, h = e.h || 300, col = c(e.c || "blue");
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={`${col}0d`} stroke={`${col}66`} strokeWidth="3" />
      {e.t ? <text x={-w / 2 + 26} y={-h / 2 + 44} fontFamily={FONT} fontWeight="800" fontSize={28} fill={col}>{e.t}</text> : null}
    </g>
  );
};

// General line icon (Lucide, ISC licence): { k: "lic", i: "i:bot", c, size, t, sub, state, badge }. make.mjs puts the shapes in s.icons.
const IconSet = React.createContext({});
const Lic = ({ e, f }) => {
  const set = React.useContext(IconSet), sz = e.size || 150, col = c(e.c || "blue"), st = e.state ? STATE[e.state] : null;
  return (
    <g>
      <rect x={-sz / 2} y={-sz / 2} width={sz} height={sz} rx={sz * 0.26} fill="#fff" stroke={st || col} strokeWidth={st ? 8 : 5} />
      <rect x={-sz / 2} y={-sz / 2} width={sz} height={sz} rx={sz * 0.26} fill={col} opacity="0.12" />
      <g transform={`translate(${-sz * 0.3} ${-sz * 0.3}) scale(${(sz * 0.6) / 24})`} fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {(set[String(e.i).slice(2)] || []).map(([T, a], n) => { const { key, ...rest } = a; return <T key={n} {...rest} />; })}
      </g>
      {e.t ? <text y={sz * 0.5 + 46} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize={e.ts || 32} fill={INK}>{e.t}</text> : null}
      {e.sub ? <text y={sz * 0.5 + 82} textAnchor="middle" fontFamily={MONO} fontWeight="600" fontSize={24} fill="#475569">{e.sub}</text> : null}
      {e.badge ? <g transform={`translate(${sz * 0.5} ${-sz * 0.5})`}><rect x={-8} y={-26} width={String(e.badge).length * 17 + 28} height={44} rx={22} fill={st || "#0f172a"} /><text x={6} y={6} fontFamily={MONO} fontWeight="800" fontSize={26} fill="#fff">{e.badge}</text></g> : null}
    </g>
  );
};
const KINDS = { lic: Lic, icon: Icon, wire: Wire, zone: Zone,  truck: Truck, person: Person, crowd: Crowd, server: Server, phone: Phone, laptop: Laptop, meter: Meter, clock: Clock, block: Block, chip: Chip, container: Container, cargo: Cargo, ship: Ship, crane: Crane, cutter: Cutter, cookie: Cookie, note: Note, loop: Loop, pod: Pod, group: Group, arrow: Arrow, hand: Hand, txt: Txt, mark: Mark, bubble: Bubble, counter: Counter, stack: Stack };

/* ---------- sets ---------- */
const Stars = () => Array.from({ length: 60 }, (_, i) => { const x = (i * 337) % 1920, y = (i * 191) % 560; return <circle key={i} cx={x} cy={y} r={(i % 3) + 1} fill="#fff" opacity={0.35 + (i % 4) * 0.12} />; });
const Skyline = ({ lit = 1 }) => (
  <g>
    {Array.from({ length: 14 }, (_, i) => { const w = 110 + (i * 53) % 90, h = 200 + (i * 97) % 260, x = i * 140 - 20; return (
      <g key={i}><rect x={x} y={1080 - h - 120} width={w} height={h + 120} fill={i % 2 ? "#16213f" : "#1b2850"} />
        {Array.from({ length: Math.floor(h / 60) }, (_, r) => Array.from({ length: Math.floor(w / 40) }, (_, k) => ((r * 7 + k * 3 + i) % 4 === 0 ? <rect key={`${r}-${k}`} x={x + 14 + k * 40} y={1080 - h - 100 + r * 60} width={18} height={26} fill="#fbbf24" opacity={0.75 * lit} /> : null)))}</g>); })}
  </g>
);
const SetBg = ({ bg, f }) => {
  if (bg === "flow") return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(15,23,42,.07) 1.5px, transparent 1.5px)", backgroundSize: "36px 36px" }} />
    </AbsoluteFill>
  );
  if (bg === "paper") return (
    <AbsoluteFill style={{ background: "#f6f1e7" }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(17,24,39,.10) 1.6px, transparent 1.6px)", backgroundSize: "40px 40px" }} />
    </AbsoluteFill>
  );
  if (bg === "clinic") return (
    <AbsoluteFill style={{ background: "#ccfbf1" }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={780} width={1920} height={300} fill="#99f6e4" />
        <rect x={1560} y={160} width={200} height={280} rx={8} fill="#fff" stroke="#5eead4" strokeWidth="8" />
        {["E", "F P", "T O Z", "L P E D"].map((t, i) => <text key={i} x={1660} y={230 + i * 55} textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize={48 - i * 9} fill="#0f172a">{t}</text>)}
        <path d="M200 160 h120 v40 h40 v120 h-40 v40 h-120 v-40 h-40 v-120 h40 z" fill="#22c55e" opacity=".9" />
      </svg>
    </AbsoluteFill>
  );
  if (bg === "office") return (
    <AbsoluteFill style={{ background: "#e8eef7" }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <rect x={120} y={120} width={520} height={340} rx={10} fill="#bae6fd" stroke="#94a3b8" strokeWidth="14" />
        <line x1={380} y1={120} x2={380} y2={460} stroke="#94a3b8" strokeWidth="10" />
        <rect x={1300} y={150} width={180} height={240} rx={8} fill="#fff" stroke="#cbd5e1" strokeWidth="6" />
        <rect x={1330} y={190} width={120} height={14} rx={7} fill="#f97316" /><rect x={1330} y={230} width={90} height={10} rx={5} fill="#cbd5e1" /><rect x={1330} y={260} width={110} height={10} rx={5} fill="#cbd5e1" />
        <rect x={0} y={760} width={1920} height={320} fill="#cbd5e1" />
        <rect x={760} y={650} width={560} height={30} rx={8} fill="#a16207" stroke={INK} strokeWidth="5" />
        <rect x={790} y={680} width={24} height={110} fill="#78350f" /><rect x={1266} y={680} width={24} height={110} fill="#78350f" />
        <circle cx={1700} cy={600} r={60} fill="#22c55e" stroke={INK} strokeWidth="5" /><rect x={1660} y={640} width={80} height={110} rx={10} fill="#c2410c" stroke={INK} strokeWidth="5" />
      </svg>
    </AbsoluteFill>
  );
  if (bg === "road") return (
    <AbsoluteFill style={{ background: "linear-gradient(#93c5fd, #e0f2fe 60%)" }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={(i * 560 + f * 0.6) % 2300 - 200} cy={140 + (i % 2) * 70} rx={110} ry={34} fill="#fff" opacity=".85" />)}
        <rect x={0} y={560} width={1920} height={520} fill="#86efac" />
        <rect x={0} y={600} width={1920} height={380} fill="#475569" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 180 + 20} y={786} width={100} height={12} rx={6} fill="#fef08a" />)}
      </svg>
    </AbsoluteFill>
  );
  if (bg === "night") return (
    <AbsoluteFill style={{ background: "linear-gradient(#0b1230, #1c2b5e 70%, #263872)" }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}><Stars /><circle cx={1640} cy={170} r={70} fill="#fef3c7" /><circle cx={1668} cy={150} r={62} fill="#1a2752" opacity=".9" /><Skyline /></svg>
    </AbsoluteFill>
  );
  if (bg === "room") return (
    <AbsoluteFill style={{ background: "#2a2342" }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={780} width={1920} height={300} fill="#1b162b" />
        <rect x={1380} y={140} width={360} height={300} rx={10} fill="#0b1230" stroke="#3b3260" strokeWidth="14" /><circle cx={1640} cy={220} r={36} fill="#fef3c7" /><line x1={1560} y1={140} x2={1560} y2={440} stroke="#3b3260" strokeWidth="10" />
        <rect x={180} y={600} width={640} height={200} rx={40} fill="#5b4b8a" stroke={INK} strokeWidth="6" /><rect x={160} y={560} width={120} height={240} rx={40} fill="#6d5aa6" stroke={INK} strokeWidth="6" /><rect x={720} y={560} width={120} height={240} rx={40} fill="#6d5aa6" stroke={INK} strokeWidth="6" />
        <circle cx={1100} cy={250} r={140} fill="rgba(251,191,36,.06)" />
      </svg>
    </AbsoluteFill>
  );
  if (bg === "backroom") return (
    <AbsoluteFill style={{ background: "#1f2937" }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={i * 170} y1={0} x2={i * 170} y2={780} stroke="#273244" strokeWidth="6" />)}
        <rect x={0} y={780} width={1920} height={300} fill="#111827" />
        <path d="M900 0 L900 60" stroke="#475569" strokeWidth="6" /><path d="M850 60 h100 l-30 40 h-40 z" fill="#475569" /><circle cx={900} cy={110} r={14} fill="#fde68a" opacity={0.6 + 0.4 * Math.sin(f / 7)} />
      </svg>
    </AbsoluteFill>
  );
  if (bg === "kitchen") return (
    <AbsoluteFill style={{ background: "#fef3c7" }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 24 }, (_, i) => Array.from({ length: 9 }, (_, j) => <rect key={`${i}-${j}`} x={i * 80} y={j * 80} width={78} height={78} fill={(i + j) % 2 ? "#fde68a" : "#fef9c3"} />))}
        <rect x={0} y={720} width={1920} height={360} fill="#92400e" />
        <rect x={0} y={710} width={1920} height={20} fill="#78350f" />
      </svg>
    </AbsoluteFill>
  );
  if (bg === "port") return (
    <AbsoluteFill style={{ background: "linear-gradient(#bae6fd, #e0f2fe 60%)" }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={760} width={1920} height={320} fill="#2563eb" />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 200 + ((f * 0.8) % 200) - 200} ${820 + (i % 3) * 60} q25 -14 50 0 t50 0`} stroke="#93c5fd" strokeWidth="6" fill="none" />)}
        <rect x={0} y={700} width={1920} height={70} fill="#94a3b8" />
      </svg>
    </AbsoluteFill>
  );
  return <AbsoluteFill style={{ background: "linear-gradient(#7dd3fc, #e0f2fe)" }} />;
};

/* ---------- the shot ---------- */
const World = ({ s, look }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const paper = look === "diagram" || look === "flow";
  const bg = s.bg || (look === "flow" ? "flow" : paper ? "paper" : "night");
  const cam = camAt(s, f);
  const drift = paper || s.calm ? 1 : 1 + 0.025 * (f / Math.max(1, s.frames));
  const z = cam.z * drift;
  const dark = (() => { let d = s.dark ? 1 : 0; for (const q of s.cues || []) if (q.dark !== undefined && f >= q.at) d = q.dark ? p(f - q.at, 0, 10) : 1 - p(f - q.at, 0, 20); return d; })();
  return (
    <Theme.Provider value={{ paper, label: paper ? INK : "#fff" }}>
      <IconSet.Provider value={s.icons || {}}>
      <AbsoluteFill>
        <SetBg bg={bg} f={f} />
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(960 540) scale(${z}) translate(${-cam.x} ${-cam.y})`}>
            {(s.els || []).map((el) => {
              const at = shownAt(s, el.id);
              if (at === null || f < at) return null;
              const e = propsAt(s, el, f);
              const Kind = KINDS[e.k];
              if (!Kind) return null;
              const k = el.k === "arrow" || el.k === "wire" || el.k === "zone" ? 1 : s.calm ? p(f - at, 0, 18) : spring({ frame: f - at, fps, config: { damping: 14, mass: 0.7 } });
              const gone = e.gone ? 1 - p(e._since ?? 0, 0, 12) : 1;
              if (gone <= 0) return null;
              const sh = e.shake ? Math.sin(f * 2.1) * 7 : 0;
              const hot = e.hot ? 1 + 0.04 * Math.sin(f / 4) : 1;
              const sc = (e.s || 1) * (s.calm ? 1 : 0.6 + 0.4 * k) * hot;
              return (
                <g key={el.id} opacity={Math.min(1, k * 1.3) * gone * (e.dim ? 0.3 : 1)} transform={`translate(${e.x + sh} ${e.y}) scale(${sc}) rotate(${e.k === "note" || e.k === "hand" ? 0 : e.rot || 0})`}>
                  {e.hot && e.hotR !== 0 ? <circle r={e.hotR ?? 150} fill="rgba(250,204,21,.18)" /> : null}
                  <Kind e={s.calm && e.k === "wire" ? { ...e, speed: (e.speed || 40) * 2.4, n: e.n || 1 } : e} f={f} at={at} />
                </g>
              );
            })}
          </g>
        </svg>
        {dark > 0 ? <AbsoluteFill style={{ background: "#020617", opacity: 0.7 * dark }} /> : null}
        {s.caption ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center" }}><span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: paper ? INK : "#fff", background: paper ? "rgba(255,255,255,.85)" : "rgba(10,15,30,.7)", padding: "10px 26px", borderRadius: 14 }}>{s.caption}</span></div> : null}
      </AbsoluteFill>
      </IconSet.Provider>
    </Theme.Provider>
  );
};

const XStory = ({ s }) => <World s={s} look="story" />;
const XDiagram = ({ s }) => <World s={s} look="diagram" />;
const XFlow = ({ s }) => (
  <>
    <World s={s} look="flow" />
    {s.heading ? <div style={{ position: "absolute", left: 80, top: 56, fontFamily: FONT, fontWeight: 900, fontSize: 54, color: INK }}>{s.heading}</div> : null}
  </>
);
export const WSHOTS = { xstory: XStory, xdiagram: XDiagram, xflow: XFlow };

// The story characters, for use outside World scenes (Motion.jsx).
export const PersonArt = Person;
