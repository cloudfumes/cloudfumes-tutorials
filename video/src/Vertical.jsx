// Vertical (9:16) Shorts. Same props as Tutorial (shots with cues, chapters with audio, sfx), plus
// caps: [{from, to, text}] phrases, shown as word-by-word captions with the current word marked.
// Patterns from the top tech Shorts: a hook number in the first 2 seconds, one idea per screen,
// big captions in the lower third, simple illustrations.
import React from "react";
import { AbsoluteFill, Sequence, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.inOut(Easing.cubic);
const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const HAND = '"Caveat", cursive';
const MONO = '"DejaVu Sans Mono", monospace';
const INK = "#15232d", PAPER = "#fbfaf6", BLUE = "#2f6fdc", MARK = "#ffe27a", LIME = "#B7F34A", AMBER = "#ffb347";
const p = (f, a, b) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
const latest = (cues, f, key, fb) => { let v = fb; (cues || []).forEach((c) => { if (f >= c.at && c[key] !== undefined && c[key] !== null) v = c[key]; }); return v; };
const since = (cues, f, key) => { let at = 0; (cues || []).forEach((c) => { if (f >= c.at && c[key] !== undefined && c[key] !== null) at = c.at; }); return f - at; };
const Marked = ({ text, f }) => String(text).split(/(==[^=]+==)/g).map((pt, i) => pt.startsWith("==")
  ? <span key={i} style={{ background: `linear-gradient(transparent 14%, ${MARK} 14%, ${MARK} 86%, transparent 86%) no-repeat`, backgroundSize: `${p(f, 8, 22) * 100}% 100%`, padding: "0 8px" }}>{pt.slice(2, -2)}</span>
  : <span key={i}>{pt}</span>);
const Art = ({ src, f, style }) => src ? <Img src={staticFile(`art/${src}`)} style={{ mixBlendMode: "multiply", borderRadius: 28, opacity: p(f, 4, 16), transform: `translateY(${(1 - p(f, 4, 20)) * 40}px)`, ...style }} /> : null;
const Grid = () => <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(#ece9e0 1px, transparent 1px), linear-gradient(90deg, #ece9e0 1px, transparent 1px)", backgroundSize: "54px 54px", opacity: 0.6 }} />;

// One giant number or phrase on black, lime accent (#67 Dark Tech Keynote, vertical).
const VBig = ({ s }) => {
  const f = useCurrentFrame();
  const big = latest(s.cues, f, "big", s.big), sub = latest(s.cues, f, "sub", s.sub);
  const k = p(since(s.cues, f, "big"), 0, 12);
  return (
    <AbsoluteFill style={{ background: "#050607", fontFamily: FONT, alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 70px" }}>
      {s.kicker ? <div style={{ fontSize: 56, color: "#8a9399", marginBottom: 30, opacity: p(f, 0, 10) }}>{s.kicker}</div> : null}
      <div style={{ fontSize: s.size || 260, fontWeight: 800, lineHeight: 0.95, letterSpacing: -6, color: LIME, textShadow: "0 0 70px rgba(183,243,74,.35)", opacity: k, transform: `scale(${0.9 + 0.1 * k})` }}>{big}</div>
      {sub ? <div style={{ fontSize: 66, color: "#eef1f2", marginTop: 40, lineHeight: 1.2, opacity: p(since(s.cues, f, "sub"), 4, 14) }}>{sub}</div> : null}
    </AbsoluteFill>
  );
};

// A statement on paper with marked words and an illustration (NotebookLM-style card).
const VCard = ({ s }) => {
  const f = useCurrentFrame();
  const text = latest(s.cues, f, "text", s.text);
  return (
    <AbsoluteFill style={{ background: PAPER, fontFamily: FONT, padding: "260px 80px 0" }}>
      <Grid />
      {s.kicker ? <div style={{ position: "relative", fontSize: 54, fontWeight: 700, color: BLUE, marginBottom: 26 }}>{s.kicker}</div> : null}
      <div style={{ position: "relative", fontSize: 96, fontWeight: 800, color: INK, lineHeight: 1.12, letterSpacing: -2 }}><Marked text={text} f={since(s.cues, f, "text")} /></div>
      <div style={{ position: "relative", display: "flex", justifyContent: "center", marginTop: 60 }}><Art src={s.art} f={f} style={{ width: s.artW || 640 }} /></div>
      {s.source ? <div style={{ position: "absolute", left: 80, right: 80, top: 1305, fontSize: 32, color: "#6b747c" }}>Source: {s.source}</div> : null}
    </AbsoluteFill>
  );
};

// A vertical timeline on blueprint paper; cue.reveal lights stops in order (#44 Blueprint).
const VTimeline = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", s.stops.length);
  const LINE = "#E7F0F9";
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 40% 35%, #2A58A6, #18336B 75%)", fontFamily: MONO, color: LINE, padding: "220px 90px 0" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(231,240,249,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(231,240,249,.12) 1px, transparent 1px)`, backgroundSize: "54px 54px" }} />
      <div style={{ position: "relative", fontSize: 50, marginBottom: 60 }}>{s.title}</div>
      <div style={{ position: "relative", borderLeft: `5px solid ${LINE}`, marginLeft: 40, paddingLeft: 60 }}>
        {s.stops.map((st, i) => {
          const at = (s.cues || []).find((c) => c.reveal > i);
          const k = i < shown ? p(f - (at ? at.at : 0), 0, 12) : 0.15;
          return (
            <div key={i} style={{ position: "relative", marginBottom: 90, opacity: k }}>
              <div style={{ position: "absolute", left: -94, top: 14, width: 54, height: 54, borderRadius: 27, background: i < shown ? (st.alert ? "#D2373C" : LINE) : "transparent", border: `5px solid ${LINE}` }} />
              <div style={{ fontSize: 110, fontWeight: 700, color: st.alert ? "#ff8a8f" : LINE }}>{st.t}</div>
              <div style={{ fontSize: 54, lineHeight: 1.2, fontFamily: FONT }}>{st.label}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Amber CRT screen with typed lines (#62 CRT ASCII Terminal, vertical).
const VTerm = ({ s }) => {
  const f = useCurrentFrame();
  let t = 8;
  const rows = s.termLines.map((l) => { const start = l.atCue !== undefined && s.cues?.[l.atCue] ? s.cues[l.atCue].at : t; const len = (l.cmd || l.out).length; t = start + (l.cmd ? len * 0.7 + 10 : 8); return { ...l, start, len }; });
  return (
    <AbsoluteFill style={{ background: "#0a0603", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 960, height: 1300, borderRadius: 60, background: "radial-gradient(circle, #1d1006, #090502 80%)", boxShadow: "inset 0 0 140px rgba(0,0,0,.9)", padding: "80px 64px", fontFamily: MONO, fontSize: 46, lineHeight: 1.5, color: AMBER, textShadow: "0 0 9px rgba(255,170,60,.75)", position: "relative", overflow: "hidden" }}>
        {rows.map((r, i) => {
          if (f < r.start) return null;
          if (r.cmd) { const n = Math.min(r.len, Math.floor((f - r.start) / 0.7)); return <div key={i} style={{ whiteSpace: "pre-wrap" }}>{"$ " + r.cmd.slice(0, n)}</div>; }
          return <div key={i} style={{ whiteSpace: "pre-wrap", color: r.alert ? "#ff6b5a" : r.ok ? "#ffd27a" : "#e0a040", fontSize: r.big ? 88 : 46, fontWeight: r.big ? 700 : 400 }}>{r.out}</div>;
        })}
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 2px, transparent 2px 5px)" }} />
      </div>
    </AbsoluteFill>
  );
};

// Numbered list in marker on a whiteboard (#15 Whiteboard Explainer, vertical).
const VList = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", s.items.length);
  const hot = latest(s.cues, f, "item", null);
  return (
    <AbsoluteFill style={{ background: "#fbfbf8", fontFamily: HAND, fontWeight: 700, padding: "230px 80px 0" }}>
      <div style={{ fontSize: 120, color: INK }}>{s.title}</div>
      <svg width="700" height="30" style={{ marginBottom: 40 }}><path d="M0 18 C200 6, 400 26, 680 12" stroke="#d97757" strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray="700" strokeDashoffset={700 * (1 - p(f, 4, 18))} /></svg>
      {s.items.map((it, i) => {
        const at = (s.cues || []).find((c) => c.reveal > i);
        const k = i < shown ? p(f - (at ? at.at : 0), 0, 12) : 0;
        return (
          <div key={i} style={{ display: "flex", gap: 30, marginBottom: 50, opacity: k, color: hot === i ? "#d97757" : INK }}>
            <div style={{ fontSize: 96, color: "#2a5cb3", minWidth: 70 }}>{i + 1}</div>
            <div style={{ fontSize: 66, lineHeight: 1.12, maxWidth: 820, clipPath: `inset(0 ${100 - k * 100}% 0 0)` }}>{it}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const VEnd = ({ s }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: INK, fontFamily: FONT, alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 80px" }}>
      <Img src={staticFile("logo.png")} style={{ width: 230, height: 230, borderRadius: 46, background: "#fff", padding: 16, opacity: p(f, 0, 10) }} />
      <div style={{ fontSize: 96, fontWeight: 800, color: "#fff", marginTop: 50, opacity: p(f, 6, 16) }}>{s.title}</div>
      <div style={{ fontSize: 60, color: "#e39b2d", marginTop: 26, opacity: p(f, 10, 20) }}>cloudfumes.com</div>
      <div style={{ fontSize: 54, color: "rgba(255,255,255,.8)", marginTop: 70, opacity: p(f, 16, 26) }}>{s.sub}</div>
    </AbsoluteFill>
  );
};


// ---- Formats added 9 Dec 2026 so Shorts don't all look the same ----
const RED = "#e5332a", GREEN = "#2fbf71";
const count = (v, k) => { const n = v * k; return v >= 100 ? Math.round(n).toLocaleString("en-US") : (Math.round(n * 10) / 10).toString(); };

// News desk: "NEW RELEASE" banner, date chip, flipping headline, logo chips, ticker.
const VNews = ({ s }) => {
  const f = useCurrentFrame();
  const head = latest(s.cues, f, "head", s.head), sub = latest(s.cues, f, "sub", s.sub);
  const hf = since(s.cues, f, "head");
  const shown = latest(s.cues, f, "reveal", (s.chips || []).length);
  const words = String(head).split(" ");
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0b1020 0%, #121a33 60%, #0b1020 100%)", fontFamily: FONT, color: "#fff" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 2px, transparent 2px 90px)" }} />
      <div style={{ position: "absolute", top: 230, left: 0, display: "flex", alignItems: "center", transform: `translateX(${(1 - p(f, 0, 10)) * -700}px)` }}>
        <div style={{ background: RED, padding: "16px 40px 16px 70px", fontSize: 58, fontWeight: 900, letterSpacing: 4 }}>{s.banner || "NEW RELEASE"}</div>
        <div style={{ background: "#fff", color: "#0b1020", padding: "16px 30px", fontSize: 50, fontWeight: 800 }}>{s.date}</div>
      </div>
      {s.kicker ? <div style={{ position: "absolute", top: 400, left: 80, right: 80, fontSize: 52, color: "#9fb0d6", fontWeight: 700, opacity: p(f, 6, 16) }}>{s.kicker}</div> : null}
      <div style={{ position: "absolute", top: 480, left: 80, right: 80, fontSize: s.size || 118, fontWeight: 900, lineHeight: 1.02, letterSpacing: -3, perspective: 900 }}>
        {words.map((w, i) => {
          const k = p(hf - i * 3, 2, 12);
          const hot = w.startsWith("==");
          return <span key={head + i} style={{ display: "inline-block", marginRight: 26, opacity: k, transform: `rotateX(${(1 - k) * 85}deg)`, transformOrigin: "50% 100%", color: hot ? "#ffd23f" : "#fff" }}>{w.replace(/==/g, "")}</span>;
        })}
      </div>
      {sub ? <div style={{ position: "absolute", top: 980, left: 80, right: 80, fontSize: 58, lineHeight: 1.2, color: "#d6def0", opacity: p(since(s.cues, f, "sub"), 8, 18) }}>{sub}</div> : null}
      {s.chips ? <div style={{ position: "absolute", top: s.chipsTop || 1010, left: 80, right: 80, display: "flex", flexWrap: "wrap", gap: 22 }}>
        {s.chips.map((c, i) => { const at = (s.cues || []).find((x) => x.reveal > i); const k = i < shown ? p(f - (at ? at.at : 0) - (at ? 0 : i * 4), 0, 8) : 0; return <div key={i} style={{ fontSize: 50, fontWeight: 800, padding: "12px 30px", borderRadius: 50, background: c.hot ? "#ffd23f" : "rgba(255,255,255,.12)", color: c.hot ? "#0b1020" : "#fff", border: "3px solid rgba(255,255,255,.35)", opacity: k, transform: `scale(${0.6 + 0.4 * k})` }}>{c.t}</div>; })}
      </div> : null}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 110, background: RED, display: "flex", alignItems: "center", overflow: "hidden" }}>
        <div style={{ background: "#0b1020", height: "100%", display: "flex", alignItems: "center", padding: "0 30px", fontSize: 44, fontWeight: 900, zIndex: 2 }}>LIVE</div>
        <div style={{ whiteSpace: "nowrap", fontSize: 46, fontWeight: 700, transform: `translateX(${1080 - f * 6}px)` }}>{s.ticker}</div>
      </div>
    </AbsoluteFill>
  );
};

// Bar race: vertical columns grow to their values, numbers count up, a badge pops.
const VBars = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", s.bars.length);
  const badge = latest(s.cues, f, "badge", s.badge || null);
  const max = Math.max(...s.bars.map((b) => b.v));
  const H = 760, W = Math.min(280, 900 / s.bars.length - 40);
  return (
    <AbsoluteFill style={{ background: s.bg || "radial-gradient(circle at 50% 30%, #23262b, #0d0e10 75%)", fontFamily: FONT, color: "#fff" }}>
      <div style={{ position: "absolute", top: 220, left: 80, right: 80, fontSize: 64, fontWeight: 800, opacity: p(f, 0, 10) }}>{s.title}</div>
      {s.unit ? <div style={{ position: "absolute", top: 305, left: 80, fontSize: 40, color: "#9aa3ab", opacity: p(f, 4, 14) }}>{s.unit}</div> : null}
      <div style={{ position: "absolute", left: 80, right: 80, top: 1270, height: 5, background: "#555" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 1270 - H, height: H, display: "flex", justifyContent: "space-around", alignItems: "flex-end" }}>
        {s.bars.map((b, i) => {
          const at = (s.cues || []).find((c) => c.reveal > i);
          const t0 = at ? at.at : i * 10;
          const k = i < shown ? interpolate(f - t0, [0, 26], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
          const h = Math.max(8, (b.v / max) * (H - 150) * k);
          return (
            <div key={i} style={{ width: W, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ fontSize: 70, fontWeight: 900, marginBottom: 12, opacity: k, color: b.color || "#fff" }}>{b.show && k > 0.98 ? b.show : count(b.v, k)}</div>
              <div style={{ width: "100%", height: h, borderRadius: "18px 18px 0 0", background: b.color || "#7d8790", boxShadow: `0 0 40px ${b.color || "#7d8790"}55` }} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1290, display: "flex", justifyContent: "space-around" }}>
        {s.bars.map((b, i) => <div key={i} style={{ width: W, textAlign: "center", fontSize: 40, fontWeight: 700, color: "#d0d5da", opacity: i < shown ? 1 : 0.3 }}>{b.label}</div>)}
      </div>
      {badge ? (() => { const k = p(since(s.cues, f, "badge"), 0, 8); return <div style={{ position: "absolute", top: 380, right: 70, background: s.badgeColor || "#ffd23f", color: "#111", fontSize: 110, fontWeight: 900, padding: "10px 40px", borderRadius: 30, transform: `rotate(-6deg) scale(${0.3 + 0.7 * k + 0.12 * Math.sin(k * Math.PI)})`, opacity: k }}>{badge}</div>; })() : null}
      {s.source ? <div style={{ position: "absolute", left: 80, right: 80, top: 1350, fontSize: 30, color: "#7f878e" }}>Source: {s.source}</div> : null}
    </AbsoluteFill>
  );
};

// Split screen: old way on top, new way below, each with rows and a meter.
const Panel = ({ d, f, k, top, good }) => (
  <div style={{ position: "absolute", left: 50, right: 50, top, height: 520, borderRadius: 36, padding: "34px 44px", background: good ? "#0f2a1c" : "#2a1414", border: `4px solid ${good ? GREEN : RED}`, opacity: k, transform: `translateX(${(1 - k) * (good ? 300 : -300)}px)` }}>
    <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: 3, color: good ? GREEN : "#ff7a70" }}>{d.tag}</div>
    <div style={{ fontSize: 64, fontWeight: 800, color: "#fff", margin: "8px 0 24px" }}>{d.name}</div>
    {(d.rows || []).map((r, i) => (
      <div key={i} style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 44, color: "#e8ecef" }}><span>{r.k}</span><b>{r.v}</b></div>
        <div style={{ height: 22, borderRadius: 11, background: "rgba(255,255,255,.12)", marginTop: 8 }}><div style={{ height: "100%", width: `${r.m * 100 * p(f, 6, 30)}%`, borderRadius: 11, background: good ? GREEN : RED }} /></div>
      </div>
    ))}
  </div>
);
const VSplit = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", 2);
  const at2 = (s.cues || []).find((c) => c.reveal > 1);
  return (
    <AbsoluteFill style={{ background: "#0a0c0e", fontFamily: FONT }}>
      <Panel d={s.before} f={f} k={p(f, 0, 12)} top={180} />
      {shown > 1 ? <Panel d={s.after} f={f - (at2 ? at2.at : 0)} k={p(f - (at2 ? at2.at : 0), 0, 12)} top={760} good /> : null}
      <div style={{ position: "absolute", left: "50%", top: 690, transform: `translateX(-50%) scale(${p(f, 8, 16)})`, width: 120, height: 120, borderRadius: 60, background: "#fff", color: "#111", fontFamily: FONT, fontWeight: 900, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3 }}>VS</div>
    </AbsoluteFill>
  );
};

// Whiteboard draw-on: boxes, groups and arrows draw themselves stroke by stroke.
const VDraw = ({ s }) => {
  const f = useCurrentFrame();
  const has = (s.cues || []).some((c) => c.reveal !== undefined);
  const shown = has ? latest(s.cues, f, "reveal", 0) : s.items.length;
  const C = "#1f2b36";
  return (
    <AbsoluteFill style={{ background: "#fdfdfb", fontFamily: HAND, fontWeight: 700 }}>
      <Grid />
      {s.title ? <div style={{ position: "absolute", top: 200, left: 80, right: 80, fontSize: 96, color: C }}>{s.title}</div> : null}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs><marker id="ah" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={C} /></marker></defs>
        {s.items.map((it, i) => {
          if (i >= shown) return null;
          const ci = has ? s.cues.findIndex((c) => c.reveal > i) : -1;
          const prev = ci > 0 ? Math.max(0, ...s.cues.slice(0, ci).map((c) => c.reveal || 0)) : 0;
          const at = has ? (ci >= 0 ? s.cues[ci].at : 0) + (i - prev) * 7 : i * 14;
          const t = p(f - at, 0, 18), tl = p(f - at, 12, 22);
          const col = it.color || C;
          if (it.kind === "arrow") {
            const len = Math.hypot(it.x2 - it.x1, it.y2 - it.y1);
            return <g key={i}><line x1={it.x1} y1={it.y1} x2={it.x2} y2={it.y2} stroke={col} strokeWidth="7" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - t)} markerEnd={t > 0.95 ? "url(#ah)" : undefined} />
              {it.label ? <text x={(it.x1 + it.x2) / 2 + (it.dx || 20)} y={(it.y1 + it.y2) / 2 + (it.dy || 0)} fontSize="44" fill="#d97757" opacity={tl} fontFamily='"Caveat", cursive' fontWeight="700">{it.label}</text> : null}</g>;
          }
          const per = 2 * (it.w + it.h);
          return <g key={i}>
            <rect x={it.x} y={it.y} width={it.w} height={it.h} rx="22" fill={it.fill ? `${it.fill}` : "none"} fillOpacity={it.fill ? 0.25 * tl : 0} stroke={col} strokeWidth={it.kind === "group" ? 5 : 7} strokeDasharray={it.kind === "group" ? undefined : per} strokeDashoffset={it.kind === "group" ? 0 : per * (1 - t)} opacity={it.kind === "group" ? t : 1} style={it.kind === "group" ? { strokeDasharray: "18 14" } : undefined} />
            <text x={it.x + it.w / 2} y={it.kind === "group" ? it.y - 18 : it.y + it.h / 2 + (it.sub ? -6 : 18)} textAnchor="middle" fontSize={it.size || 60} fill={col} opacity={tl} fontFamily='"Caveat", cursive' fontWeight="700">{it.label}</text>
            {it.sub ? <text x={it.x + it.w / 2} y={it.y + it.h / 2 + 46} textAnchor="middle" fontSize="38" fill="#5c6670" opacity={tl} fontFamily='"Caveat", cursive'>{it.sub}</text> : null}
          </g>;
        })}
      </svg>
      {s.source ? <div style={{ position: "absolute", left: 80, right: 80, top: 1310, fontSize: 30, fontFamily: FONT, fontWeight: 400, color: "#6b747c" }}>Source: {s.source}</div> : null}
    </AbsoluteFill>
  );
};

// Kinetic text: words slam in one by one on a solid colour; ==word== gets the accent.
const VKinetic = ({ s }) => {
  const f = useCurrentFrame();
  const lines = s.words || [];
  const flat = []; lines.forEach((l, li) => l.split(" ").forEach((w) => flat.push({ w, li })));
  const span = Math.max(1, (s.frames * 0.7) / flat.length);
  const bg = s.bg || "#ffd23f", ink = s.ink || "#111", acc = s.accent || RED;
  let idx = 0;
  return (
    <AbsoluteFill style={{ background: bg, fontFamily: FONT, padding: "300px 70px 0" }}>
      {lines.map((l, li) => (
        <div key={li} style={{ display: "flex", flexWrap: "wrap", gap: "0 28px", marginBottom: 10 }}>
          {l.split(" ").map((w, wi) => {
            const n = idx++; const k = p(f - n * span, 0, 5);
            const hot = w.startsWith("==");
            return <span key={wi} style={{ fontSize: s.size || 150, fontWeight: 900, lineHeight: 1.02, letterSpacing: -4, color: hot ? acc : ink, opacity: k, transform: `scale(${1.8 - 0.8 * k})`, display: "inline-block" }}>{w.replace(/==/g, "")}</span>;
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
};

const VSHOTS = { vbig: VBig, vcard: VCard, vtimeline: VTimeline, vterm: VTerm, vlist: VList, vend: VEnd, vnews: VNews, vbars: VBars, vsplit: VSplit, vdraw: VDraw, vkinetic: VKinetic };

// Word-by-word captions: the phrase is shown, the word being spoken is marked.
const Captions = ({ caps, style = "mark" }) => {
  const f = useCurrentFrame();
  const c = caps.find((x) => f >= x.from && f < x.to + 6);
  if (!c || style === "none") return null;
  const words = c.text.split(/\s+/).filter(Boolean);
  const per = Math.max(1, (c.to - c.from) / words.length);
  const cur = Math.min(words.length - 1, Math.floor((f - c.from) / per));
  if (style === "pop") {
    // One word at a time, big, white with a black outline (the "MrBeast" caption look).
    const k = p(f - c.from - cur * per, 0, 3);
    return <div style={{ position: "absolute", left: 40, right: 40, top: 1440, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 120, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textTransform: "uppercase", transform: `scale(${1.25 - 0.25 * k})` }}>{words[cur]}</div>;
  }
  if (style === "bar") {
    // News lower-third: the whole phrase on a white bar, spoken words fill in.
    return <div style={{ position: "absolute", left: 50, right: 50, top: 1420, background: "#fff", borderLeft: "16px solid #e5332a", padding: "18px 30px", fontFamily: FONT, fontWeight: 800, fontSize: 58, lineHeight: 1.2 }}>
      {words.map((w, i) => <span key={i} style={{ color: i <= cur ? "#0b1020" : "#b5bcc8" }}>{w} </span>)}
    </div>;
  }
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1380, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px 18px", fontFamily: FONT, fontWeight: 800, fontSize: 70, lineHeight: 1.15 }}>
      {words.map((w, i) => (
        <span key={i} style={{ color: i === cur ? INK : "#fff", background: i === cur ? MARK : "rgba(15,22,28,.72)", padding: "4px 16px", borderRadius: 14, transform: i === cur ? "scale(1.06)" : "none" }}>{w}</span>
      ))}
    </div>
  );
};

export const Short = ({ total, chapters, shots, sfx = [], caps = [], capStyle = "mark", music }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shots.map((s, i) => {
        const Shot = VSHOTS[s.type] || VBig;
        return <Sequence key={i} from={s.from} durationInFrames={s.frames + (i === shots.length - 1 ? 0 : 6)}><Shot s={s} /></Sequence>;
      })}
      <Captions caps={caps} style={capStyle} />
      <div style={{ position: "absolute", top: 70, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 14, background: "rgba(15,22,28,.78)", padding: "10px 26px 10px 12px", borderRadius: 40 }}>
        <Img src={staticFile("logo.png")} style={{ width: 56, height: 56, borderRadius: 12, background: "#fff", padding: 4 }} />
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,.6)" }}>cloudfumes</span>
      </div>
      {chapters.map((c, i) => <Sequence key={`c${i}`} from={c.from} durationInFrames={c.frames}>{c.audio ? <Audio src={staticFile(c.audio)} /> : null}</Sequence>)}
      {sfx.map((e, i) => <Sequence key={`s${i}`} from={e.at} durationInFrames={45}><Audio src={staticFile(`sfx/${e.name}.wav`)} volume={e.vol} /></Sequence>)}
      {music ? <Audio src={staticFile(music)} loop volume={(f) => interpolate(f, [0, 20, total - fps, total], [0, 0.05, 0.05, 0], clamp)} /> : null}
    </AbsoluteFill>
  );
};
