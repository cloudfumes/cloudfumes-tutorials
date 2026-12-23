// CloudFumes "explainer" look (16:9, dark). Built for 12-15 minute teaching videos:
// one growing diagram per idea, code typed next to a terminal, a progress tracker and a section tag.
// Every element appears when the narration line that names it starts (cue.show / cue.reveal etc.).
import React from "react";
import { WSHOTS } from "./World.jsx";
import { XCall } from "./Call.jsx";
import { XTwice } from "./Twice.jsx";
import { XPeel } from "./Peel.jsx";
import { XMotion } from "./Motion.jsx";
import { AbsoluteFill, Sequence, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";

const FPS = 30;
const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const HAND = '"Caveat", cursive';
const K = {
  bg: "#0a1020", card: "#121a2e", card2: "#18223b", line: "#283453", text: "#ffffff", dim: "#93a0bd", faint: "#5d6a88",
  orange: "#f46b2a", teal: "#2dd4bf", blue: "#60a5fa", red: "#f05252", green: "#34d399", yellow: "#fbbf24", purple: "#a78bfa",
};
const COLORS = { orange: K.orange, teal: K.teal, blue: K.blue, red: K.red, green: K.green, yellow: K.yellow, purple: K.purple, grey: "#64748b" };
const col = (c) => COLORS[c] || c || K.blue;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const XF = 8;
const p = (f, a, b) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

// When did element `id` first appear? (frames from shot start, or null if not yet)
const shownAt = (s, id) => {
  if ((s.initial || []).includes(id)) return 0;
  for (const c of s.cues || []) if ((c.show || []).includes(id)) return c.at;
  return null;
};
const latest = (cues, f, key, fb) => { let v = fb; (cues || []).forEach((c) => { if (f >= c.at && c[key] !== undefined) v = c[key]; }); return v; };
const since = (cues, f, key) => { let at = 0; (cues || []).forEach((c) => { if (f >= c.at && c[key] !== undefined) at = c.at; }); return f - at; };

// "Text with ==accent== words"
const Accent = ({ text, color = K.orange }) => (
  <>{String(text).split(/(==[^=]+==)/).map((t, i) => t.startsWith("==") ? <span key={i} style={{ color }}>{t.slice(2, -2)}</span> : <span key={i}>{t}</span>)}</>
);

/* ---------- chrome ---------- */
const Backdrop = ({ glow = "teal" }) => (
  <AbsoluteFill style={{ background: K.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 78% 18%, ${glow === "orange" ? "rgba(244,107,42,.16)" : "rgba(45,212,191,.12)"}, transparent 45%), radial-gradient(circle at 15% 90%, rgba(96,165,250,.10), transparent 40%)` }} />
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.07) 1.2px, transparent 1.2px)", backgroundSize: "36px 36px" }} />
  </AbsoluteFill>
);
const Title = ({ s, f }) => s.title ? (
  <div style={{ position: "absolute", left: 90, top: 70, right: 420, fontFamily: FONT, fontWeight: 800, fontSize: s.titleSize || 72, color: K.text, letterSpacing: -1.5, opacity: p(f, 0, 12), transform: `translateY(${(1 - p(f, 0, 12)) * 16}px)` }}>
    <Accent text={latest(s.cues, f, "title", s.title)} />
  </div>
) : null;
const Tag = ({ text }) => text ? (
  <div style={{ position: "absolute", right: 60, top: 64, border: `2px solid ${K.orange}`, color: K.orange, borderRadius: 30, padding: "8px 22px", fontFamily: MONO, fontSize: 26, fontWeight: 700, letterSpacing: 2 }}>{text}</div>
) : null;
const Tracker = ({ items, current }) => items && items.length ? (
  <div style={{ position: "absolute", right: 60, bottom: 46, display: "flex", gap: 10 }}>
    {items.map((t, i) => {
      const done = i < current, now = i === current;
      return (
        <div key={i} style={{ width: 150, padding: "8px 12px", borderRadius: 10, background: now ? "rgba(244,107,42,.16)" : K.card, border: `2px solid ${now ? K.orange : done ? "#2c5a4f" : K.line}`, fontFamily: MONO }}>
          <div style={{ fontSize: 18, color: now ? K.orange : K.faint, letterSpacing: 1.5, fontWeight: 700 }}>{t}</div>
          <div style={{ fontSize: 24, color: done ? K.green : now ? K.orange : K.faint, fontWeight: 800 }}>{done ? "✓" : now ? "●" : "–"}</div>
        </div>
      );
    })}
  </div>
) : null;
const Brand = () => (
  <div style={{ position: "absolute", left: 60, bottom: 50, display: "flex", alignItems: "center", gap: 12, opacity: 0.85 }}>
    <Img src={staticFile("logo.png")} style={{ width: 42, height: 42, borderRadius: 10, background: "#fff", padding: 3 }} />
    <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: K.dim }}>cloudfumes</span>
  </div>
);

/* ---------- building blocks ---------- */
const Icon = ({ icon, color, size = 64 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.26, background: col(color), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: size * ([...String(icon)].length > 2 ? 0.3 : [...String(icon)].length > 1 ? 0.4 : 0.56), color: "#0a1020", flexShrink: 0 }}>{icon}</div>
);
const Node = ({ n, f, at, hot, dim }) => {
  const { fps } = useVideoConfig();
  const k = spring({ frame: f - at, fps, config: { damping: 18, mass: 0.6 } });
  const pulse = hot ? 0.5 + 0.5 * Math.sin(f / 5) : 0;
  return (
    <div style={{ position: "absolute", left: n.x, top: n.y, width: n.w || 380, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * k})`, opacity: k * (dim ? 0.35 : 1) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 22px", background: n.fill ? `${col(n.fill)}22` : K.card, border: `2px solid ${hot ? K.orange : n.fill ? col(n.fill) : K.line}`, borderRadius: 18, boxShadow: hot ? `0 0 ${20 + 20 * pulse}px rgba(244,107,42,.45)` : "0 10px 30px rgba(0,0,0,.35)" }}>
        {n.icon ? <Icon icon={n.icon} color={n.color} /> : null}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: n.size || 38, color: K.text, lineHeight: 1.1 }}><Accent text={n.label} /></div>
          {n.sub ? <div style={{ fontFamily: FONT, fontSize: 28, color: K.dim, marginTop: 4 }}>{n.sub}</div> : null}
        </div>
      </div>
    </div>
  );
};
const Edge = ({ e, a, b, f, at, color }) => {
  const t = p(f - at, 0, 16);
  const x1 = a.x + (e.dx1 || 0), y1 = a.y + (e.dy1 || 0), x2 = b.x + (e.dx2 || 0), y2 = b.y + (e.dy2 || 0);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const c = col(color || e.color || "grey");
  const dots = [0, 0.33, 0.66].map((o) => ((f / 40 + o) % 1));
  return (
    <g opacity={t}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth="4" strokeDasharray={e.dashed ? "12 10" : len} strokeDashoffset={e.dashed ? 0 : len * (1 - t)} />
      {t > 0.95 && !e.still ? dots.map((d, i) => <circle key={i} cx={x1 + (x2 - x1) * d} cy={y1 + (y2 - y1) * d} r="7" fill={e.color ? c : K.orange} />) : null}
      {e.label && t > 0.9 ? <text x={(x1 + x2) / 2 + (e.lx || 0)} y={(y1 + y2) / 2 + (e.ly || -14)} fill={K.dim} fontFamily={MONO} fontSize="26" textAnchor="middle">{e.label}</text> : null}
    </g>
  );
};
const Note = ({ n, f, at }) => {
  const k = p(f - at, 0, 10);
  const styles = {
    chip: { fontFamily: MONO, fontSize: 28, color: K.teal, background: "rgba(45,212,191,.10)", border: `2px solid rgba(45,212,191,.45)`, padding: "8px 16px", borderRadius: 10 },
    warn: { fontFamily: MONO, fontSize: 28, color: "#fda4a4", background: "rgba(240,82,82,.12)", border: `2px solid rgba(240,82,82,.5)`, padding: "8px 16px", borderRadius: 10 },
    ok: { fontFamily: MONO, fontSize: 28, color: K.green, background: "rgba(52,211,153,.12)", border: `2px solid rgba(52,211,153,.5)`, padding: "8px 16px", borderRadius: 10 },
    hand: { fontFamily: HAND, fontSize: n.size || 54, color: K.orange, fontWeight: 700 },
    big: { fontFamily: FONT, fontSize: n.size || 56, color: K.text, fontWeight: 800 },
  };
  return <div style={{ position: "absolute", left: n.x, top: n.y, opacity: k, transform: `translateY(${(1 - k) * 12}px) rotate(${n.kind === "hand" ? -3 : 0}deg)`, whiteSpace: "pre", ...styles[n.kind || "chip"] }}><Accent text={n.text} color={K.orange} /></div>;
};
const Group = ({ g, f, at }) => {
  const k = p(f - at, 0, 14);
  return (
    <div style={{ position: "absolute", left: g.x, top: g.y, width: g.w, height: g.h, border: `3px dashed ${g.color ? col(g.color) : "#3b4a6e"}`, borderRadius: 24, opacity: k, background: g.color ? `${col(g.color)}0d` : "rgba(255,255,255,.015)" }}>
      <div style={{ position: "absolute", left: 24, top: -22, background: K.bg, padding: "0 12px", fontFamily: MONO, fontSize: 24, fontWeight: 700, letterSpacing: 2, color: g.color ? col(g.color) : K.dim }}>{g.label}</div>
    </div>
  );
};
const Stamp = ({ text, f, at, x, y, color = K.red }) => {
  const k = p(f - at, 0, 6);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-8deg) scale(${2.2 - 1.2 * k})`, opacity: k, border: `8px solid ${color}`, color, fontFamily: FONT, fontWeight: 900, fontSize: 92, padding: "4px 30px", borderRadius: 16, letterSpacing: 4, background: "rgba(10,16,32,.6)" }}>{text}</div>;
};

/* ---------- shots ---------- */

// Big title card: "AWS ==IAM== in 15 minutes" + optional row of chips that light up.
const XTitle = ({ s }) => {
  const f = useCurrentFrame();
  const words = String(s.text).split(" ");
  const lit = latest(s.cues, f, "lit", -1);
  return (
    <AbsoluteFill>
      <Backdrop glow="orange" />
      <div style={{ position: "absolute", left: 120, top: s.chips ? 260 : 340, right: 120, fontFamily: FONT, fontWeight: 900, fontSize: s.size || 150, lineHeight: 1, color: K.text, letterSpacing: -4, textTransform: "uppercase" }}>
        {words.map((w, i) => { const k = p(f - i * 3, 0, 10); const hot = w.startsWith("=="); return <span key={i} style={{ display: "inline-block", marginRight: 34, opacity: k, transform: `translateY(${(1 - k) * 40}px)`, color: hot ? K.orange : K.text }}>{w.replace(/==/g, "")}</span>; })}
      </div>
      {s.sub ? <div style={{ position: "absolute", left: 124, top: s.chips ? 600 : 680, fontFamily: FONT, fontSize: 46, color: K.dim, opacity: p(f, 14, 26) }}>{s.sub}</div> : null}
      {s.chips ? <div style={{ position: "absolute", left: 124, top: 720, display: "flex", gap: 22 }}>
        {s.chips.map((c, i) => { const on = i <= lit; return <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 24px", borderRadius: 16, background: on ? K.card2 : K.card, border: `2px solid ${on ? col(c.color) : K.line}`, opacity: on ? 1 : 0.45, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: K.text }}><Icon icon={c.icon} color={c.color} size={46} />{c.t}</div>; })}
      </div> : null}
    </AbsoluteFill>
  );
};

// Growing diagram: nodes / edges / notes / groups appear on cue.show; cue.hot pulses one node; cue.dim fades others.
const XStage = ({ s }) => {
  const f = useCurrentFrame();
  const nodes = Object.fromEntries((s.nodes || []).map((n) => [n.id, n]));
  const hot = latest(s.cues, f, "hot", null);
  const focus = latest(s.cues, f, "focus", null);
  const stamp = latest(s.cues, f, "stamp", null);
  return (
    <AbsoluteFill>
      <Backdrop glow={s.glow} />
      <Title s={s} f={f} />
      {(s.groups || []).map((g) => { const at = shownAt(s, g.id); return at === null || f < at ? null : <Group key={g.id} g={g} f={f} at={at} />; })}
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        {(s.edges || []).map((e, i) => {
          const id = e.id || `${e.from}>${e.to}`; const at = shownAt(s, id);
          if (at === null || f < at || !nodes[e.from] || !nodes[e.to]) return null;
          return <Edge key={i} e={e} a={nodes[e.from]} b={nodes[e.to]} f={f} at={at} />;
        })}
      </svg>
      {(s.nodes || []).map((n) => { const at = shownAt(s, n.id); return at === null || f < at ? null : <Node key={n.id} n={n} f={f} at={at} hot={hot === n.id || (Array.isArray(hot) && hot.includes(n.id))} dim={focus && !focus.includes(n.id)} />; })}
      {(s.notes || []).map((n) => { const at = shownAt(s, n.id); return at === null || f < at ? null : <Note key={n.id} n={n} f={f} at={at} />; })}
      {stamp ? <Stamp text={stamp.text} x={stamp.x} y={stamp.y} color={stamp.ok ? K.green : K.red} f={f} at={f - since(s.cues, f, "stamp")} /> : null}
    </AbsoluteFill>
  );
};

// Editor + terminal. editor.lines: [{t, at: cueIndex}] typed char by char from that cue; cue.hl = [from, to] line range.
// terminal.lines: [{t, at, kind: cmd|out|ok|err|dim}].
const syntax = (t) => {
  const parts = String(t).split(/("(?:[^"\\]|\\.)*"|#.*$|\/\/.*$|\b(?:Allow|Deny|true|false)\b)/);
  return parts.map((x, i) => x.startsWith('"') ? <span key={i} style={{ color: "#a5e3c9" }}>{x}</span> : (x.startsWith("#") || x.startsWith("//")) ? <span key={i} style={{ color: K.faint }}>{x}</span> : /^(Allow|true)$/.test(x) ? <span key={i} style={{ color: K.green }}>{x}</span> : /^(Deny|false)$/.test(x) ? <span key={i} style={{ color: K.red }}>{x}</span> : <span key={i}>{x}</span>);
};
const Win = ({ title, x, y, w, h, children, k }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: "#0d1426", border: `2px solid ${K.line}`, borderRadius: 18, overflow: "hidden", opacity: k, transform: `translateY(${(1 - k) * 20}px)`, boxShadow: "0 20px 50px rgba(0,0,0,.45)" }}>
    <div style={{ height: 52, background: K.card, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", borderBottom: `2px solid ${K.line}` }}>
      {["#f05252", "#fbbf24", "#34d399"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
      <div style={{ marginLeft: 14, fontFamily: MONO, fontSize: 24, color: K.dim }}>{title}</div>
    </div>
    <div style={{ padding: "22px 26px" }}>{children}</div>
  </div>
);
const XCode = ({ s }) => {
  const f = useCurrentFrame();
  const cues = s.cues || [];
  const cueAt = (i) => (cues[i] ? cues[i].at : 0);
  const hl = latest(cues, f, "hl", null);
  const ed = s.editor, tm = s.terminal;
  const edW = tm ? (s.split || 1060) : 1740;
  const fs = ed && ed.size ? ed.size : 32;
  return (
    <AbsoluteFill>
      <Backdrop />
      <Title s={s} f={f} />
      {ed ? <Win title={ed.file} x={90} y={s.title ? 190 : 120} w={edW} h={s.title ? 690 : 760} k={p(f, 0, 12)}>
        {ed.lines.map((l, i) => {
          const start = cueAt(l.at || 0) + (l.d || 0);
          const chars = Math.floor(Math.max(0, f - start) * 2.2);
          if (f < start) return null;
          const shown = l.t.slice(0, chars);
          const inHl = hl && i >= hl[0] && i <= hl[1];
          return <div key={i} style={{ fontFamily: MONO, fontSize: fs, lineHeight: 1.5, color: "#dbe4f5", whiteSpace: "pre", background: inHl ? "rgba(244,107,42,.14)" : "transparent", borderLeft: `5px solid ${inHl ? K.orange : "transparent"}`, paddingLeft: 12, marginLeft: -17 }}>{syntax(shown)}{chars < l.t.length ? <span style={{ background: K.orange }}> </span> : null}</div>;
        })}
      </Win> : null}
      {tm ? <Win title={tm.title || "terminal"} x={ed ? 90 + edW + 30 : 90} y={s.title ? 190 : 120} w={ed ? 1740 - edW - 30 : 1740} h={s.title ? 690 : 760} k={p(f, 4, 16)}>
        {tm.lines.map((l, i) => {
          const start = cueAt(l.at || 0) + (l.d || 0);
          if (f < start) return null;
          const k = p(f - start, 0, 6);
          const color = { cmd: "#ffffff", out: "#b8c4dc", ok: K.green, err: "#fda4a4", dim: K.faint }[l.kind || "out"];
          const txt = l.kind === "cmd" ? l.t.slice(0, Math.floor((f - start) * 2.4)) : l.t;
          return <div key={i} style={{ fontFamily: MONO, fontSize: tm.size || 28, lineHeight: 1.45, color, opacity: k, whiteSpace: "pre-wrap" }}>{l.kind === "cmd" ? <span style={{ color: K.orange }}>$ </span> : null}{txt}</div>;
        })}
      </Win> : null}
      {s.illustrative ? <div style={{ position: "absolute", left: ed ? 90 + edW + 30 : 90, top: s.title ? 900 : 900, fontFamily: MONO, fontSize: 24, color: K.yellow, border: `2px solid rgba(251,191,36,.5)`, borderRadius: 8, padding: "4px 12px", opacity: p(f, 10, 20) }}>illustrative output</div> : null}
      {(s.notes || []).map((n) => { const at = shownAt(s, n.id); return at === null || f < at ? null : <Note key={n.id} n={n} f={f} at={at} />; })}
    </AbsoluteFill>
  );
};

// Real screenshot in a window (video/assets/shots/<img>). Cues: { zoom: [cx, cy, scale] } in image fractions, { show } for notes.
const XShot = ({ s }) => {
  const f = useCurrentFrame();
  const W = 1740, H = 758, iw = W - 4, ih = iw * s.ratio;
  let z = [0.5, 0.5, 1];
  for (const c of s.cues || []) if (c.zoom && f >= c.at) { const k = interpolate(f - c.at, [0, 26], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }); z = z.map((v, i) => v + (c.zoom[i] - v) * k); }
  const fit = Math.min(1, (H - 54) / ih), sc = fit * z[2];
  const tx = interpolate(z[2], [1, 1.2], [(iw - iw * fit) / 2, iw / 2 - z[0] * iw * sc], clamp), ty = interpolate(z[2], [1, 1.2], [0, (H - 54) / 2 - z[1] * ih * sc], clamp);
  return (
    <AbsoluteFill>
      <Backdrop />
      <Title s={s} f={f} />
      <div style={{ position: "absolute", left: 90, top: 178, width: W, height: H, borderRadius: 18, overflow: "hidden", background: "#111217", border: `2px solid ${K.line}`, boxSizing: "border-box", opacity: p(f, 0, 12) }}>
        <div style={{ height: 50, background: K.card, display: "flex", alignItems: "center", padding: "0 22px", fontFamily: MONO, fontSize: 24, color: K.dim }}>{s.file}</div>
        <div style={{ position: "relative", width: iw, height: H - 54, overflow: "hidden" }}>
          <Img src={staticFile(`shots/${s.img}`)} style={{ position: "absolute", left: 0, top: 0, width: iw, height: ih, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${sc})` }} />
        </div>
      </div>
      {(s.notes || []).map((n) => { const at = shownAt(s, n.id); return at === null || f < at ? null : <Note key={n.id} n={n} f={f} at={at} />; })}
    </AbsoluteFill>
  );
};

