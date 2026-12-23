// "Peel the Label" look (xpeel): start from the impressive name, then peel it one layer at a time
// until the plain, familiar thing underneath is showing. Every layer is real lab output.
// It ends on one sentence, "<name> is just <plain thing>", then what really protects it, then a question.
// Shot: { heading, layers: [{ tag, t, icon: "lock", lines: [{ t, kind: cmd|out|err|dim }], note, c }],
//         depthLabel, just: [left, right], justSub, locksLabel, locks: [text], ask }
// Cues: { layer: 1 } first card appears, { peel: n } layer n comes off (n+1 shows), { just: true },
//       { lock: k } first k locks shown, { ask: true }.
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";

const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const INK = "#10201d", CREAM = "#fbf4e6", LINE = "#e3d8c1", AMBER = "#f5b83d", RED = "#c93a2e", GREEN = "#12805c", MUTE = "#5f6f69", TEAL = "#0f6e73";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = (f, a, b) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const seen = (f, at, d = 20) => (at === null || at === undefined ? 0 : ease(f - at, 0, d));
const cueAt = (s, test) => { for (const c of s.cues || []) if (test(c)) return c.at; return null; };
const latest = (s, f, key, fb) => { let v = fb; for (const c of s.cues || []) if (f >= c.at && c[key] !== undefined) v = c[key]; return v; };

const CX = 100, CY = 190, CW = 1040, CH = 470, STEP = 16; // the card stack

// Our own drawing: a padlock, for the name that sounds safe.
const Lock = () => (
  <svg width="150" height="170" viewBox="0 0 150 170">
    <path d="M38 76 V52 A37 37 0 0 1 112 52 V76" fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" />
    <rect x="16" y="72" width="118" height="92" rx="18" fill={AMBER} />
    <circle cx="75" cy="110" r="12" fill={INK} /><rect x="69" y="112" width="12" height="28" rx="5" fill={INK} />
  </svg>
);

const kindColor = (k) => (k === "cmd" || k === "cont" ? "#9fe0c9" : k === "err" ? "#ff8a7a" : k === "dim" ? "#7f938c" : "#f3efe4");

const Card = ({ L, n, total }) => (
  <div style={{ position: "absolute", inset: 0, background: "#fff", border: `4px solid ${LINE}`, borderRadius: 30, boxSizing: "border-box", padding: "34px 46px", boxShadow: "0 10px 30px rgba(16,32,29,0.08)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, fontWeight: 800, letterSpacing: 2, color: L.c === "red" ? RED : TEAL, textTransform: "uppercase" }}>
      <span style={{ background: L.c === "red" ? RED : TEAL, color: "#fff", borderRadius: 12, padding: "4px 14px", letterSpacing: 0 }}>{n} / {total}</span>{L.tag}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 36, marginTop: 22 }}>
      {L.icon === "lock" ? <Lock /> : null}
      <div style={{ fontSize: L.icon ? 108 : 58, fontWeight: 800, letterSpacing: L.icon ? -4 : -1.6, lineHeight: 1.04, color: INK }}>{L.t}</div>
    </div>
    {L.lines ? (
      <div style={{ marginTop: 24, background: INK, borderRadius: 18, padding: "18px 26px", fontFamily: MONO, fontSize: L.size || 27, lineHeight: 1.45 }}>
        {L.lines.map((x, i) => <div key={i} style={{ color: kindColor(x.kind), whiteSpace: "pre", overflow: "hidden", textOverflow: "ellipsis", fontWeight: x.kind === "err" ? 800 : 500 }}>{x.kind === "cmd" ? "$ " : ""}{x.t}</div>)}
      </div>
    ) : null}
    {L.note ? <div style={{ position: "absolute", right: 46, bottom: 26, fontSize: 34, fontWeight: 800, color: RED }}>{L.note}</div> : null}
  </div>
);

