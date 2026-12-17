// "Same Mistake, Twice" look (xtwice): one mistake runs two times against ONE shared, true-to-scale clock.
// First without the fix, then rewind and run it again with the fix. The length of the red bar is the story.
// Shot: { heading, max, unit, axis, thing, lanes: [{ t, sub, events: [{ at, t, sub, pos: "top"|"bottom", c }], open, closeAt }], fix: [code lines], fixLabel, ask }
// Cues: { lane: n } lane n appears, { open: n } its door opens, { run: [lane, from, to, sec] } clock runs, { total: n } result, { fix: true }, { ask: true }.
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";

const FPS = 30;
const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const INK = "#10201d", CREAM = "#fbf4e6", LINE = "#e3d8c1", AMBER = "#f5b83d", RED = "#c93a2e", GREEN = "#12805c", MUTE = "#5f6f69";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = (f, a, b) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const seen = (f, at, d = 16) => (at === null ? 0 : ease(f - at, 0, d));
const cueAt = (s, test) => { for (const c of s.cues || []) if (test(c)) return c.at; return null; };

const TX = 560, TW = 1200; // the track: x of 0 and width of the whole clock

// Seconds shown on the clock of lane n at frame f (null = not started).
const clockOf = (s, n, f) => {
  let v = null;
  for (const c of s.cues || []) if (c.run && c.run[0] === n && f >= c.at) v = interpolate(f, [c.at, c.at + c.run[3] * FPS], [c.run[1], c.run[2]], clamp);
  return v;
};

// Our own drawing: a wall with a door. o = 0 closed, 1 open. Behind it, the thing it protects.
const Door = ({ o, thing }) => {
  const w = 130 - 92 * o, skew = 22 * o;
  return (
    <svg width="230" height="250" viewBox="0 0 230 250">
      <rect x="0" y="0" width="230" height="250" rx="22" fill={INK} />
      <rect x="50" y="34" width="130" height="186" fill={o > 0.02 ? "#fff3cf" : "#0a1513"} />
      <g opacity={o} fill="none" stroke={RED} strokeWidth="7"><ellipse cx="133" cy="104" rx="30" ry="11" /><path d="M103 104 V158 A30 11 0 0 0 163 158 V104" /><path d="M103 131 A30 11 0 0 0 163 131" /></g>
      <path d={`M50 34 L${50 + w} ${34 + skew} L${50 + w} ${220 + skew * 0.4} L50 220 Z`} fill={o > 0.5 ? RED : GREEN} />
      <circle cx={50 + w - 18 * (1 - 0.5 * o)} cy="130" r="7" fill={AMBER} />
      <text x="115" y="243" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="21" fill="#fff">{thing}</text>
    </svg>
  );
};

