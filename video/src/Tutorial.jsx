// CloudFumes tutorial video (16:9). Every time in the props is in frames.
import React from "react";
import {
  AbsoluteFill, Sequence, Audio, Img, staticFile, useCurrentFrame, useVideoConfig,
  interpolate, spring, Easing,
} from "remotion";

export const FPS = 30;
const C = {
  ink: "#15232d", ink2: "#3a4a55", ink3: "#62717b", paper: "#f4f6f3", paper2: "#e7ece9", line: "#c9d3ce",
  teal: "#0f7a6c", tealSoft: "#d6ebe6", ember: "#e39b2d", emberSoft: "#fbeed8", white: "#ffffff",
  code: "#0f1a21", codeLine: "#1c2b35",
};
const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.inOut(Easing.cubic);

const useIn = (delay = 0) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 200, mass: 0.7 } });
};
const Rise = ({ delay = 0, children, style }) => {
  const p = useIn(delay);
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, ...style }}>{children}</div>;
};

/* ---------- shots ---------- */

const TitleShot = ({ s }) => (
  <AbsoluteFill style={{ background: s.dark ? C.ink : C.paper, justifyContent: "center", padding: "0 180px", fontFamily: FONT }}>
    {s.kicker ? <Rise><div style={{ color: C.ember, fontSize: 40, fontWeight: 700, letterSpacing: 1 }}>{s.kicker}</div></Rise> : null}
    <Rise delay={6}><div style={{ color: s.dark ? C.white : C.ink, fontSize: 104, fontWeight: 800, lineHeight: 1.04, letterSpacing: -3, marginTop: 18 }}>{s.title}</div></Rise>
    {s.sub ? <Rise delay={14}><div style={{ color: s.dark ? "rgba(255,255,255,.75)" : C.ink2, fontSize: 44, marginTop: 30, maxWidth: 1300, lineHeight: 1.3 }}>{s.sub}</div></Rise> : null}
  </AbsoluteFill>
);

