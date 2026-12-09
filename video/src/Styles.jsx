// Shot types in Lemo-Opuscar looks (github.com/lemomo-ai/lemo-opuscar), chosen per scene in the
// Video studio: keynote (#67 Dark Tech Keynote), iso (#45 Isometric Infographic), blueprint
// (#44 Blueprint), crt (#62 CRT ASCII Terminal), whiteboard (#15 Whiteboard Explainer).
// Cues work as in Tutorial.jsx: each cue starts with its line of narration (cue.at, in frames).
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.inOut(Easing.cubic);
const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const HAND = '"Caveat", cursive';
const MONO = '"DejaVu Sans Mono", monospace';
const p = (f, a, b) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
const latest = (cues, f, key, fallback) => {
  let v = fallback;
  (cues || []).forEach((c) => { if (f >= c.at && c[key] !== undefined && c[key] !== null) v = c[key]; });
  return v;
};
const since = (cues, f, key) => {
  let at = 0;
  (cues || []).forEach((c) => { if (f >= c.at && c[key] !== undefined && c[key] !== null) at = c.at; });
  return f - at;
};

/* ---------- #67 Dark Tech Keynote: black stage, one accent, one idea per screen ---------- */
const LIME = "#B7F34A";
export const KeynoteShot = ({ s }) => {
  const f = useCurrentFrame();
  const kicker = latest(s.cues, f, "kicker", s.kicker);
  const big = latest(s.cues, f, "big", s.big);
  const sub = latest(s.cues, f, "sub", s.sub);
  const source = latest(s.cues, f, "source", s.source);
  const shown = latest(s.cues, f, "reveal", (s.cards || s.bars || []).length);
  const k = p(since(s.cues, f, "big"), 0, 14);
  const sweep = interpolate(f, [0, 45], [-600, 2500], clamp);
  const max = Math.max(...(s.bars || [{ value: 1 }]).map((b) => b.value));
  return (
    <AbsoluteFill style={{ background: "#050607", fontFamily: FONT, color: "#f2f4f5", justifyContent: "center", alignItems: "center", textAlign: "center", padding: "0 140px" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${sweep - 300}px, rgba(255,255,255,.05) ${sweep}px, transparent ${sweep + 300}px)` }} />
      {kicker ? <div style={{ fontSize: 46, color: "#8a9399", letterSpacing: 1, opacity: p(f, 2, 14) }}>{kicker}</div> : null}
      {big ? (
        <div style={{ fontSize: s.bigSize || 170, fontWeight: 800, lineHeight: 1.02, letterSpacing: -4, marginTop: 18, color: s.plain ? "#f2f4f5" : LIME,
          textShadow: s.plain ? "none" : "0 0 60px rgba(183,243,74,.35)", opacity: k, transform: `scale(${0.94 + 0.06 * k})` }}>{big}</div>
      ) : null}
      {sub ? <div style={{ fontSize: 54, marginTop: 30, color: "rgba(242,244,245,.85)", maxWidth: 1500, lineHeight: 1.25, opacity: p(since(s.cues, f, "sub"), 4, 16) }}>{sub}</div> : null}
      {s.cards ? (
        <div style={{ display: "flex", gap: 36, marginTop: 50 }}>
          {s.cards.map((c, i) => (
            <div key={i} style={{ width: 480, padding: "40px 34px", border: "1px solid #2a3136", borderRadius: 16, fontSize: 46, fontWeight: 700, lineHeight: 1.2,
              opacity: i < shown ? 1 : 0, transform: `translateY(${i < shown ? 0 : 30}px)`, transition: "none", background: "#0c0f11" }}>
              <div style={{ color: LIME, fontSize: 40, marginBottom: 14 }}>0{i + 1}</div>{c}
            </div>
          ))}
        </div>
      ) : null}
      {s.bars ? (
        <div style={{ display: "flex", gap: 90, alignItems: "flex-end", height: 560, marginTop: 40 }}>
          {s.bars.map((b, i) => {
            const h = i < shown ? 360 * (b.value / max) * p(f, 6 + i * 8, 26 + i * 8) : 0;
            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 300 }}>
                <div style={{ fontSize: 56, fontWeight: 800, color: b.win ? LIME : "#f2f4f5", marginBottom: 12, opacity: h > 0 ? 1 : 0 }}>{b.shown || b.value}</div>
                <div style={{ width: 200, height: h, background: b.win ? LIME : "#3a4247", borderRadius: 8, boxShadow: b.win ? "0 0 40px rgba(183,243,74,.35)" : "none" }} />
                <div style={{ fontSize: 42, fontWeight: 700, marginTop: 20 }}>{b.label}</div>
                {b.note ? <div style={{ fontSize: 34, color: "#8a9399", marginTop: 6 }}>{b.note}</div> : null}
              </div>
            );
          })}
        </div>
      ) : null}
      {source ? <div style={{ position: "absolute", bottom: 110, left: 0, right: 0, fontSize: 34, color: "#7d878d" }}>Source: {source}</div> : null}
    </AbsoluteFill>
  );
};

/* ---------- #45 Isometric Infographic: floating board, three tones per face ---------- */
const HUES = { blue: ["#9DC3E6", "#6F9CC7", "#557DA3"], orange: ["#F2B880", "#D98E4C", "#B8703A"], green: ["#9ED9B4", "#5FB585", "#46946A"], purple: ["#C3B1E8", "#9A84CF", "#7C68AE"], grey: ["#D9D4CC", "#B8B1A6", "#9A9387"] };
const iso = (x, y, z = 0, ox = 960, oy = 470, u = 78) => [ox + (x - y) * 0.866 * u, oy + (x + y) * 0.5 * u - z * u];
const pts = (arr) => arr.map((a) => iso(...a).join(",")).join(" ");
const Cube = ({ x, y, w = 1.4, d = 1.4, h, k, hue }) => {
  const [t, l, r] = HUES[hue] || HUES.blue;
  const z = h * k;
  if (k <= 0) return null;
  return (
    <g>
      <polygon points={pts([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, z], [x, y + d, z]])} fill={l} />
      <polygon points={pts([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, z], [x + w, y, z]])} fill={r} />
      <polygon points={pts([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]])} fill={t} />
    </g>
  );
};
export const IsoShot = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", s.blocks.length);
  const shrink = latest(s.cues, f, "shrink", null); // index of a block that shrinks to its 'to' height
  const n = s.blocks.length;
  const gap = 2.6;
  const x0 = -((n - 1) * gap) / 2 - 0.7;
  const board = pts([[x0 - 1.2, -2.2, 0], [x0 + (n - 1) * gap + 2.6, -2.2, 0], [x0 + (n - 1) * gap + 2.6, 2.6, 0], [x0 - 1.2, 2.6, 0]]);
  return (
    <AbsoluteFill style={{ background: "#F3EEE4", fontFamily: FONT }}>
      <svg width="1920" height="1080">
        <g opacity={p(f, 0, 12)}>
          <ellipse cx="960" cy="700" rx="720" ry="70" fill="#231A2C" opacity=".1" />
          <polygon points={board} fill="#E6DECD" stroke="#D3C8B2" strokeWidth="3" />
          {s.blocks.map((b, i) => {
            const at = (s.cues || []).find((c) => c.reveal > i);
            const k = i < shown ? p(f - (at ? at.at : 0), 0, 16) : 0;
            const h = shrink === i ? interpolate(since(s.cues, f, "shrink"), [0, 20], [b.h, b.to ?? b.h], { ...clamp, easing: ease }) : b.h;
            const [lx, ly] = iso(x0 + i * gap + 0.7, -1.6, 0);
            return (
              <g key={i}>
                <Cube x={x0 + i * gap} y={-0.7} h={h} k={k} hue={b.hue} />
              </g>
            );
          })}
        </g>
        {s.blocks.map((b, i) => {
          const at = (s.cues || []).find((c) => c.reveal > i);
          const k = i < shown ? p(f - (at ? at.at : 0), 0, 16) : 0;
          const cx = 960 + (i - (n - 1) / 2) * 400;
          return (
            <g key={"l" + i} opacity={k}>
              <text x={cx} y={s.badges ? 790 : 860} textAnchor="middle" fontSize="60" fontWeight="800" fill="#231A2C">{b.label}</text>
              <text x={cx} y={s.badges ? 840 : 910} textAnchor="middle" fontSize="36" fill="#4a4053">{b.sub}</text>
            </g>
          );
        })}
        <text x="130" y="150" fontSize="70" fontWeight="800" fill="#231A2C" opacity={p(f, 4, 16)}>{s.title}</text>
        {s.badges ? (
          <g opacity={p(since(s.cues, f, "badges"), 0, 12) * (latest(s.cues, f, "badges", false) ? 1 : 0)}>
            {s.badges.map((b, i) => (
              <g key={i} transform={`translate(${130 + i * 420} 930)`}>
                <rect width="380" height="70" rx="35" fill="#231A2C" />
                <text x="190" y="48" textAnchor="middle" fontSize="36" fill="#fff" fontWeight="700">{b}</text>
              </g>
            ))}
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- #44 Blueprint: white line work on Prussian blue, drafting order, one red stamp ---------- */
const LINE = "#E7F0F9";
export const BlueprintShot = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", (s.parts || []).length);
  const stamp = latest(s.cues, f, "stamp", false);
  const draw = (a, b, len) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - p(f, a, b)) });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 40% 40%, #2A58A6, #18336B 75%)" }}>
      <svg width="1920" height="1080">
        <defs><pattern id="bpg" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke={LINE} strokeOpacity=".12" /></pattern></defs>
        <rect width="1920" height="1080" fill="url(#bpg)" />
        <text x="110" y="140" fill={LINE} fontFamily={MONO} fontSize="44" opacity={p(f, 0, 10)}>{s.fig || "FIG. 1"} · {s.title}</text>
        <rect x="1380" y="900" width="440" height="110" fill="none" stroke={LINE} strokeWidth="2" opacity={p(f, 0, 10)} />
        <text x="1400" y="950" fill={LINE} fontFamily={MONO} fontSize="26" opacity={p(f, 0, 10)}>CLOUDFUMES · AWS COMPUTE</text>
        <text x="1400" y="990" fill={LINE} fontFamily={MONO} fontSize="26" opacity={p(f, 0, 10)}>DRAWN BY: CF · REV. A</text>
        {s.kind === "name" ? (() => {
          const chars = s.name.length;
          const cw = 92; const x0 = 960 - (chars * cw) / 2; const y = 470;
          let cursor = 0;
          return (
            <g>
              <text x={x0} y={y} fill={LINE} fontFamily={MONO} fontSize="150" opacity={p(f, 4, 16)}>{s.name}</text>
              {s.parts.map((pt, i) => {
                const start = s.name.indexOf(pt.text, cursor); cursor = start + pt.text.length;
                const xa = x0 + start * cw, xb = x0 + (start + pt.text.length) * cw, mid = (xa + xb) / 2;
                const below = i % 2 === 0; const ly = below ? (i % 4 === 0 ? 600 : 740) : (i % 4 === 1 ? 300 : 200);
                const on = i < shown;
                return (
                  <g key={i} opacity={on ? 1 : 0} stroke={LINE} fill="none" strokeWidth="3">
                    <path d={`M${xa + 6} ${below ? y + 30 : y - 130} v${below ? 20 : -20} H${xb - 6} v${below ? -20 : 20}`} />
                    <line x1={mid} y1={below ? y + 50 : y - 150} x2={mid} y2={below ? ly : ly - 76} strokeDasharray="10 8" />
                    <circle cx={mid} cy={below ? ly + 50 : ly - 30} r="46" />
                    <text x={mid} y={below ? ly + 66 : ly - 14} fill={LINE} stroke="none" textAnchor="middle" fontFamily={MONO} fontSize="44">{i + 1}</text>
                    <text x={mid} y={below ? ly + 150 : ly - 100} fill={LINE} stroke="none" textAnchor="middle" fontFamily={MONO} fontSize="40">{pt.label}</text>
                  </g>
                );
              })}
            </g>
          );
        })() : null}
        {s.kind === "breakeven" ? (() => {
          // x: average CPU 0..100 %, y: monthly cost. T line rises after baseline, M line flat.
          const X = (v) => 260 + v * 13.6, Y = (v) => 860 - v * 520;
          const be = s.breakeven;
          const tLine = `M${X(0)} ${Y(0.55)} L${X(30)} ${Y(0.55)} L${X(100)} ${Y(1.0)}`;
          const mY = Y(0.55 + (be - 30) * (0.45 / 70));
          return (
            <g fill="none" stroke={LINE} strokeWidth="4">
              <line x1={X(0)} y1={Y(0)} x2={X(100)} y2={Y(0)} style={draw(2, 12, 1400)} />
              <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(1.05)} style={draw(2, 12, 560)} />
              <path d={tLine} style={draw(10, 30, 1600)} />
              <line x1={X(0)} y1={mY} x2={X(100)} y2={mY} strokeDasharray="22 12" style={{ opacity: p(f, 24, 34) }} />
              <g style={{ opacity: p(since(s.cues, f, "mark"), 0, 12) * (latest(s.cues, f, "mark", false) ? 1 : 0) }}>
                <line x1={X(be)} y1={Y(0)} x2={X(be)} y2={mY} strokeDasharray="6 8" />
                <circle cx={X(be)} cy={mY} r="14" fill={LINE} />
                <text x={X(be) + 24} y={Y(0) - 30} fill={LINE} stroke="none" fontFamily={MONO} fontSize="40">BREAK-EVEN {be}% AVG CPU</text>
              </g>
              <g fill={LINE} stroke="none" fontFamily={MONO} fontSize="38">
                <text x={X(100) - 330} y={Y(1.0) - 20} opacity={p(f, 24, 32)}>{s.lineA}</text>
                <text x={X(100) - 330} y={mY - 20} opacity={p(f, 28, 36)}>{s.lineB}</text>
                <text x={X(40)} y={Y(0) + 70} opacity={p(f, 6, 14)}>AVERAGE CPU OVER 24 H →</text>
                <text x={X(0) - 20} y={Y(1.05) - 20} opacity={p(f, 6, 14)}>COST ↑</text>
              </g>
            </g>
          );
        })() : null}
        {stamp ? (
          <g opacity={p(since(s.cues, f, "stamp"), 0, 6)} transform="translate(1180 180) rotate(-7)">
            <rect width="600" height="120" rx="10" fill="none" stroke="#D2373C" strokeWidth="9" />
            <text x="300" y="82" textAnchor="middle" fill="#D2373C" fontFamily={FONT} fontWeight="800" fontSize="60">{stamp}</text>
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- #62 CRT ASCII Terminal: amber phosphor, glyphs only, scanlines ---------- */
export const CrtShot = ({ s }) => {
  const f = useCurrentFrame();
  let t = 10;
  const rows = (s.termLines || []).map((l) => {
    const start = l.atCue !== undefined && s.cues?.[l.atCue] ? s.cues[l.atCue].at : t;
    const len = (l.cmd || l.out || "").length;
    t = start + (l.cmd ? len * 0.8 + 14 : 8);
    return { ...l, start, len };
  });
  return (
    <AbsoluteFill style={{ background: "#0a0603", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 1720, height: 860, borderRadius: 60, background: "radial-gradient(circle, #1d1006, #090502 80%)", boxShadow: "inset 0 0 140px rgba(0,0,0,.9)",
        padding: "80px 100px", fontFamily: MONO, fontSize: 38, lineHeight: 1.5, color: "#ffb347", textShadow: "0 0 8px rgba(255,170,60,.75)", position: "relative", overflow: "hidden" }}>
        {s.title ? <div style={{ marginBottom: 24, opacity: 0.8 }}>{`== ${s.title} ==`}</div> : null}
        {rows.map((r, i) => {
          if (f < r.start) return null;
          if (r.cmd) {
            const n = Math.min(r.len, Math.floor((f - r.start) / 0.8));
            return <div key={i} style={{ whiteSpace: "pre-wrap" }}>{"$ " + r.cmd.slice(0, n)}{n < r.len && Math.floor(f / 8) % 2 ? "█" : ""}</div>;
          }
          return <div key={i} style={{ whiteSpace: "pre-wrap", color: r.ok ? "#ffd27a" : "#e0a040" }}>{r.out}</div>;
        })}
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 2px, transparent 2px 5px)" }} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- #15 Whiteboard Explainer: marker in stroke order, three colours, one accent ---------- */
const INK = "#23262c", BLUE = "#2a5cb3", ACC = "#d97757";
export const WhiteboardShot = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", 99);
  const hot = latest(s.cues, f, "item", null);
  const list = (items, x, w, offset, accentCol) => items.map((it, i) => {
    const idx = offset + i;
    if (idx >= shown) return null;
    const at = (s.cues || []).find((c) => c.reveal > idx);
    const k = p(f - (at ? at.at : 0), 0, 14);
    return (
      <div key={idx} style={{ display: "flex", gap: 26, alignItems: "baseline", marginBottom: 30, opacity: k, color: hot === idx ? ACC : INK }}>
        <div style={{ fontSize: 62, color: accentCol || BLUE, minWidth: 60 }}>{s.numbered ? `${idx + 1}.` : "✓"}</div>
        <div style={{ fontSize: 60, lineHeight: 1.15, clipPath: `inset(0 ${100 - k * 100}% 0 0)` }}>{it}</div>
      </div>
    );
  });
  return (
    <AbsoluteFill style={{ background: "#fbfbf8", fontFamily: HAND, fontWeight: 700, padding: "90px 140px" }}>
      <div style={{ fontSize: 88, color: INK, opacity: p(f, 0, 12) }}>{s.title}</div>
      <svg width="900" height="30" style={{ marginBottom: 30 }}><path d="M0 18 C200 6, 500 26, 880 12" stroke={ACC} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray="900" strokeDashoffset={900 * (1 - p(f, 6, 20))} /></svg>
      {s.cols ? (
        <div style={{ display: "flex", gap: 90 }}>
          {s.cols.map((c, ci) => (
            <div key={ci} style={{ flex: 1, padding: "26px 34px", border: `5px solid ${c.accent ? ACC : INK}`, borderRadius: 26 }}>
              <div style={{ fontSize: 64, color: c.accent ? ACC : BLUE, marginBottom: 22 }}>{c.title}</div>
              {list(c.items, 0, 0, s.cols.slice(0, ci).reduce((a, x) => a + x.items.length, 0), c.accent ? ACC : BLUE)}
            </div>
          ))}
        </div>
      ) : list(s.items, 0, 0, 0)}
    </AbsoluteFill>
  );
};

export const STYLE_SHOTS = { keynote: KeynoteShot, iso: IsoShot, blueprint: BlueprintShot, crt: CrtShot, whiteboard: WhiteboardShot };
