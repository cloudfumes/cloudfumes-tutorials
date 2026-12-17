// "Make the Call" look (xcall): the viewer gets a real situation, three possible answers and a short countdown.
// Then each wrong answer is ruled out with a line of real output, and the right one is proved.
// Shot: { label, pods, want, cpu, target, question, options: [{ t, proof }], answer, limit, lesson }
// Cues: { fact: 1|2 } situation, { opts: n } options shown, { timer: seconds }, { rule: n } options judged, { lesson: true }.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";

const FPS = 30;
const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const INK = "#10201d", INK2 = "#1b312d", CREAM = "#fbf4e6", AMBER = "#f5b83d", RED = "#c93a2e", GREEN = "#12805c", MUTE = "#9db5ae";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const p = (f, a, b) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
// Frame at which cue `key` first reached `n` (null = not yet planned).
const when = (s, key, n = 1) => { for (const c of s.cues || []) if (Number(c[key] || 0) >= n) return c.at; return null; };
const seen = (f, at, d = 12) => (at === null ? 0 : p(f - at, 0, d));

const Situation = ({ s, f }) => {
  const f2 = when(s, "fact", 2), right = when(s, "rule", s.options.length);
  const grow = seen(f, when(s, "fact", 1), 30), hot = seen(f, f2), want = right === null ? 0 : p(f - right, 20, 44);
  const pods = seen(f, when(s, "ask"), 30), cpuIn = seen(f, when(s, "fact", 1));
  const W = 660, cpu = s.cpu * grow;
  const slots = Array.from({ length: s.want }, (_, i) => i);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 820, height: 1080, background: INK, color: "#fff", fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 80, top: 70, fontSize: 34, fontWeight: 800, color: AMBER }}>{s.label}</div>
      <div style={{ position: "absolute", left: 80, top: 130, display: "flex", alignItems: "baseline", gap: 22, opacity: cpuIn }}>
        <span style={{ fontSize: 190, fontWeight: 800, letterSpacing: -8, lineHeight: 1, color: hot > 0.5 ? AMBER : "#fff", fontVariantNumeric: "tabular-nums" }}>{Math.round(cpu)}%</span>
        <span style={{ fontSize: 36, color: MUTE }}>average CPU</span>
      </div>
      <div style={{ position: "absolute", left: 80, top: 360, width: W, height: 34, borderRadius: 17, background: INK2, opacity: cpuIn }}>
        <div style={{ width: (W * cpu) / 100, height: 34, borderRadius: 17, background: AMBER }} />
        <div style={{ position: "absolute", left: (W * s.target) / 100 - 3, top: -14, width: 6, height: 62, background: "#fff", borderRadius: 3 }} />
        <div style={{ position: "absolute", left: (W * s.target) / 100 - 100, width: 200, textAlign: "center", top: 56, fontSize: 30, fontWeight: 600 }}>target {s.target}%</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 500, fontSize: 36, fontWeight: 800, opacity: pods }}>
        {want > 0.5 ? `The math asks for ${s.want} pods` : hot > 0.5 ? `${s.pods} pods, and no more coming` : `${s.pods} pods running`}
      </div>
      {slots.map((i) => {
        const real = i < s.pods, k = real ? p(pods * 30 - i * 2, 0, 10) : want;
        return (
          <div key={i} style={{ position: "absolute", left: 80 + (i % 5) * 134, top: 556 + Math.floor(i / 5) * 124 + (real ? 0 : 44), width: 106, height: 106, opacity: k, transform: `scale(${0.8 + 0.2 * k})`, borderRadius: 18, border: real ? "none" : `3px dashed ${MUTE}`, boxSizing: "border-box" }}>
            {real ? <Img src={staticFile("k8s/pod.svg")} style={{ width: 106, height: 106 }} /> : null}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 80, top: 815, width: W * want, height: 5, background: RED, borderRadius: 3 }} />
      <div style={{ position: "absolute", right: 80, top: 794, opacity: want, background: RED, fontFamily: MONO, fontWeight: 700, fontSize: 26, padding: "6px 16px", borderRadius: 10 }}>{s.limit}</div>
    </div>
  );
};

// Left panel for a recorded measurement instead of pods: series [[t, v]], yMax, unit, line { v, t }, big { t, sub }.
const Measured = ({ s, f }) => {
  const L = 130, T = 430, W = 610, H = 430, d = s.series, t1 = d[d.length - 1][0], t0 = d[0][0];
  const X = (t) => L + ((t - t0) / (t1 - t0)) * W, Y = (v) => T + H - (v / s.yMax) * H;
  const head = seen(f, when(s, "ask"), 20), k = seen(f, when(s, "fact", 2), 60), end = t0 + (t1 - t0) * k;
  const pts = d.filter((q) => q[0] <= end), big = seen(f, when(s, "fact", 1));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 820, height: 1080, background: INK, color: "#fff", fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 80, top: 70, fontSize: 34, fontWeight: 800, color: AMBER, opacity: head }}>{s.label}</div>
      <div style={{ position: "absolute", left: 80, top: 130, opacity: big, display: "flex", alignItems: "baseline", gap: 24 }}><span style={{ fontSize: 170, fontWeight: 800, letterSpacing: -6, lineHeight: 1 }}>{s.big.t}</span><span style={{ fontSize: 36, color: MUTE, width: 420, lineHeight: 1.15 }}>{s.big.sub}</span></div>
      <svg width="820" height="1080" style={{ position: "absolute", inset: 0, opacity: k > 0 ? 1 : 0 }}>
        {[0, s.yMax].map((v) => <g key={v}><line x1={L} x2={L + W} y1={Y(v)} y2={Y(v)} stroke={INK2} strokeWidth="3" /><text x={L - 14} y={Y(v) + 9} textAnchor="end" fontFamily={MONO} fontSize="24" fill={MUTE}>{v}</text></g>)}
        <line x1={L} x2={L + W} y1={Y(s.line.v)} y2={Y(s.line.v)} stroke={RED} strokeWidth="5" strokeDasharray="14 9" /><text x={L + W} y={Y(s.line.v) - 14} textAnchor="end" fontFamily={MONO} fontSize="26" fontWeight="700" fill="#ff8a80">{s.line.t}</text>
        <polyline points={pts.map((q) => `${X(q[0])},${Y(q[1])}`).join(" ")} fill="none" stroke={AMBER} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
        <text x={L} y={T + H + 46} fontFamily={MONO} fontSize="26" fill={MUTE}>{s.axis}</text>
      </svg>
    </div>
  );
};