const PhoneShot = ({ s }) => {
  const f = useCurrentFrame();
  const drop = useIn(12);
  const glow = interpolate(f, [0, 20], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #1d3340 0%, #0b1217 70%)", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ width: 520, height: 940, borderRadius: 70, background: "#05090c", border: "10px solid #26333b", boxShadow: `0 0 ${120 * glow}px rgba(120,200,190,.25)`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", color: "rgba(255,255,255,.9)", fontSize: 130, fontWeight: 300 }}>{s.time}</div>
        <div style={{ position: "absolute", top: 290, width: "100%", textAlign: "center", color: "rgba(255,255,255,.6)", fontSize: 30 }}>{s.date}</div>
        <div style={{
          position: "absolute", left: 26, right: 26, top: 400, padding: "26px 28px", borderRadius: 30,
          background: "rgba(245,248,247,.94)", opacity: drop, transform: `translateY(${(1 - drop) * -60}px)`,
        }}>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <Img src={staticFile("logo.png")} style={{ width: 44, height: 44, borderRadius: 10 }} />
            <div style={{ fontSize: 24, color: C.ink3, fontWeight: 600 }}>{s.app}</div>
            <div style={{ marginLeft: "auto", fontSize: 22, color: C.ink3 }}>now</div>
          </div>
          <div style={{ marginTop: 14, fontSize: 30, fontWeight: 800, color: C.ink }}>{s.title}</div>
          <div style={{ marginTop: 6, fontSize: 27, color: C.ink2, lineHeight: 1.3 }}>{s.body}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A screenshot in a window frame; the camera moves from one rectangle of it to another.
// Rects are fractions of the image: {x, y, w, h}. Highlights are rects drawn on top.
const ImageShot = ({ s }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const W = 1760, H = 990; // window area
  const t = ease(interpolate(f, [8, Math.max(20, Math.min(durationInFrames * 0.45, 75))], [0, 1], clamp));
  const a = s.start || { x: 0, y: 0, w: 1, h: 1 };
  const b = s.end || a;
  const r = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t };
  const scale = Math.min(1 / r.w, 1 / r.h);
  const tx = -r.x * W * scale + (W - r.w * W * scale) / 2;
  const ty = -r.y * H * scale + (H - r.h * H * scale) / 2;
  const hl = interpolate(f, [30, 45], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: C.paper2, alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: W, height: H + 44, borderRadius: 18, overflow: "hidden", background: C.white, boxShadow: "0 30px 80px rgba(21,35,45,.25)", border: `1px solid ${C.line}` }}>
        <div style={{ height: 44, background: "#e9eeeb", display: "flex", alignItems: "center", gap: 10, padding: "0 18px", fontFamily: FONT }}>
          {["#e5675e", "#e9b949", "#5cbf6a"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
          <div style={{ marginLeft: 18, background: C.white, borderRadius: 8, padding: "5px 16px", fontSize: 20, color: C.ink3, minWidth: 520 }}>{s.url || ""}</div>
        </div>
        <div style={{ width: W, height: H, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${scale})` }}>
            <Img src={staticFile(s.src)} style={{ width: W, height: H }} />
            {(s.highlights || []).map((h, i) => (
              <div key={i} style={{
                position: "absolute", left: h.x * W - 8, top: h.y * H - 8, width: h.w * W + 16, height: h.h * H + 16,
                border: `${5 / scale}px solid ${C.ember}`, borderRadius: 14 / scale, opacity: hl,
                boxShadow: `0 0 0 ${2000}px rgba(21,35,45,${0.28 * hl})`,
              }} />
            ))}
          </div>
        </div>
      </div>
      {s.caption ? (
        <div style={{ position: "absolute", bottom: 64, left: "50%", transform: "translateX(-50%)", background: C.ink, color: C.white, fontFamily: FONT, fontSize: 34, fontWeight: 600, padding: "14px 30px", borderRadius: 40, opacity: interpolate(f, [15, 25], [0, 1], clamp) }}>{s.caption}</div>
      ) : null}
    </AbsoluteFill>
  );
};

// Boxes and arrows, appearing one by one. Node positions are in a 1600x800 grid.
const DiagramShot = ({ s }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const step = Math.max(6, Math.min(24, (durationInFrames * 0.6) / (s.nodes.length + 1)));
  const byId = Object.fromEntries(s.nodes.map((n, i) => [n.id, { ...n, i }]));
  const NW = 300, NH = 120;
  const tone = (t) => (t === "ember" ? [C.emberSoft, C.ember] : t === "ink" ? [C.ink, C.ink] : t === "muted" ? [C.paper2, C.ink3] : [C.tealSoft, C.teal]);
  return (
    <AbsoluteFill style={{ background: C.paper, fontFamily: FONT }}>
      {s.title ? <div style={{ position: "absolute", top: 70, left: 160, fontSize: 52, fontWeight: 800, color: C.ink }}>{s.title}</div> : null}
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <defs><marker id="arr" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill={C.ink3} /></marker></defs>
        {s.edges.map(([a, b, label], i) => {
          const A = byId[a], B = byId[b];
          const at = Math.max(A.i, B.i) * step + 8;
          const p = interpolate(f, [at, at + 12], [0, 1], clamp);
          const x1 = 160 + A.x + NW / 2, y1 = 200 + A.y + NH / 2, x2 = 160 + B.x + NW / 2, y2 = 200 + B.y + NH / 2;
          const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
          const cut = (Math.abs(dx) * NH > Math.abs(dy) * NW) ? (NW / 2) * len / Math.abs(dx) : (NH / 2) * len / Math.abs(dy);
          const sx = x1 + (dx / len) * cut, sy = y1 + (dy / len) * cut;
          const ex = x2 - (dx / len) * (cut + 6), ey = y2 - (dy / len) * (cut + 6);
          return (
            <g key={i} opacity={p}>
              <line x1={sx} y1={sy} x2={sx + (ex - sx) * p} y2={sy + (ey - sy) * p} stroke={C.ink3} strokeWidth="4" markerEnd={p > 0.95 ? "url(#arr)" : undefined} strokeDasharray={label === "spam" ? "10 8" : undefined} />
              {label ? <text x={(sx + ex) / 2 + 14} y={(sy + ey) / 2 + (ey > sy ? 34 : -16)} fontSize="26" fontWeight="700" fill={C.ink2} fontFamily={FONT} stroke={C.paper} strokeWidth="10" paintOrder="stroke">{label}</text> : null}
            </g>
          );
        })}
      </svg>
      {s.nodes.map((n, i) => {
        const [bg, fg] = tone(n.tone);
        const p = spring({ frame: f - i * step, fps: FPS, config: { damping: 14, mass: 0.6 } });
        return (
          <div key={n.id} style={{
            position: "absolute", left: 160 + n.x, top: 200 + n.y, width: NW, height: NH, borderRadius: 22,
            background: bg, border: `4px solid ${fg}`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
            padding: "0 18px", fontSize: 32, fontWeight: 700, color: n.tone === "ink" ? C.white : C.ink, lineHeight: 1.15,
            opacity: Math.min(1, p * 1.5), transform: `scale(${0.7 + 0.3 * p})`,
          }}>{n.label}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// Code with line numbers; highlighted line ranges move through the shot.
const paint = (line) => {
  const out = [];
  const re = /(\/\/.*$)|(`[^`]*`|'[^']*'|"[^"]*")|\b(const|let|return|if|throw|new|await|async|function|true|false|null)\b/g;
  let last = 0, m;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(<span key={last}>{line.slice(last, m.index)}</span>);
    const color = m[1] ? "#7f9aa8" : m[2] ? "#f0c58a" : "#7fd1c2";
    out.push(<span key={m.index} style={{ color, fontStyle: m[1] ? "italic" : "normal" }}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(<span key={last}>{line.slice(last)}</span>);
  return out;
};
const CodeShot = ({ s }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const lines = s.code.replace(/\n$/, "").split("\n");
  const ranges = s.highlight || [];
  const per = durationInFrames / Math.max(1, ranges.length);
  const cur = ranges[Math.min(ranges.length - 1, Math.floor(f / per))];
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(lines.length > 26 ? 24 : lines.length > 20 ? 27 : 31, Math.floor(1540 / (longest * 0.61)));
  const lh = size * 1.5;
  // keep the highlighted block in view
  const focus = cur ? (cur[0] + cur[1]) / 2 : 1;
  const visible = Math.floor(860 / lh);
  const top = Math.max(0, Math.min(lines.length - visible, Math.round(focus - visible / 2)));
  const shift = lines.length > visible ? top * lh : 0;
  return (
    <AbsoluteFill style={{ background: C.paper2, alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 1720, height: 940, borderRadius: 18, background: C.code, overflow: "hidden", boxShadow: "0 30px 80px rgba(21,35,45,.3)" }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", padding: "0 30px", gap: 16, fontFamily: FONT, color: "rgba(255,255,255,.75)", fontSize: 26, borderBottom: "1px solid #24343e" }}>
          <div style={{ background: C.teal, color: C.white, padding: "4px 14px", borderRadius: 8, fontSize: 20, fontWeight: 700 }}>{s.lang || "JavaScript"}</div>
          {s.title}
        </div>
        <div style={{ position: "relative", height: 876, overflow: "hidden", padding: "20px 0" }}>
          <div style={{ transform: `translateY(${-shift}px)`, transition: "none" }}>
            {lines.map((ln, i) => {
              const n = i + 1;
              const on = cur && n >= cur[0] && n <= cur[1];
              return (
                <div key={i} style={{ display: "flex", fontFamily: MONO, fontSize: size, lineHeight: `${lh}px`, background: on ? "rgba(227,155,45,.16)" : "transparent", borderLeft: `6px solid ${on ? C.ember : "transparent"}`, color: on ? "#f4f6f3" : "rgba(244,246,243,.55)" }}>
                  <div style={{ width: 84, textAlign: "right", paddingRight: 26, color: "#4f6470" }}>{n}</div>
                  <div style={{ whiteSpace: "pre" }}>{paint(ln)}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const TerminalShot = ({ s }) => {
  const f = useCurrentFrame();
  let t = 10;
  const rows = s.lines.map((l) => {
    const start = t;
    const len = l.cmd ? l.cmd.length : 0;
    t += l.cmd ? len * 1.2 + 14 : 6;
    return { ...l, start, len };
  });
  return (
    <AbsoluteFill style={{ background: C.paper2, alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 1500, height: 760, borderRadius: 18, background: "#0b1217", padding: "70px 50px 40px", position: "relative", fontFamily: MONO, fontSize: 34, color: "#d9e2de", boxShadow: "0 30px 80px rgba(21,35,45,.3)" }}>
        <div style={{ position: "absolute", top: 20, left: 24, display: "flex", gap: 10 }}>{["#e5675e", "#e9b949", "#5cbf6a"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}</div>
        {rows.map((r, i) => {
          if (f < r.start) return null;
          if (r.cmd) {
            const n = Math.min(r.len, Math.floor((f - r.start) / 1.2));
            return <div key={i} style={{ marginBottom: 14 }}><span style={{ color: C.ember }}>$ </span>{r.cmd.slice(0, n)}{n < r.len && Math.floor(f / 8) % 2 ? "▌" : ""}</div>;
          }
          return <div key={i} style={{ color: r.ok ? "#7fd1c2" : "#9fb2bb", marginBottom: 10, fontSize: 30 }}>{r.out}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const TableShot = ({ s }) => (
  <AbsoluteFill style={{ background: C.paper, padding: "120px 140px", fontFamily: FONT }}>
    <Rise><div style={{ fontSize: 72, fontWeight: 800, color: C.ink, marginBottom: 50, letterSpacing: -2 }}>{s.title}</div></Rise>
    <div style={{ borderRadius: 18, overflow: "hidden", border: `2px solid ${C.line}`, background: C.white }}>
      <div style={{ display: "flex", background: C.ink, color: C.white, fontSize: 40, fontWeight: 700 }}>
        {s.columns.map((c, i) => <div key={i} style={{ flex: s.widths?.[i] || 1, padding: "24px 30px" }}>{c}</div>)}
      </div>
      {s.rows.map((r, ri) => (
        <Rise key={ri} delay={10 + ri * 8}>
          <div style={{ display: "flex", fontSize: 40, color: C.ink, borderTop: `1px solid ${C.line}`, background: ri % 2 ? C.paper : C.white }}>
            {r.map((c, i) => <div key={i} style={{ flex: s.widths?.[i] || 1, padding: "26px 30px", lineHeight: 1.3, fontWeight: i === 0 ? 700 : 400 }}>{c}</div>)}
          </div>
        </Rise>
      ))}
    </div>
    {s.note ? <Rise delay={40}><div style={{ marginTop: 30, fontSize: 30, color: C.ink2 }}>{s.note}</div></Rise> : null}
  </AbsoluteFill>
);

const BulletsShot = ({ s }) => {
  const { durationInFrames } = useVideoConfig();
  const step = Math.min(45, (durationInFrames * 0.7) / Math.max(1, s.items.length));
  return (
    <AbsoluteFill style={{ background: s.dark ? C.ink : C.paper, padding: "130px 180px", fontFamily: FONT }}>
      <Rise><div style={{ fontSize: 80, fontWeight: 800, color: s.dark ? C.white : C.ink, marginBottom: 60, letterSpacing: -2 }}>{s.title}</div></Rise>
      {s.items.map((it, i) => (
        <Rise key={i} delay={10 + i * step}>
          <div style={{ display: "flex", gap: 26, alignItems: "baseline", fontSize: 56, lineHeight: 1.3, color: s.dark ? "rgba(255,255,255,.9)" : C.ink, marginBottom: 40 }}>
            <div style={{ color: C.ember, fontWeight: 800 }}>{s.numbered ? `${i + 1}.` : "•"}</div><div>{it}</div>
          </div>
        </Rise>
      ))}
    </AbsoluteFill>
  );
};

const EndShot = ({ s }) => (
  <AbsoluteFill style={{ background: C.ink, alignItems: "center", justifyContent: "center", fontFamily: FONT, textAlign: "center" }}>
    <Rise><Img src={staticFile("logo.png")} style={{ width: 150, height: 150, borderRadius: 30, background: C.white, padding: 10 }} /></Rise>
    <Rise delay={8}><div style={{ marginTop: 40, fontSize: 76, fontWeight: 800, color: C.white, letterSpacing: -2 }}>{s.title}</div></Rise>
    {(s.links || []).map((l, i) => (
      <Rise key={i} delay={16 + i * 6}><div style={{ marginTop: 26, fontSize: 40, color: i === 0 ? C.ember : "rgba(255,255,255,.8)", fontWeight: i === 0 ? 700 : 400 }}>{l}</div></Rise>
    ))}
  </AbsoluteFill>
);

const SHOTS = { title: TitleShot, phone: PhoneShot, image: ImageShot, diagram: DiagramShot, code: CodeShot, terminal: TerminalShot, table: TableShot, bullets: BulletsShot, end: EndShot };

/* ---------- frame chrome ---------- */

const ChapterTag = ({ label }) => {
  const p = useIn(4);
  return (
    <div style={{ position: "absolute", bottom: 28, left: 40, opacity: p, transform: `translateX(${(1 - p) * -20}px)`, background: C.ink, color: C.white, fontFamily: FONT, fontSize: 26, fontWeight: 700, padding: "8px 20px", borderRadius: 30 }}>{label}</div>
  );
};
const Brand = () => (
  <div style={{ position: "absolute", right: 40, bottom: 30, display: "flex", alignItems: "center", gap: 10, opacity: 0.85 }}>
    <Img src={staticFile("logo.png")} style={{ width: 34, height: 34, borderRadius: 8, background: C.white, padding: 2 }} />
    <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 24, color: C.ink3 }}>cloudfumes</span>
  </div>
);
const Fade = ({ frames, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, 8, frames - 6, frames], [0, 1, 1, 0.98], clamp) }}>{children}</AbsoluteFill>;
};

export const Tutorial = ({ total, chapters, shots, music }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {shots.map((s, i) => {
        const Shot = SHOTS[s.type] || TitleShot;
        return (
          <Sequence key={i} from={s.from} durationInFrames={s.frames}>
            <Fade frames={s.frames}><Shot s={s} /></Fade>
          </Sequence>
        );
      })}
      {chapters.map((c, i) => (
        <Sequence key={`c${i}`} from={c.from} durationInFrames={c.frames}>
          {c.label ? <ChapterTag label={c.label} /> : null}
          {c.audio ? <Sequence from={c.audioFrom || 0}><Audio src={staticFile(c.audio)} /></Sequence> : null}
        </Sequence>
      ))}
      <Brand />
      {music ? <Audio src={staticFile(music)} loop volume={(f) => interpolate(f, [0, 30, total - 2 * fps, total], [0, 0.05, 0.05, 0], clamp)} /> : null}
    </AbsoluteFill>
  );
};