// Line chart from recorded data: { data: [[t, v]], yMax, unit, xLabel, limit: { v, t }, marks: [{ id, t, text, color }] }. Cue: { upto: t } draws the line to that time.
const XChart = ({ s }) => {
  const f = useCurrentFrame();
  const L = 220, T = 250, W = 1540, H = 560, t0 = s.data[0][0], t1 = s.data[s.data.length - 1][0];
  const X = (t) => L + ((t - t0) / (t1 - t0)) * W, Y = (v) => T + H - (v / s.yMax) * H;
  let up = t0;
  for (const c of s.cues || []) if (c.upto !== undefined && f >= c.at) up = interpolate(f - c.at, [0, 40], [up, c.upto], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const at = (t) => { for (let i = 1; i < s.data.length; i++) if (t <= s.data[i][0]) { const [a, b] = [s.data[i - 1], s.data[i]]; return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]); } return s.data[s.data.length - 1][1]; };
  const pts = [...s.data.filter((d) => d[0] < up), [up, at(up)]], line = pts.map((d) => `${X(d[0])},${Y(d[1])}`).join(" ");
  const c = col(s.color || "red"), ticks = [0, 0.5, 1].map((k) => k * s.yMax);
  return (
    <AbsoluteFill>
      <Backdrop />
      <Title s={s} f={f} />
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: p(f, 0, 12) }}>
        {ticks.map((v) => <g key={v}><line x1={L} x2={L + W} y1={Y(v)} y2={Y(v)} stroke={K.line} strokeWidth="2" /><text x={L - 20} y={Y(v) + 9} textAnchor="end" fontFamily={MONO} fontSize="26" fill={K.dim}>{v}{s.unit}</text></g>)}
        {(s.xTicks || []).map((t) => <text key={t} x={X(t)} y={T + H + 44} textAnchor="middle" fontFamily={MONO} fontSize="26" fill={K.dim}>{t}s</text>)}
        {s.limit ? <g><line x1={L} x2={L + W} y1={Y(s.limit.v)} y2={Y(s.limit.v)} stroke={K.yellow} strokeWidth="4" strokeDasharray="14 10" /><text x={L + W} y={Y(s.limit.v) - 14} textAnchor="end" fontFamily={MONO} fontSize="28" fontWeight="700" fill={K.yellow}>{s.limit.t}</text></g> : null}
        <polygon points={`${X(t0)},${Y(0)} ${line} ${X(up)},${Y(0)}`} fill={c} opacity="0.16" />
        <polyline points={line} fill="none" stroke={c} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={X(up)} cy={Y(at(up))} r="12" fill={c} />
        {(s.marks || []).map((m) => { const a = shownAt(s, m.id); if (a === null || f < a) return null; const k = p(f - a, 0, 12), w = m.text.length * 17.5 + 36, x = X(m.t), y = T + (m.dy || 0);
          return <g key={m.id} opacity={k}><line x1={x} x2={x} y1={y + 26} y2={T + H} stroke={col(m.color)} strokeWidth="3" strokeDasharray="6 8" /><rect x={x - w / 2} y={y - 30} width={w} height="54" rx="12" fill={K.bg} stroke={col(m.color)} strokeWidth="3" /><text x={x} y={y + 7} textAnchor="middle" fontFamily={MONO} fontSize="28" fontWeight="700" fill={col(m.color)}>{m.text}</text></g>; })}
      </svg>
      {s.foot ? <div style={{ position: "absolute", left: 90, top: 888, fontFamily: MONO, fontSize: 24, color: K.faint }}>{s.foot}</div> : null}
    </AbsoluteFill>
  );
};