// Left panel with two plain facts: facts [{ t, sub }] (cue fact 1|2).
const Facts = ({ s, f }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 820, height: 1080, background: INK, color: "#fff", fontFamily: FONT }}>
    <div style={{ position: "absolute", left: 80, top: 70, fontSize: 34, fontWeight: 800, color: AMBER }}>{s.label}</div>
    {s.facts.map((x, i) => <div key={i} style={{ position: "absolute", left: 80, top: 210 + i * 330, width: 660, opacity: seen(f, when(s, "fact", i + 1), 18) }}><div style={{ fontSize: 150, fontWeight: 800, letterSpacing: -6, lineHeight: 1 }}>{x.t}</div><div style={{ fontSize: 44, color: MUTE, marginTop: 14, lineHeight: 1.2 }}>{x.sub}</div></div>)}
  </div>
);

const Option = ({ o, i, s, f }) => {
  const inAt = when(s, "opts", i + 1), judged = when(s, "rule", i + 1), right = i === s.answer;
  const k = seen(f, inAt), j = seen(f, judged), allDone = seen(f, when(s, "rule", s.options.length));
  const c = j > 0 ? (right ? GREEN : RED) : INK;
  return (
    <div style={{ position: "absolute", left: 0, top: i * 186, width: 940, height: 164, boxSizing: "border-box", borderRadius: 22, background: right && j > 0 ? GREEN : "#fff", border: `4px solid ${j > 0 ? c : "#e3d8c1"}`, opacity: k * (right ? 1 : 1 - 0.45 * allDone), transform: `translateX(${(1 - k) * 60}px)`, display: "flex", alignItems: "center", gap: 28, padding: "0 30px" }}>
      <div style={{ width: 88, height: 88, flexShrink: 0, borderRadius: 44, background: right && j > 0 ? "#fff" : c, color: right && j > 0 ? GREEN : "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50, fontWeight: 800 }}>{j > 0 ? (right ? "✓" : "✕") : "ABC"[i]}</div>
      <div style={{ color: right && j > 0 ? "#fff" : INK }}>
        <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -0.5, textDecoration: j > 0 && !right ? "line-through" : "none", textDecorationColor: RED }}>{o.t}</div>
        {j > 0 ? <div style={{ fontFamily: MONO, whiteSpace: "pre", fontSize: 28, fontWeight: 700, marginTop: 8, opacity: j, color: right ? "#fff" : INK }}>{o.proof}</div> : null}
      </div>
    </div>
  );
};

const Timer = ({ s, f }) => {
  const cue = (s.cues || []).find((c) => c.timer);
  if (!cue) return null;
  const t = (f - cue.at - (cue.delay || 0) * FPS) / FPS, left = cue.timer - t;
  if (f < cue.at || left <= -0.2) return null;
  const R = 70, C = 2 * Math.PI * R, u = Math.max(0, Math.min(1, left / cue.timer));
  return (
    <div style={{ position: "absolute", left: 0, top: 590, display: "flex", alignItems: "center", gap: 32, opacity: seen(f, cue.at, 8) }}>
      <svg width="170" height="170"><circle cx="85" cy="85" r={R} fill="none" stroke="#e8dcc3" strokeWidth="14" /><circle cx="85" cy="85" r={R} fill="none" stroke={INK} strokeWidth="14" strokeDasharray={C} strokeDashoffset={C * (1 - u)} strokeLinecap="round" transform="rotate(-90 85 85)" />
        <text x="85" y="108" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="68" fill={INK}>{Math.max(1, Math.min(cue.timer, Math.ceil(left)))}</text></svg>
      <div style={{ fontSize: 54, fontWeight: 800, color: INK }}>Make the call</div>
    </div>
  );
};

export const XCall = ({ s }) => {
  const f = useCurrentFrame();
  const q = seen(f, when(s, "ask")), l = seen(f, when(s, "lesson"), 14);
  return (
    <AbsoluteFill style={{ background: CREAM, fontFamily: FONT }}>
      {s.facts ? <Facts s={s} f={f} /> : s.series ? <Measured s={s} f={f} /> : <Situation s={s} f={f} />}
      <div style={{ position: "absolute", left: 900, top: 64, width: 960, fontSize: 68, lineHeight: 1.08, fontWeight: 800, letterSpacing: -2, color: INK, opacity: q }}>{s.question}</div>
      <div style={{ position: "absolute", left: 900, top: 250, width: 940, height: 780 }}>
        {s.options.map((o, i) => <Option key={i} o={o} i={i} s={s} f={f} />)}
        <Timer s={s} f={f} />
        <div style={{ position: "absolute", left: 0, top: 594, width: 940, opacity: l, transform: `translateY(${(1 - l) * 20}px)`, fontSize: 50, lineHeight: 1.18, fontWeight: 800, letterSpacing: -1, color: INK }}>{s.lesson}</div>
      </div>
    </AbsoluteFill>
  );
};
