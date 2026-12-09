// CloudFumes tutorial video (16:9). Times in props are frames. Shots react to "cues": each cue
// starts when its line of narration starts (cue.at, frames from the start of the shot).
// Readability rule: no text on screen is smaller than 34 px at 1080p.
import React from "react";
import {
  AbsoluteFill, Sequence, Audio, Img, staticFile, useCurrentFrame, useVideoConfig,
  interpolate, spring, Easing,
} from "remotion";
import { STYLE_SHOTS } from "./Styles.jsx";

export const FPS = 30;
const C = {
  ink: "#15232d", ink2: "#33444f", ink3: "#5b6b75", paper: "#f4f6f3", paper2: "#e6ebe8", line: "#c9d3ce",
  teal: "#0f7a6c", tealSoft: "#d6ebe6", ember: "#e39b2d", emberSoft: "#fbeed8", white: "#ffffff", code: "#0f1a21",
};
const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.inOut(Easing.cubic);
const XF = 8; // crossfade frames between shots

const activeCue = (cues, f) => {
  let idx = -1;
  (cues || []).forEach((c, i) => { if (f >= c.at) idx = i; });
  return idx;
};
const latest = (cues, f, key, fallback) => {
  let v = fallback;
  (cues || []).forEach((c) => { if (f >= c.at && c[key] !== undefined && c[key] !== null) v = c[key]; });
  return v;
};