// Mistake cards with WRONG stamps (cue.stamp = index).
const XMistakes = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", s.cards.length);
  const st = [];
  (s.cues || []).forEach((c) => { if (c.stamp !== undefined && f >= c.at) st[c.stamp] = c.at; });
  return (
    <AbsoluteFill>
      <Backdrop glow="orange" />
      {s.title ? <Title s={s} f={f} /> : null}
      {s.cards.map((c, i) => {
        const at = (s.cues || []).find((x) => x.reveal > i); const k = i < shown ? p(f - (at ? at.at : 0), 0, 12) : 0;
        const x = 120 + i * 860;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 300, width: 800, height: 400, background: K.card, border: `2px solid ${K.line}`, borderRadius: 24, padding: "34px 40px", opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
            <div style={{ fontFamily: MONO, fontSize: 26, color: K.faint, letterSpacing: 3 }}>{c.k}</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56, color: K.text, marginTop: 18, lineHeight: 1.15 }}><Accent text={c.t} /></div>
            {st[i] !== undefined ? <Stamp text={c.stamp || "WRONG"} x={560} y={330} f={f} at={st[i]} /> : null}
          </div>
        );
      })}
      {(s.notes || []).map((n) => { const at = shownAt(s, n.id); return at === null || f < at ? null : <Note key={n.id} n={n} f={f} at={at} />; })}
    </AbsoluteFill>
  );
};