export const XPeel = ({ s }) => {
  const f = useCurrentFrame(), N = s.layers.length;
  const start = seen(f, cueAt(s, (c) => c.layer === 1), 22);
  const peelP = (n) => seen(f, cueAt(s, (c) => c.peel === n), 26);
  const peeled = latest(s, f, "peel", 0);
  const jt = seen(f, cueAt(s, (c) => c.just), 24), ak = seen(f, cueAt(s, (c) => c.ask), 24);
  const lockN = latest(s, f, "lock", 0), locksOn = seen(f, cueAt(s, (c) => c.lock === 1), 20);
  return (
    <AbsoluteFill style={{ background: CREAM, fontFamily: FONT, color: INK }}>
      <div style={{ position: "absolute", left: 100, top: 52, fontSize: 68, fontWeight: 800, letterSpacing: -2 }}>{s.heading}</div>

      {/* The stack: deeper layers peek out below the top card, so you can see there is more underneath. */}
      <div style={{ position: "absolute", left: CX, top: CY, width: CW, height: CH + STEP * 3, opacity: start }}>
        {s.layers.map((L, i) => {
          const n = i + 1;
          if (n < peeled) { if (peelP(n) >= 1) return null; }
          // depth below the top: how many unpeeled layers sit above this one (smoothly)
          let above = 0; for (let k = 1; k < n; k++) above += 1 - peelP(k);
          const off = Math.min(3, above) * STEP, p = peelP(n);
          return (
            <div key={i} style={{ position: "absolute", left: off, top: off, width: CW - STEP * 3, height: CH, zIndex: 100 - n,
              opacity: (above > 3.2 ? 0 : 1) * (1 - p), transform: `translate(${-70 * p}px, ${-90 * p}px) rotate(${-5 * p}deg)` }}>
              {above < 0.6 ? <Card L={L} n={n} total={N} /> : <div style={{ position: "absolute", inset: 0, background: "#f6efdf", border: `4px solid ${LINE}`, borderRadius: 30 }} />}
            </div>
          );
        })}
      </div>

      {/* Depth trail: what has been peeled off so far. */}
      <div style={{ position: "absolute", left: 1180, top: CY, width: 660, opacity: start }}>
        <div style={{ fontSize: 28, fontWeight: 800, color: MUTE, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>{s.depthLabel}</div>
        {s.layers.map((L, i) => {
          const n = i + 1, on = n === 1 ? start : peelP(n - 1), cur = n === peeled + 1;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14, opacity: on * (cur ? 1 : 0.55), marginLeft: i * 26 }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: cur ? (L.c === "red" ? RED : TEAL) : "#d9cfb9", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800 }}>{n}</div>
              <div style={{ fontSize: 33, fontWeight: cur ? 800 : 600, whiteSpace: "nowrap" }}>{L.short}</div>
            </div>
          );
        })}
        <div style={{ marginTop: 26, opacity: locksOn }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: GREEN, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>{s.locksLabel}</div>
          {(s.locks || []).map((t, i) => (
            <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", fontSize: 31, fontWeight: 700, marginBottom: 10, opacity: i < lockN ? 1 : 0 }}>
              <span style={{ width: 16, height: 16, borderRadius: 8, background: GREEN, flex: "none" }} />{t}
            </div>
          ))}
        </div>
      </div>

      {/* The plain sentence, then the question. */}
      <div style={{ position: "absolute", left: 100, top: 800, width: 1740, height: 220, opacity: jt * (1 - ak), display: "flex", alignItems: "center", gap: 34 }}>
        <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -2.4 }}>{s.just[0]}</div>
        <div style={{ fontSize: 46, fontWeight: 700, color: MUTE, fontStyle: "italic" }}>is just</div>
        <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -2.4, color: RED, borderBottom: `8px solid ${RED}`, lineHeight: 1.05 }}>{s.just[1]}</div>
        {s.justSub ? <div style={{ fontSize: 34, fontWeight: 700, color: MUTE, marginLeft: 10, maxWidth: 520, lineHeight: 1.15 }}>{s.justSub}</div> : null}
      </div>
      <div style={{ position: "absolute", left: 100, top: 830, width: 1740, opacity: ak, fontSize: 58, lineHeight: 1.12, fontWeight: 800, letterSpacing: -1.6 }}>{s.ask}</div>
    </AbsoluteFill>
  );
};