const Rise = ({ delay = 0, children, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 200, mass: 0.7 } });
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 28}px)`, ...style }}>{children}</div>;
};

/* ---------- shots ---------- */

const TitleShot = ({ s }) => {
  const f = useCurrentFrame();
  const title = latest(s.cues, f, "title", s.title);
  const sub = latest(s.cues, f, "sub", s.sub);
  const kicker = latest(s.cues, f, "kicker", s.kicker);
  const at = Math.max(0, ...(s.cues || []).filter((c) => f >= c.at && (c.title || c.sub || c.kicker)).map((c) => c.at), 0);
  return (
    <AbsoluteFill style={{ background: s.dark ? C.ink : C.paper, justifyContent: "center", padding: "0 170px", fontFamily: FONT }}>
      <div>
        {kicker ? <Rise delay={at}><div style={{ color: C.ember, fontSize: 46, fontWeight: 700 }}>{kicker}</div></Rise> : null}
        <Rise delay={at + 5}><div style={{ color: s.dark ? C.white : C.ink, fontSize: s.big ? 140 : 112, fontWeight: 800, lineHeight: 1.05, letterSpacing: -3, marginTop: 20 }}>{title}</div></Rise>
        {sub ? <Rise delay={at + 12}><div style={{ color: s.dark ? "rgba(255,255,255,.8)" : C.ink2, fontSize: 52, marginTop: 34, maxWidth: 1400, lineHeight: 1.3 }}>{sub}</div></Rise> : null}
      </div>
    </AbsoluteFill>
  );
};

const PhoneShot = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = spring({ frame: f - 25, fps, config: { damping: 18 } });
  const glow = interpolate(f, [0, 30], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, #1d3340 0%, #0a1015 70%)", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ width: 560, height: 1000, borderRadius: 76, background: "#05090c", border: "12px solid #26333b", boxShadow: `0 0 ${140 * glow}px rgba(120,200,190,.25)`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", color: "rgba(255,255,255,.92)", fontSize: 150, fontWeight: 300 }}>{s.time}</div>
        <div style={{ position: "absolute", top: 310, width: "100%", textAlign: "center", color: "rgba(255,255,255,.6)", fontSize: 36 }}>{s.date}</div>
        <div style={{ position: "absolute", left: 24, right: 24, top: 420, padding: "28px 30px", borderRadius: 32, background: "rgba(245,248,247,.95)", opacity: drop, transform: `translateY(${(1 - drop) * -70}px)` }}>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <Img src={staticFile("logo.png")} style={{ width: 48, height: 48, borderRadius: 10 }} />
            <div style={{ fontSize: 28, color: C.ink3, fontWeight: 600 }}>{s.app}</div>
          </div>
          <div style={{ marginTop: 16, fontSize: 36, fontWeight: 800, color: C.ink }}>{s.title}</div>
          <div style={{ marginTop: 8, fontSize: 34, color: C.ink2, lineHeight: 1.3 }}>{s.body}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A screenshot, screen-recording style: the window floats on a backdrop, the camera moves between
// rectangles of it (fractions of the image) as cues arrive, and a cursor glides to each highlighted
// step and clicks it.
const Cursor = ({ x, y, press }) => (
  <svg width="54" height="64" viewBox="0 0 27 32" style={{ position: "absolute", left: x - 6, top: y - 4, transform: `scale(${1 - 0.15 * press})`, transformOrigin: "6px 4px", filter: "drop-shadow(0 4px 6px rgba(0,0,0,.35))" }}>
    <path d="M3 2 L3 26 L9.5 20 L14 30 L18 28 L13.5 18.5 L22 18.5 Z" fill="#111" stroke="white" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);
const ImageShot = ({ s }) => {
  const f = useCurrentFrame();
  const W = 1720, H = 968;
  const camAt = (i) => (i < 0 ? s.base : s.cues[i].rect);
  const idx = activeCue(s.cues, f);
  const prev = camAt(idx - 1 < -1 ? -1 : idx - 1);
  const target = camAt(idx);
  const startAt = idx < 0 ? 0 : s.cues[idx].at;
  const t = ease(interpolate(f, [startAt, startAt + 26], [0, 1], clamp));
  const lerp = (a, b) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t });
  const r = idx < 0 ? s.base : lerp(idx === 0 ? s.base : prev, target);
  const scale = Math.min(1 / r.w, 1 / r.h);
  const tx = -r.x * W * scale + (W - r.w * W * scale) / 2;
  const ty = -r.y * H * scale + (H - r.h * H * scale) / 2;
  const toScreen = (h) => ({ x: tx + (h.x + h.w / 2) * W * scale, y: ty + (h.y + h.h / 2) * H * scale });
  // cursor: glides to the first highlight of each cue, after the camera settles
  const targets = (s.cues || []).map((c) => (c.highlights && c.highlights[0]) || null);
  let cur = { x: W * 0.72, y: H * 0.8 }, press = 0, ripple = null;
  for (let i = 0; i <= idx; i++) {
    if (!targets[i]) continue;
    const c = s.cues[i];
    const to = toScreen(targets[i]);
    const p = ease(interpolate(f, [c.at + 14, c.at + 30], [0, 1], clamp));
    cur = { x: cur.x + (to.x - cur.x) * p, y: cur.y + (to.y - cur.y) * p };
    const k = f - (c.at + 30);
    press = k >= 0 && k < 6 ? Math.sin((k / 6) * Math.PI) : 0;
    ripple = k >= 0 && k < 22 ? { ...to, k } : ripple && i < idx ? null : ripple;
  }
  const hls = idx < 0 ? [] : s.cues[idx].highlights || [];
  const hl = interpolate(f, [startAt + 26, startAt + 36], [0, 1], clamp);
  const push = 1 + 0.012 * Math.sin(Math.min(1, Math.max(0, (f - startAt - 30) / 10)) * Math.PI);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #0f7a6c 0%, #15232d 100%)", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: W, height: H + 46, borderRadius: 18, overflow: "hidden", background: C.white, boxShadow: "0 40px 90px rgba(0,0,0,.45)", transform: `scale(${push})` }}>
        <div style={{ height: 46, background: "#eef2f0", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
          {["#e5675e", "#e9b949", "#5cbf6a"].map((c) => <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />)}
        </div>
        <div style={{ width: W, height: H, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${scale})` }}>
            <Img src={staticFile(s.src)} style={{ width: W, height: H }} />
            {hls.map((h, i) => (
              <div key={i} style={{
                position: "absolute", left: h.x * W - 10, top: h.y * H - 10, width: h.w * W + 20, height: h.h * H + 20,
                border: `${6 / scale}px solid ${C.ember}`, borderRadius: 16 / scale, opacity: hl,
                boxShadow: `0 0 0 4000px rgba(21,35,45,${0.3 * hl})`,
              }} />
            ))}
          </div>
          {ripple ? <div style={{ position: "absolute", left: ripple.x - 10 - ripple.k * 3, top: ripple.y - 10 - ripple.k * 3, width: 20 + ripple.k * 6, height: 20 + ripple.k * 6, borderRadius: "50%", border: `5px solid ${C.ember}`, opacity: 1 - ripple.k / 22 }} /> : null}
          {targets.some(Boolean) ? <Cursor x={cur.x} y={cur.y} press={press} /> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Whiteboard explainer: boxes and arrows drawn live in marker (positions in a 1600x760 grid).
// A magnet-like dot travels to the node named by each cue; the camera leans toward it.
const HAND = '"Caveat", "Schibsted Grotesk", cursive';
const InkColor = { ember: "#c9741f", ink: "#1d2b36", muted: "#8a969d", teal: "#0f7a6c" };
const DiagramShot = ({ s }) => {
  const f = useCurrentFrame();
  const NW = 340, NH = 140, OX = 150, OY = 230;
  const byId = Object.fromEntries(s.nodes.map((n, i) => [n.id, { ...n, i }]));
  const centre = (id) => ({ x: OX + byId[id].x + NW / 2, y: OY + byId[id].y + NH / 2 });
  const perch = (id) => ({ x: OX + byId[id].x + NW / 2, y: OY + byId[id].y - 4 });
  const drawAt = (i) => 6 + i * 10;            // when each box starts being drawn
  const edgeAt = (i) => 6 + s.nodes.length * 10 + i * 8;
  const dotCues = (s.cues || []).filter((c) => c.dot);
  let dotPos = null, active = null, travelling = null;
  for (let i = 0; i < dotCues.length; i++) {
    const c = dotCues[i];
    if (f < c.at) break;
    const moving = i > 0 && dotCues[i - 1].dot !== c.dot && !c.jump;
    const from = moving ? perch(dotCues[i - 1].dot) : perch(c.dot);
    const to = perch(c.dot);
    const p = ease(interpolate(f, [c.at, c.at + 22], [0, 1], clamp));
    dotPos = { x: from.x + (to.x - from.x) * p, y: from.y + (to.y - from.y) * p };
    active = p >= 1 || !moving ? c.dot : null;
    travelling = p < 1 && moving ? [dotCues[i - 1].dot, c.dot] : null;
  }
  // camera: lean toward the dot (scale 1.12), back to the full board when there is none
  const focus = dotPos || { x: 960, y: 560 };
  const zoomed = dotPos ? 1 : 0;
  const lastCue = dotCues.filter((c) => f >= c.at).pop();
  const zt = lastCue ? ease(interpolate(f, [lastCue.at, lastCue.at + 30], [0, 1], clamp)) : 0;
  const z = 1 + 0.05 * zoomed * zt;
  const camX = 0, camY = 0;
  return (
    <AbsoluteFill style={{ background: "#d9dfdc", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 24, borderRadius: 14, background: "linear-gradient(160deg, #ffffff 0%, #f5f7f6 55%, #eef2f0 100%)", border: "14px solid #b9c2c6", boxShadow: "inset 0 0 60px rgba(0,0,0,.05), 0 20px 50px rgba(0,0,0,.25)", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${camX}px, ${camY}px) scale(${z})`, transformOrigin: `${focus.x}px ${focus.y}px` }}>
          {s.title ? <div style={{ position: "absolute", top: 40, left: OX, fontFamily: HAND, fontSize: 84, fontWeight: 700, color: InkColor.ink, paddingRight: 30, clipPath: `inset(0 ${100 - interpolate(f, [0, 24], [0, 100], clamp)}% 0 0)` }}>{s.title}</div> : null}
          <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
            <defs>
              <marker id="hand" markerWidth="16" markerHeight="16" refX="13" refY="8" orient="auto"><path d="M1,2 L14,8 L1,14" fill="none" stroke={InkColor.ink} strokeWidth="2.5" strokeLinecap="round" /></marker>
              <marker id="handE" markerWidth="16" markerHeight="16" refX="13" refY="8" orient="auto"><path d="M1,2 L14,8 L1,14" fill="none" stroke={InkColor.ember} strokeWidth="2.5" strokeLinecap="round" /></marker>
            </defs>
            {s.edges.map(([a, b, label], i) => {
              const A = centre(a), B = centre(b);
              const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
              const cut = Math.abs(dx) * NH > Math.abs(dy) * NW ? (NW / 2) * len / Math.abs(dx) : (NH / 2) * len / Math.abs(dy);
              const sx = A.x + (dx / len) * (cut + 6), sy = A.y + (dy / len) * (cut + 6), ex = B.x - (dx / len) * (cut + 12), ey = B.y - (dy / len) * (cut + 12);
              const L = Math.hypot(ex - sx, ey - sy);
              const p = interpolate(f, [edgeAt(i), edgeAt(i) + 12], [0, 1], clamp);
              const hot = travelling && travelling[0] === a && travelling[1] === b;
              return (
                <g key={i}>
                  <path d={`M${sx},${sy} Q${(sx + ex) / 2 + dy * 0.04},${(sy + ey) / 2 - dx * 0.04} ${ex},${ey}`} fill="none" stroke={hot ? InkColor.ember : InkColor.ink} strokeWidth={hot ? 8 : 5} strokeLinecap="round"
                    strokeDasharray={label === "spam" ? "14 12" : `${L * 1.1} ${L * 1.1}`} strokeDashoffset={label === "spam" ? 0 : L * 1.1 * (1 - p)} opacity={label === "spam" ? p : 1}
                    markerEnd={p >= 1 ? (hot ? "url(#handE)" : "url(#hand)") : undefined} />
                  {label && p >= 1 ? <text x={(sx + ex) / 2 + (Math.abs(ey - sy) > 120 ? 16 : -10)} y={(sy + ey) / 2 + (Math.abs(ey - sy) > 120 ? 0 : ey > sy ? 58 : -26)} textAnchor={Math.abs(ey - sy) > 120 ? "start" : "end"} fontSize="46" fontWeight="700" fill={InkColor.teal} fontFamily={HAND}>{label}</text> : null}
                </g>
              );
            })}
            {s.nodes.map((n, i) => {
              const per = 2 * (NW + NH);
              const p = interpolate(f, [drawAt(i), drawAt(i) + 14], [0, 1], clamp);
              const on = active === n.id;
              const col = InkColor[n.tone] || InkColor.teal;
              return (
                <g key={n.id}>
                  <rect x={OX + n.x} y={OY + n.y} width={NW} height={NH} rx="22" fill={on ? "#fdf0dc" : n.tone === "ink" ? "#e8edf0" : "rgba(255,255,255,.6)"} fillOpacity={p}
                    stroke={on ? InkColor.ember : col} strokeWidth={on ? 9 : 6} strokeLinecap="round" strokeDasharray={`${per} ${per}`} strokeDashoffset={per * (1 - p)} />
                </g>
              );
            })}
          </svg>
          {s.nodes.map((n, i) => {
            const p = interpolate(f, [drawAt(i) + 8, drawAt(i) + 22], [0, 100], clamp);
            const on = active === n.id;
            return (
              <div key={n.id} style={{ position: "absolute", left: OX + n.x, top: OY + n.y, width: NW, height: NH, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 16px",
                fontFamily: HAND, fontSize: 50, fontWeight: 700, lineHeight: 1, color: on ? InkColor.ember : InkColor.ink, clipPath: `inset(0 ${100 - p}% 0 0)` }}>{n.label}</div>
            );
          })}
          {dotPos ? <div style={{ position: "absolute", left: dotPos.x - 24, top: dotPos.y - 24, width: 48, height: 48, borderRadius: 24, background: "radial-gradient(circle at 35% 35%, #ffd08a, #e39b2d 55%, #b86f12)", boxShadow: "0 8px 16px rgba(0,0,0,.35)" }} /> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const paint = (line) => {
  const out = [];
  const re = /(\/\/.*$)|(`[^`]*`|'[^']*'|"[^"]*")|\b(const|let|return|if|throw|new|await|async|function|true|false|null)\b/g;
  let last = 0, m;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(<span key={last}>{line.slice(last, m.index)}</span>);
    out.push(<span key={m.index} style={{ color: m[1] ? "#8fa9b6" : m[2] ? "#f0c58a" : "#7fd1c2", fontStyle: m[1] ? "italic" : "normal" }}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(<span key={last}>{line.slice(last)}</span>);
  return out;
};
// Short code (up to ~13 lines); cue.lines = [first, last] highlights a block.
const CodeShot = ({ s }) => {
  const f = useCurrentFrame();
  const lines = s.code.replace(/\n$/, "").split("\n");
  const cur = latest(s.cues, f, "lines", null);
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.max(34, Math.min(42, Math.floor(1560 / (longest * 0.6)), Math.floor(820 / (lines.length * 1.5))));
  return (
    <AbsoluteFill style={{ background: C.paper2, alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 1780, borderRadius: 18, background: C.code, overflow: "hidden", boxShadow: "0 30px 80px rgba(21,35,45,.3)" }}>
        <div style={{ height: 76, display: "flex", alignItems: "center", padding: "0 34px", gap: 18, fontFamily: FONT, color: "rgba(255,255,255,.85)", fontSize: 34, fontWeight: 600, borderBottom: "1px solid #24343e" }}>
          <div style={{ background: C.teal, color: C.white, padding: "4px 16px", borderRadius: 8, fontSize: 28, fontWeight: 800 }}>{s.lang || "JavaScript"}</div>
          {s.title}
        </div>
        <div style={{ padding: "24px 0 30px" }}>
          {lines.map((ln, i) => {
            const n = i + 1;
            const on = cur && n >= cur[0] && n <= cur[1];
            return (
              <div key={i} style={{ display: "flex", fontFamily: MONO, fontSize: size, lineHeight: 1.5, background: on ? "rgba(227,155,45,.18)" : "transparent", borderLeft: `8px solid ${on ? C.ember : "transparent"}`, color: !cur || on ? "#f4f6f3" : "rgba(244,246,243,.45)" }}>
                <div style={{ width: 90, textAlign: "right", paddingRight: 28, color: "#4f6470" }}>{n}</div>
                <div style={{ whiteSpace: "pre" }}>{paint(ln)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const TerminalShot = ({ s }) => {
  const f = useCurrentFrame();
  let t = 12;
  const rows = (s.termLines || []).map((l) => {
    const start = l.atCue !== undefined && s.cues?.[l.atCue] ? s.cues[l.atCue].at : t;
    const len = l.cmd ? l.cmd.length : 0;
    t = start + (l.cmd ? len * 0.9 + 16 : 10);
    return { ...l, start, len };
  });
  return (
    <AbsoluteFill style={{ background: C.paper2, alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 1680, minHeight: 640, borderRadius: 18, background: "#0b1217", padding: "80px 56px 50px", position: "relative", fontFamily: MONO, fontSize: 40, color: "#d9e2de", boxShadow: "0 30px 80px rgba(21,35,45,.3)" }}>
        <div style={{ position: "absolute", top: 26, left: 28, display: "flex", gap: 12 }}>{["#e5675e", "#e9b949", "#5cbf6a"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}</div>
        {rows.map((r, i) => {
          if (f < r.start) return null;
          if (r.cmd) {
            const n = Math.min(r.len, Math.floor((f - r.start) / 0.9));
            return <div key={i} style={{ marginBottom: 18 }}><span style={{ color: C.ember }}>$ </span>{r.cmd.slice(0, n)}{n < r.len && Math.floor(f / 8) % 2 ? "▌" : ""}</div>;
          }
          return <div key={i} style={{ color: r.ok ? "#7fd1c2" : "#a9bcc4", marginBottom: 14, fontSize: 38 }}>{r.out}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// Rows appear as the cues reveal them (cue.reveal = how many rows are shown; cue.row = row to highlight).
const TableShot = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", s.rows.length);
  const hot = latest(s.cues, f, "row", null);
  return (
    <AbsoluteFill style={{ background: C.paper, padding: "110px 130px", fontFamily: FONT }}>
      <Rise><div style={{ fontSize: 74, fontWeight: 800, color: C.ink, marginBottom: 46, letterSpacing: -2 }}>{s.title}</div></Rise>
      <div style={{ borderRadius: 20, overflow: "hidden", border: `2px solid ${C.line}`, background: C.white }}>
        <div style={{ display: "flex", background: C.ink, color: C.white, fontSize: 40, fontWeight: 700 }}>
          {s.columns.map((c, i) => <div key={i} style={{ flex: s.widths?.[i] || 1, padding: "24px 32px" }}>{c}</div>)}
        </div>
        {s.rows.map((r, ri) => ri < shown ? (
          <Rise key={ri}>
            <div style={{ display: "flex", fontSize: s.small ? 36 : 42, color: C.ink, borderTop: `1px solid ${C.line}`, background: hot === ri ? C.emberSoft : ri % 2 ? C.paper : C.white }}>
              {r.map((c, i) => <div key={i} style={{ flex: s.widths?.[i] || 1, padding: "24px 32px", lineHeight: 1.3, fontWeight: i === 0 ? 700 : 400 }}>{c}</div>)}
            </div>
          </Rise>
        ) : null)}
      </div>
      {s.note ? <Rise delay={20}><div style={{ marginTop: 34, fontSize: 40, color: C.ink2 }}>{s.note}</div></Rise> : null}
    </AbsoluteFill>
  );
};

// Bullets appear as the cues reveal them (cue.reveal), cue.item highlights one.
const BulletsShot = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", s.items.length);
  const hot = latest(s.cues, f, "item", null);
  return (
    <AbsoluteFill style={{ background: s.dark ? C.ink : C.paper, padding: "130px 170px", fontFamily: FONT }}>
      <Rise><div style={{ fontSize: 84, fontWeight: 800, color: s.dark ? C.white : C.ink, marginBottom: 64, letterSpacing: -2 }}>{s.title}</div></Rise>
      {s.items.map((it, i) => i < shown ? (
        <Rise key={i}>
          <div style={{ display: "flex", gap: 30, alignItems: "baseline", fontSize: 58, lineHeight: 1.25, marginBottom: 44, color: s.dark ? "rgba(255,255,255,.92)" : C.ink, opacity: hot === null || hot === i ? 1 : 0.45 }}>
            <div style={{ color: C.ember, fontWeight: 800, minWidth: 60 }}>{s.numbered ? `${i + 1}.` : "•"}</div><div>{it}</div>
          </div>
        </Rise>
      ) : null)}
    </AbsoluteFill>
  );
};

// An email redrawn large. cue.mark = words in the body to highlight while they are discussed.
const EmailShot = ({ s }) => {
  const f = useCurrentFrame();
  const mark = latest(s.cues, f, "mark", null);
  const body = s.body;
  const i = mark ? body.indexOf(mark) : -1;
  const size = s.small ? 35 : 40;
  return (
    <AbsoluteFill style={{ background: C.paper2, alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ width: 1680, borderRadius: 22, background: C.white, boxShadow: "0 30px 80px rgba(21,35,45,.22)", overflow: "hidden" }}>
        <div style={{ padding: "26px 46px", background: "#f7f9f8", borderBottom: `2px solid ${C.line}` }}>
          <div style={{ fontSize: 34, color: C.ink3 }}><b style={{ color: C.ink }}>From:</b> {s.from} &nbsp;&nbsp; <b style={{ color: C.ink }}>To:</b> {s.to}</div>
          <div style={{ fontSize: 46, fontWeight: 800, color: C.ink, marginTop: 12 }}>{s.subject}</div>
        </div>
        <div style={{ padding: "28px 46px 38px", fontSize: size, lineHeight: 1.4, color: C.ink, whiteSpace: "pre-wrap" }}>
          {i >= 0 ? (<>{body.slice(0, i)}<span style={{ background: C.emberSoft, boxShadow: `0 0 0 6px ${C.emberSoft}`, borderRadius: 6, borderBottom: `5px solid ${C.ember}` }}>{mark}</span>{body.slice(i + mark.length)}</>) : body}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// The practice inbox as a big list.
const InboxShot = ({ s }) => (
  <AbsoluteFill style={{ background: C.paper, padding: "120px 150px", fontFamily: FONT }}>
    <Rise><div style={{ fontSize: 72, fontWeight: 800, color: C.ink, marginBottom: 40, letterSpacing: -2 }}>{s.title}</div></Rise>
    {s.items.map((m, i) => (
      <Rise key={i} delay={8 + i * 6}>
        <div style={{ display: "flex", gap: 30, alignItems: "center", padding: "28px 34px", marginBottom: 18, borderRadius: 18, background: m.missing ? "transparent" : C.white, border: m.missing ? `4px dashed ${C.ember}` : `2px solid ${C.line}` }}>
          <div style={{ fontSize: 40, fontWeight: 700, color: m.missing ? C.ember : C.ink, minWidth: 600 }}>{m.to}</div>
          <div style={{ fontSize: 40, color: m.missing ? C.ember : C.ink2 }}>{m.subject}</div>
        </div>
      </Rise>
    ))}
  </AbsoluteFill>
);

const EndShot = ({ s }) => (
  <AbsoluteFill style={{ background: C.ink, alignItems: "center", justifyContent: "center", fontFamily: FONT, textAlign: "center" }}>
    <Rise><Img src={staticFile("logo.png")} style={{ width: 170, height: 170, borderRadius: 34, background: C.white, padding: 12 }} /></Rise>
    <Rise delay={8}><div style={{ marginTop: 44, fontSize: 92, fontWeight: 800, color: C.white, letterSpacing: -2 }}>{s.title}</div></Rise>
    {(s.links || []).map((l, i) => (
      <Rise key={i} delay={16 + i * 6}><div style={{ marginTop: 30, fontSize: 48, color: i === 0 ? C.ember : "rgba(255,255,255,.85)", fontWeight: i === 0 ? 700 : 400 }}>{l}</div></Rise>
    ))}
  </AbsoluteFill>
);

const SHOTS = { title: TitleShot, phone: PhoneShot, image: ImageShot, diagram: DiagramShot, code: CodeShot, terminal: TerminalShot, table: TableShot, bullets: BulletsShot, email: EmailShot, inbox: InboxShot, end: EndShot, ...STYLE_SHOTS };

/* ---------- frame chrome ---------- */

const ChapterTag = ({ label }) => (
  <Rise delay={4} style={{ position: "absolute", bottom: 30, left: 40 }}>
    <div style={{ background: C.ink, color: C.white, fontFamily: FONT, fontSize: 34, fontWeight: 700, padding: "10px 26px", borderRadius: 40 }}>{label}</div>
  </Rise>
);
const Brand = () => (
  <div style={{ position: "absolute", right: 40, bottom: 32, display: "flex", alignItems: "center", gap: 12, opacity: 0.9 }}>
    <Img src={staticFile("logo.png")} style={{ width: 44, height: 44, borderRadius: 10, background: C.white, padding: 3 }} />
    <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: C.ink3 }}>cloudfumes</span>
  </div>
);
const Callout = ({ text, frames }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f, fps, config: { damping: 16 } });
  const out = interpolate(f, [frames - 10, frames], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, display: "flex", justifyContent: "center", opacity: Math.min(p, out) }}>
      <div style={{ background: C.ember, color: C.ink, fontFamily: FONT, fontSize: 50, fontWeight: 800, padding: "18px 40px", borderRadius: 50, transform: `scale(${0.85 + 0.15 * p})`, boxShadow: "0 16px 40px rgba(0,0,0,.25)" }}>{text}</div>
    </div>
  );
};
const Fade = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, XF], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};

export const Tutorial = ({ total, chapters, shots, callouts = [], sfx = [], music }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {shots.map((s, i) => {
        const Shot = SHOTS[s.type] || TitleShot;
        const last = i === shots.length - 1;
        return (
          <Sequence key={i} from={s.from} durationInFrames={s.frames + (last ? 0 : XF)}>
            <Fade><Shot s={s} /></Fade>
          </Sequence>
        );
      })}
      {callouts.map((c, i) => (
        <Sequence key={`k${i}`} from={c.from} durationInFrames={Math.max(20, c.frames)}><Callout text={c.text} frames={Math.max(20, c.frames)} /></Sequence>
      ))}
      {chapters.map((c, i) => (
        <Sequence key={`c${i}`} from={c.from} durationInFrames={c.frames}>
          {c.label ? <ChapterTag label={c.label} /> : null}
          {c.audio ? <Audio src={staticFile(c.audio)} /> : null}
        </Sequence>
      ))}
      {sfx.map((e, i) => (
        <Sequence key={`s${i}`} from={e.at} durationInFrames={45}><Audio src={staticFile(`sfx/${e.name}.wav`)} volume={e.vol} /></Sequence>
      ))}
      <Brand />
      {music ? <Audio src={staticFile(music)} loop volume={(f) => interpolate(f, [0, 30, total - 2 * fps, total], [0, 0.045, 0.045, 0], clamp)} /> : null}
    </AbsoluteFill>
  );
};