// Comparison table, rows appear on cue.row (count).
const XTable = ({ s }) => {
  const f = useCurrentFrame();
  const rows = latest(s.cues, f, "row", s.rows.length);
  const cw = s.colW || [360, ...s.head.slice(1).map(() => (1740 - 360) / (s.head.length - 1))];
  return (
    <AbsoluteFill>
      <Backdrop />
      <Title s={s} f={f} />
      <div style={{ position: "absolute", left: 90, top: 200, width: 1740 }}>
        <div style={{ display: "flex", gap: 10 }}>
          {s.head.map((h, i) => <div key={i} style={{ width: cw[i], padding: "16px 20px", borderRadius: 12, background: i === 0 ? "transparent" : `${col((s.colors || [])[i] || "blue")}33`, borderTop: i === 0 ? "none" : `5px solid ${col((s.colors || [])[i] || "blue")}`, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: K.text, opacity: p(f, i * 3, i * 3 + 10) }}>{h}</div>)}
        </div>
        {s.rows.map((r, ri) => {
          const at = (s.cues || []).find((c) => c.row > ri); const k = ri < rows ? p(f - (at ? at.at : 0), 0, 10) : 0;
          return <div key={ri} style={{ display: "flex", gap: 10, marginTop: 10, opacity: k, transform: `translateX(${(1 - k) * -20}px)` }}>
            {r.map((c, ci) => <div key={ci} style={{ width: cw[ci], padding: "14px 20px", borderRadius: 12, background: ci === 0 ? "transparent" : K.card, border: ci === 0 ? "none" : `2px solid ${K.line}`, fontFamily: ci === 0 ? MONO : FONT, fontSize: ci === 0 ? 26 : 32, color: ci === 0 ? K.dim : K.text, letterSpacing: ci === 0 ? 1.5 : 0, lineHeight: 1.2, display: "flex", alignItems: "center" }}><Accent text={c} /></div>)}
          </div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// Checklist: items tick on cue.item (count); the newest item's detail card shows on the left.
const XCheck = ({ s }) => {
  const f = useCurrentFrame();
  const n = latest(s.cues, f, "item", 0);
  const cur = s.items[Math.max(0, n - 1)];
  const at = f - since(s.cues, f, "item");
  return (
    <AbsoluteFill>
      <Backdrop />
      <Title s={s} f={f} />
      {n > 0 ? <div key={n} style={{ position: "absolute", left: 90, top: 220, width: 1000, opacity: p(f - at, 0, 10), transform: `translateY(${(1 - p(f - at, 0, 10)) * 20}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "26px 30px", background: K.card, border: `2px solid ${K.line}`, borderRadius: 22 }}>
          <Icon icon={cur.icon} color={cur.color || "orange"} size={80} />
          <div><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, color: K.text }}>{cur.t}</div><div style={{ fontFamily: FONT, fontSize: 32, color: K.dim, marginTop: 4 }}>{cur.sub}</div></div>
        </div>
        {cur.code ? <div style={{ marginTop: 24, background: "#0d1426", border: `2px solid ${K.line}`, borderRadius: 16, padding: "20px 26px", fontFamily: MONO, fontSize: 30, color: "#dbe4f5", whiteSpace: "pre" }}>{syntax(cur.code)}</div> : null}
      </div> : null}
      <div style={{ position: "absolute", right: 90, top: 220, width: 620, background: K.card, border: `2px solid ${K.line}`, borderRadius: 22, padding: "26px 34px", opacity: p(f, 4, 14) }}>
        <div style={{ fontFamily: MONO, fontSize: 26, color: K.faint, letterSpacing: 3, marginBottom: 14 }}>{s.listTitle || "CHECKLIST"}</div>
        {s.items.map((it, i) => <div key={i} style={{ display: "flex", gap: 16, alignItems: "center", fontFamily: FONT, fontSize: 38, fontWeight: 700, color: i < n ? K.text : K.faint, margin: "10px 0" }}><span style={{ color: i < n ? K.green : K.faint, width: 34 }}>{i < n ? "✓" : "○"}</span>{it.t}</div>)}
      </div>
    </AbsoluteFill>
  );
};

export const XSHOTS = { xtitle: XTitle, xstage: XStage, xcode: XCode, xmistakes: XMistakes, xtable: XTable, xcheck: XCheck, xcall: XCall, xtwice: XTwice, xpeel: XPeel, xshot: XShot, xchart: XChart, xmotion: XMotion, ...WSHOTS };

const Fade = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, XF], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};

export const Explainer = ({ total, chapters, shots, sfx = [], music, tracker = [] }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      {shots.map((s, i) => {
        const Shot = XSHOTS[s.type] || XStage;
        const last = i === shots.length - 1;
        return (
          <Sequence key={i} from={s.from} durationInFrames={s.frames + (last ? 0 : XF)}>
            <Fade>
              <Shot s={s} />
              {!["xtitle", "xcall"].includes(s.type) && !s.noTag ? <Tag text={s.tag} /> : null}
              {!["xtitle", "xcall"].includes(s.type) && s.track !== undefined && s.track !== null ? <Tracker items={tracker} current={s.track} /> : null}
              <Brand />
            </Fade>
          </Sequence>
        );
      })}
      {chapters.map((c, i) => (
        <Sequence key={`c${i}`} from={c.from} durationInFrames={c.frames}>{c.audio ? <Audio src={staticFile(c.audio)} /> : null}</Sequence>
      ))}
      {sfx.map((e, i) => (
        <Sequence key={`s${i}`} from={e.at} durationInFrames={45}><Audio src={staticFile(`sfx/${e.name}.wav`)} volume={e.vol} /></Sequence>
      ))}
      {music ? <Audio src={staticFile(music)} loop volume={(f) => interpolate(f, [0, 30, total - 2 * fps, total], [0, 0.04, 0.04, 0], clamp)} /> : null}
    </AbsoluteFill>
  );
};