const Lane = ({ s, n, y, f }) => {
  const L = s.lanes[n - 1], on = seen(f, cueAt(s, (c) => c.lane === n)), v = clockOf(s, n, f);
  const X = (t) => TX + (t / s.max) * TW, opened = cueAt(s, (c) => c.open === n);
  const closed = L.closeAt !== undefined && v !== null && v >= L.closeAt;
  const closeFrame = (() => { if (L.closeAt === undefined) return null; const c = (s.cues || []).find((q) => q.run && q.run[0] === n && q.run[2] >= L.closeAt); return c ? c.at + Math.round(((L.closeAt - c.run[1]) / (c.run[2] - c.run[1])) * c.run[3] * FPS) : null; })();
  const o = seen(f, opened, 24) * (1 - seen(f, closeFrame, 18)), redTo = v === null ? 0 : Math.min(v, L.closeAt ?? v);
  const barY = y + 108, barH = 64, total = seen(f, cueAt(s, (c) => c.total === n));
  return (
    <>
      <div style={{ position: "absolute", left: 80, top: y - 14, width: 1760, height: 306, boxSizing: "border-box", border: `4px dashed ${LINE}`, borderRadius: 28, opacity: 1 - on, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 800, color: "#8a7f68" }}>{L.ghost}</div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: on }}>
        <div style={{ position: "absolute", left: 80, top: y - 14, width: 1760, height: 306, boxSizing: "border-box", background: "#fff", border: `4px solid ${LINE}`, borderRadius: 28 }} />
        <div style={{ position: "absolute", left: 108, top: y + 14 }}><Door o={o} thing={s.thing} /></div>
        <div style={{ position: "absolute", left: 358, top: y + 18, width: 196, color: INK }}>
          <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.05, letterSpacing: -0.8, whiteSpace: "nowrap" }}>{L.t}</div>
          <div style={{ fontSize: 27, color: MUTE, marginTop: 12, lineHeight: 1.2 }}>{L.sub}</div>
        </div>
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
          <rect x={TX} y={barY} width={TW} height={barH} rx="10" fill="#f1ead9" />
          {closed ? <rect x={X(L.closeAt)} y={barY} width={Math.max(0, X(v) - X(L.closeAt))} height={barH} fill={GREEN} /> : null}
          <rect x={TX} y={barY} width={Math.max(0, X(redTo) - TX)} height={barH} fill={RED} />
          {Array.from({ length: s.max / s.axis + 1 }, (_, i) => i * s.axis).map((t) => <g key={t}><line x1={X(t)} x2={X(t)} y1={barY + barH} y2={barY + barH + 12} stroke="#b9ad93" strokeWidth="4" /><text x={X(t)} y={barY + barH + 44} textAnchor="middle" fontFamily={MONO} fontWeight="700" fontSize="25" fill={MUTE}>{t} {s.unit}</text></g>)}
          {v !== null ? <line x1={X(v)} x2={X(v)} y1={barY - 6} y2={barY + barH + 10} stroke={INK} strokeWidth="7" strokeLinecap="round" /> : null}
        </svg>
        {L.events.map((e, i) => {
          const hit = v !== null && v >= e.at - 0.001;
          const at = hit ? (() => { let a = null; for (const c of s.cues) if (c.run && c.run[0] === n && e.at >= c.run[1] && e.at <= c.run[2] && a === null) a = c.at + Math.round((c.run[2] === c.run[1] ? 0 : (e.at - c.run[1]) / (c.run[2] - c.run[1])) * c.run[3] * FPS); return a; })() : null;
          return <div key={i} style={{ position: "absolute", top: y + 2, ...(e.right ? { right: 1920 - X(e.at) - 20, textAlign: "right" } : { left: X(e.at) + (e.dx || 0) }), opacity: seen(f, at), color: e.c === "green" ? GREEN : e.c === "red" ? RED : INK }}>
            <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: -0.5, whiteSpace: "nowrap" }}>{e.t}</div>
            <div style={{ fontFamily: MONO, fontSize: 25, fontWeight: 700, color: MUTE, whiteSpace: "nowrap", marginTop: 4 }}>{e.sub}</div>
          </div>;
        })}
        <div style={{ position: "absolute", left: TX, top: y + 230, width: TW, opacity: total, fontSize: 34, fontWeight: 800, color: L.totalC === "green" ? GREEN : RED }}>{L.total}</div>
      </div>
    </>
  );
};

export const XTwice = ({ s }) => {
  const f = useCurrentFrame(), fx = seen(f, cueAt(s, (c) => c.fix)), ak = seen(f, cueAt(s, (c) => c.ask));
  return (
    <AbsoluteFill style={{ background: CREAM, fontFamily: FONT, color: INK }}>
      <div style={{ position: "absolute", left: 84, top: 48, fontSize: 70, fontWeight: 800, letterSpacing: -2 }}>{s.heading}</div>
      <Lane s={s} n={1} y={178} f={f} />
      <Lane s={s} n={2} y={510} f={f} />
      <div style={{ position: "absolute", left: 340, top: 836, width: 560, opacity: fx }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: MUTE, marginBottom: 10 }}>{s.fixLabel}</div>
        <div style={{ background: INK, borderRadius: 18, padding: "16px 28px", fontFamily: MONO, fontSize: 31, lineHeight: 1.35, color: "#fff", whiteSpace: "pre" }}>{s.fix.join("\n")}</div>
      </div>
      <div style={{ position: "absolute", left: 960, top: 880, width: 880, opacity: ak, fontSize: 50, lineHeight: 1.12, fontWeight: 800, letterSpacing: -1.4 }}>{s.ask}</div>
    </AbsoluteFill>
  );
};
